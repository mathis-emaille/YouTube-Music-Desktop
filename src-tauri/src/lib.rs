mod settings;
mod telemetry;
mod updater;

use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::{fs, path::PathBuf, sync::Mutex};
use tauri::{
    window::Color, AppHandle, LogicalSize, Manager, PhysicalPosition, PhysicalSize, Position,
    Runtime, Size, WebviewUrl, WebviewWindow, WebviewWindowBuilder, WindowEvent,
};

pub(crate) const YTM_URL: &str = "https://music.youtube.com";
pub(crate) const MAIN: &str = "main";
pub(crate) const PIP: &str = "pip";

/// Script injected into the YouTube Music page: custom title bar + player bridge.
const YTM_INJECT: &str = include_str!("../inject/ytm.js");
/// Shared UI translations, also loaded by the mini player (`ui/i18n.js`).
const I18N_JS: &str = include_str!("../../ui/i18n.js");

/// WebView2 shares one environment per process, so every webview must use the same args.
/// We keep wry's defaults and allow autoplay so playlists started from the mini player play.
const BROWSER_ARGS: &str = "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --autoplay-policy=no-user-gesture-required --disable-background-timer-throttling --disable-renderer-backgrounding";

// ---------------------------------------------------------------------------
// Window state persistence
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct WindowState {
    width: u32,
    height: u32,
    x: i32,
    y: i32,
}

fn window_state_path<R: Runtime>(app: &AppHandle<R>, label: &str) -> Option<PathBuf> {
    let file = if label == MAIN {
        "window-state.json".to_string()
    } else {
        format!("window-state-{label}.json")
    };
    app.path().app_config_dir().ok().map(|p| p.join(file))
}

fn load_window_state<R: Runtime>(app: &AppHandle<R>, label: &str) -> Option<WindowState> {
    let contents = fs::read_to_string(window_state_path(app, label)?).ok()?;
    serde_json::from_str(&contents).ok()
}

pub(crate) fn persist_window_state<R: Runtime>(window: &WebviewWindow<R>) {
    if !matches!(window.is_maximized(), Ok(false)) || matches!(window.is_minimized(), Ok(true)) {
        return;
    }
    let (Ok(size), Ok(position)) = (window.inner_size(), window.outer_position()) else {
        return;
    };
    let state = WindowState {
        width: size.width,
        height: size.height,
        x: position.x,
        y: position.y,
    };
    let Some(path) = window_state_path(window.app_handle(), window.label()) else {
        return;
    };
    if let Some(parent) = path.parent() {
        if fs::create_dir_all(parent).is_err() {
            return;
        }
    }
    if let Ok(json) = serde_json::to_string_pretty(&state) {
        let _ = fs::write(path, json);
    }
}

/// Restores a saved geometry, but only if it is still visible on a connected monitor.
fn restore_window_state<R: Runtime>(window: &WebviewWindow<R>) -> bool {
    let Some(state) = load_window_state(window.app_handle(), window.label()) else {
        return false;
    };
    let visible = window
        .available_monitors()
        .map(|monitors| {
            monitors.iter().any(|m| {
                let (p, s) = (m.position(), m.size());
                state.x + 40 >= p.x
                    && state.y >= p.y - 10
                    && state.x + 40 < p.x + s.width as i32
                    && state.y + 20 < p.y + s.height as i32
            })
        })
        .unwrap_or(false);

    let _ = window.set_size(Size::Physical(PhysicalSize::new(state.width, state.height)));
    if visible {
        let _ = window.set_position(Position::Physical(PhysicalPosition::new(state.x, state.y)));
    }
    visible
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

pub(crate) fn eval_in<R: Runtime>(app: &AppHandle<R>, label: &str, js: &str) {
    if let Some(w) = app.get_webview_window(label) {
        let _ = w.eval(js);
    }
}

fn notify_main_maximized<R: Runtime>(window: &WebviewWindow<R>) {
    let maximized = window.is_maximized().unwrap_or(false);
    let _ = window.eval(format!(
        "window.__ytMusic && window.__ytMusic.setMaximized({maximized})"
    ));
}

pub(crate) fn open_pip<R: Runtime>(app: &AppHandle<R>) -> tauri::Result<()> {
    if let Some(pip) = app.get_webview_window(PIP) {
        let _ = pip.unminimize();
        let _ = pip.show();
        return pip.set_focus();
    }

    let pip = WebviewWindowBuilder::new(app, PIP, WebviewUrl::App("pip.html".into()))
        .title("YouTube Music · Mini lecteur")
        .inner_size(440.0, 160.0)
        .min_inner_size(180.0, 40.0)
        .decorations(false)
        .always_on_top(true)
        .resizable(true)
        .shadow(true)
        .visible(false)
        .background_color(Color(14, 14, 17, 255))
        .additional_browser_args(BROWSER_ARGS)
        .disable_drag_drop_handler()
        .build()?;

    if !restore_window_state(&pip) {
        // Default spot: bottom-right corner of the current monitor's work area.
        if let Ok(Some(monitor)) = pip.current_monitor() {
            let area = monitor.work_area();
            let scale = monitor.scale_factor();
            let size = LogicalSize::new(440.0, 160.0).to_physical::<i32>(scale);
            let margin = (24.0 * scale) as i32;
            let _ = pip.set_position(Position::Physical(PhysicalPosition::new(
                area.position.x + area.size.width as i32 - size.width - margin,
                area.position.y + area.size.height as i32 - size.height - margin,
            )));
        }
    }

    pip.show()?;
    pip.set_focus()?;
    eval_in(app, MAIN, "window.__ytMusic && window.__ytMusic.setPip(true)");
    // The mini player replaces the main window; playback keeps running in the hidden webview.
    if settings::current(app).hide_main_in_pip {
        if let Some(main) = app.get_webview_window(MAIN) {
            let _ = main.hide();
        }
    }
    Ok(())
}

pub(crate) fn close_pip<R: Runtime>(app: &AppHandle<R>) {
    if let Some(pip) = app.get_webview_window(PIP) {
        persist_window_state(&pip);
        let _ = pip.destroy();
    }
    on_pip_closed(app);
}

/// Brings the main window back once the mini player is gone.
fn on_pip_closed<R: Runtime>(app: &AppHandle<R>) {
    eval_in(app, MAIN, "window.__ytMusic && window.__ytMusic.setPip(false)");
    show_main(app);
}

pub(crate) fn show_main<R: Runtime>(app: &AppHandle<R>) {
    if let Some(main) = app.get_webview_window(MAIN) {
        let _ = main.show();
        let _ = main.unminimize();
        let _ = main.set_focus();
    }
}

// ---------------------------------------------------------------------------
// Commands (exposed through capabilities, see src-tauri/capabilities)
// ---------------------------------------------------------------------------

#[tauri::command]
fn win_minimize<R: Runtime>(window: WebviewWindow<R>) {
    let _ = window.minimize();
}

#[tauri::command]
fn win_toggle_maximize<R: Runtime>(window: WebviewWindow<R>) {
    if window.label() != MAIN {
        return;
    }
    let _ = if window.is_maximized().unwrap_or(false) {
        window.unmaximize()
    } else {
        window.maximize()
    };
}

#[tauri::command]
fn win_close<R: Runtime>(app: AppHandle<R>, window: WebviewWindow<R>) {
    if window.label() == PIP {
        close_pip(&app);
    } else {
        let _ = window.close();
    }
}

#[tauri::command]
fn win_start_drag<R: Runtime>(window: WebviewWindow<R>) {
    let _ = window.start_dragging();
}

/// Async so window creation does not run on (and deadlock) the event loop thread.
#[tauri::command]
async fn pip_toggle<R: Runtime>(app: AppHandle<R>) -> Result<(), String> {
    if app.get_webview_window(PIP).is_some() {
        close_pip(&app);
        Ok(())
    } else {
        open_pip(&app).map_err(|e| e.to_string())
    }
}

#[tauri::command]
fn focus_main<R: Runtime>(app: AppHandle<R>) {
    // "Back to the app" from the mini player: close it, which restores the main window.
    close_pip(&app);
}

#[tauri::command]
fn pip_set_on_top<R: Runtime>(window: WebviewWindow<R>, on_top: bool) {
    if window.label() == PIP {
        let _ = window.set_always_on_top(on_top);
    }
}

/// Moves the mini player into a corner of its monitor's work area ("tl", "tr", "bl", "br").
#[tauri::command]
fn pip_snap<R: Runtime>(window: WebviewWindow<R>, corner: String) {
    if window.label() != PIP {
        return;
    }
    let (Ok(Some(monitor)), Ok(size)) = (window.current_monitor(), window.outer_size()) else {
        return;
    };
    let area = monitor.work_area();
    let margin = (16.0 * monitor.scale_factor()) as i32;
    let left = area.position.x + margin;
    let top = area.position.y + margin;
    let right = area.position.x + area.size.width as i32 - size.width as i32 - margin;
    let bottom = area.position.y + area.size.height as i32 - size.height as i32 - margin;
    let (x, y) = match corner.as_str() {
        "tl" => (left, top),
        "tr" => (right, top),
        "bl" => (left, bottom),
        _ => (right, bottom),
    };
    let _ = window.set_position(Position::Physical(PhysicalPosition::new(x, y)));
}

/// Resizes the mini player (logical px) while keeping it inside its monitor's work area,
/// growing upward/leftward when it sits near the bottom/right edge.
#[tauri::command]
fn pip_set_size<R: Runtime>(window: WebviewWindow<R>, width: f64, height: f64) {
    if window.label() != PIP || !(width.is_finite() && height.is_finite()) {
        return;
    }
    let (Ok(Some(monitor)), Ok(pos), Ok(old)) = (
        window.current_monitor(),
        window.outer_position(),
        window.outer_size(),
    ) else {
        return;
    };
    let scale = monitor.scale_factor();
    let area = monitor.work_area();
    let new = LogicalSize::new(width.clamp(180.0, 2000.0), height.clamp(40.0, 2000.0))
        .to_physical::<i32>(scale);
    let new_w = new.width.min(area.size.width as i32);
    let new_h = new.height.min(area.size.height as i32);
    // Anchor to the edge the window is closest to.
    let mut x = pos.x;
    let mut y = pos.y;
    let center_x = pos.x + old.width as i32 / 2;
    let center_y = pos.y + old.height as i32 / 2;
    if center_x > area.position.x + area.size.width as i32 / 2 {
        x = pos.x + old.width as i32 - new_w;
    }
    if center_y > area.position.y + area.size.height as i32 / 2 {
        y = pos.y + old.height as i32 - new_h;
    }
    x = x.clamp(area.position.x, area.position.x + area.size.width as i32 - new_w);
    y = y.clamp(area.position.y, area.position.y + area.size.height as i32 - new_h);
    let _ = window.set_size(Size::Physical(PhysicalSize::new(new_w as u32, new_h as u32)));
    let _ = window.set_position(Position::Physical(PhysicalPosition::new(x, y)));
}

/// Main page -> mini player: latest playback state.
#[tauri::command]
fn player_state<R: Runtime>(app: AppHandle<R>, window: WebviewWindow<R>, state: Value) {
    if window.label() != MAIN {
        return;
    }
    eval_in(&app, PIP, &format!("window.cmUpdate && window.cmUpdate({state})"));
}

/// Mini player -> main page: a playback action.
#[tauri::command]
fn player_command<R: Runtime>(
    app: AppHandle<R>,
    window: WebviewWindow<R>,
    cmd: String,
    arg: Option<Value>,
) {
    if window.label() != PIP {
        return;
    }
    let cmd = serde_json::to_string(&cmd).unwrap_or_default();
    let arg = arg.unwrap_or(Value::Null);
    eval_in(
        &app,
        MAIN,
        &format!("window.__ytMusic && window.__ytMusic.exec({cmd}, {arg})"),
    );
}

/// Mini player finished loading: ask the main page for a full state push.
#[tauri::command]
fn pip_ready<R: Runtime>(app: AppHandle<R>) {
    eval_in(&app, MAIN, "window.__ytMusic && window.__ytMusic.setPip(true)");
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Must be registered first: a second launch just brings the running app forward.
        // (Two instances would also fight over the same WebView2 profile and hang.)
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if app.get_webview_window(PIP).is_some() {
                if let Some(pip) = app.get_webview_window(PIP) {
                    let _ = pip.set_focus();
                }
            } else {
                show_main(app);
            }
        }))
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec![settings::AUTOSTART_FLAG]),
        ))
        .invoke_handler(tauri::generate_handler![
            win_minimize,
            win_toggle_maximize,
            win_close,
            win_start_drag,
            pip_toggle,
            focus_main,
            player_state,
            player_command,
            pip_ready,
            pip_set_on_top,
            pip_snap,
            pip_set_size,
            settings::get_settings,
            settings::set_settings,
            settings::open_url,
            settings::open_config_dir,
            settings::reload_main,
            settings::clear_data,
            settings::app_quit,
            settings::open_main_settings,
            settings::set_detected_lang,
            updater::check_update,
            updater::install_update
        ])
        .setup(|app| {
            let loaded = settings::load(app.handle());
            app.manage(settings::SettingsState(Mutex::new(loaded)));
            app.manage(settings::DetectedLang::default());
            settings::build_tray(app)?;
            app.manage(updater::PendingUpdate::default());
            updater::spawn_auto_check(app.handle());
            telemetry::spawn(app.handle());

            let main = WebviewWindowBuilder::new(
                app,
                MAIN,
                WebviewUrl::External(YTM_URL.parse().expect("valid url")),
            )
            .title("YouTube Music")
            .inner_size(1180.0, 780.0)
            .min_inner_size(820.0, 560.0)
            .decorations(false)
            .resizable(true)
            .shadow(true)
            .visible(false)
            .background_color(Color(9, 9, 9, 255))
            .additional_browser_args(BROWSER_ARGS)
            .disable_drag_drop_handler()
            .initialization_script(I18N_JS)
            .initialization_script(YTM_INJECT)
            .build()?;

            if !restore_window_state(&main) {
                let _ = main.center();
            }
            settings::apply_zoom(app.handle());
            // Launched at Windows startup with "start minimized": stay in the tray.
            let autostarted = std::env::args().any(|a| a == settings::AUTOSTART_FLAG);
            if !(autostarted && settings::current(app.handle()).start_minimized) {
                main.show()?;
            }
            Ok(())
        })
        .on_window_event(|window, event| {
            let app = window.app_handle();
            match (window.label(), event) {
                (MAIN, WindowEvent::CloseRequested { api, .. }) => {
                    if let Some(main) = app.get_webview_window(MAIN) {
                        persist_window_state(&main);
                        if settings::current(app).close_to_tray {
                            api.prevent_close();
                            let _ = main.hide();
                            return;
                        }
                    }
                    if let Some(pip) = app.get_webview_window(PIP) {
                        persist_window_state(&pip);
                    }
                }
                (MAIN, WindowEvent::Destroyed) => app.exit(0),
                (MAIN, WindowEvent::Resized(_)) => {
                    if let Some(main) = app.get_webview_window(MAIN) {
                        notify_main_maximized(&main);
                        // "Minimize to mini player"
                        if main.is_minimized().unwrap_or(false)
                            && app.get_webview_window(PIP).is_none()
                            && settings::current(app).minimize_to_pip
                        {
                            let app = app.clone();
                            tauri::async_runtime::spawn(async move {
                                let _ = open_pip(&app);
                            });
                        }
                    }
                }
                (PIP, WindowEvent::Destroyed) => on_pip_closed(app),
                _ => {}
            }
        })
        .run(tauri::generate_context!())
        .expect("failed to run YouTube Music");
}
