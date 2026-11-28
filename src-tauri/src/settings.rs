//! App-wide settings (persisted to `settings.json`), system tray and "About" information.

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{fs, path::PathBuf, sync::Mutex};
use tauri::{
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, Runtime,
};
use tauri_plugin_autostart::ManagerExt;

use crate::{close_pip, eval_in, open_pip, persist_window_state, show_main, MAIN, PIP, YTM_URL};

pub const REPO_URL: &str = "https://github.com/mathis-emaille/YouTube-Music-Desktop";
pub const AUTOSTART_FLAG: &str = "--minimized";

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    /// Closing the main window hides it to the tray instead of quitting.
    pub close_to_tray: bool,
    /// Minimizing the main window opens the mini player.
    pub minimize_to_pip: bool,
    /// Hide the main window while the mini player is open.
    pub hide_main_in_pip: bool,
    /// When launched at Windows startup, stay in the tray.
    pub start_minimized: bool,
    /// Zoom factor of the YouTube Music page.
    pub zoom: f64,
    /// Check GitHub Releases for updates in the background.
    pub auto_update: bool,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            close_to_tray: false,
            minimize_to_pip: false,
            hide_main_in_pip: true,
            start_minimized: true,
            zoom: 1.0,
            auto_update: true,
        }
    }
}

pub struct SettingsState(pub Mutex<Settings>);

fn settings_path<R: Runtime>(app: &AppHandle<R>) -> Option<PathBuf> {
    app.path().app_config_dir().ok().map(|p| p.join("settings.json"))
}

pub fn load<R: Runtime>(app: &AppHandle<R>) -> Settings {
    settings_path(app)
        .and_then(|p| fs::read_to_string(p).ok())
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

fn save<R: Runtime>(app: &AppHandle<R>, settings: &Settings) {
    let Some(path) = settings_path(app) else { return };
    if let Some(parent) = path.parent() {
        let _ = fs::create_dir_all(parent);
    }
    if let Ok(json) = serde_json::to_string_pretty(settings) {
        let _ = fs::write(path, json);
    }
}

pub fn current<R: Runtime>(app: &AppHandle<R>) -> Settings {
    app.try_state::<SettingsState>()
        .and_then(|s| s.0.lock().ok().map(|g| g.clone()))
        .unwrap_or_default()
}

pub fn apply_zoom<R: Runtime>(app: &AppHandle<R>) {
    if let Some(main) = app.get_webview_window(MAIN) {
        let _ = main.set_zoom(current(app).zoom);
    }
}

fn snapshot<R: Runtime>(app: &AppHandle<R>) -> Value {
    let info = app.package_info();
    json!({
        "settings": current(app),
        "autostart": app.autolaunch().is_enabled().unwrap_or(false),
        "about": {
            "name": info.name,
            "version": info.version.to_string(),
            "tauri": tauri::VERSION,
            "configDir": app.path().app_config_dir().map(|p| p.display().to_string()).unwrap_or_default(),
            "repo": REPO_URL,
        }
    })
}

/// Opens an https URL or a local folder with the OS default handler.
fn open_external(target: &str) {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        let _ = std::process::Command::new("rundll32")
            .args(["url.dll,FileProtocolHandler", target])
            .creation_flags(CREATE_NO_WINDOW)
            .spawn();
    }
    #[cfg(target_os = "macos")]
    let _ = std::process::Command::new("open").arg(target).spawn();
    #[cfg(all(unix, not(target_os = "macos")))]
    let _ = std::process::Command::new("xdg-open").arg(target).spawn();
}

pub fn quit<R: Runtime>(app: &AppHandle<R>) {
    for label in [MAIN, PIP] {
        if let Some(w) = app.get_webview_window(label) {
            persist_window_state(&w);
        }
    }
    app.exit(0);
}

fn toggle_pip<R: Runtime>(app: &AppHandle<R>) {
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        if app.get_webview_window(PIP).is_some() {
            close_pip(&app);
        } else {
            let _ = open_pip(&app);
        }
    });
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

#[tauri::command]
pub fn get_settings<R: Runtime>(app: AppHandle<R>) -> Value {
    snapshot(&app)
}

/// Merges `patch` into the settings. `autostart` is handled by the OS, not the file.
#[tauri::command]
pub fn set_settings<R: Runtime>(app: AppHandle<R>, patch: Value) -> Value {
    if let Some(enable) = patch.get("autostart").and_then(Value::as_bool) {
        let launcher = app.autolaunch();
        let _ = if enable { launcher.enable() } else { launcher.disable() };
    }

    let mut merged = serde_json::to_value(current(&app)).unwrap_or(Value::Null);
    if let (Some(obj), Some(p)) = (merged.as_object_mut(), patch.as_object()) {
        for (k, v) in p {
            if obj.contains_key(k) {
                obj.insert(k.clone(), v.clone());
            }
        }
    }
    let mut next: Settings = serde_json::from_value(merged).unwrap_or_default();
    next.zoom = if next.zoom.is_finite() { next.zoom.clamp(0.5, 2.0) } else { 1.0 };

    if let Some(state) = app.try_state::<SettingsState>() {
        if let Ok(mut guard) = state.0.lock() {
            *guard = next.clone();
        }
    }
    save(&app, &next);
    apply_zoom(&app);

    let snap = snapshot(&app);
    eval_in(&app, MAIN, &format!("window.__ytMusic && window.__ytMusic.onSettings({snap})"));
    eval_in(&app, PIP, &format!("window.cmSettings && window.cmSettings({snap})"));
    snap
}

#[tauri::command]
pub fn open_url(url: String) {
    if url.starts_with("https://") && !url.contains(['"', ' ', '\n']) {
        open_external(&url);
    }
}

#[tauri::command]
pub fn open_config_dir<R: Runtime>(app: AppHandle<R>) {
    if let Ok(dir) = app.path().app_config_dir() {
        let _ = fs::create_dir_all(&dir);
        open_external(&dir.display().to_string());
    }
}

#[tauri::command]
pub fn reload_main<R: Runtime>(app: AppHandle<R>) {
    eval_in(&app, MAIN, "location.reload()");
}

/// Wipes cookies/cache (signs out of YouTube Music) and reloads.
#[tauri::command]
pub fn clear_data<R: Runtime>(app: AppHandle<R>) {
    if let Some(main) = app.get_webview_window(MAIN) {
        let _ = main.clear_all_browsing_data();
        if let Ok(url) = YTM_URL.parse() {
            let _ = main.navigate(url);
        }
    }
}

#[tauri::command]
pub fn app_quit<R: Runtime>(app: AppHandle<R>) {
    quit(&app);
}

/// From the mini player: go back to the main window and open its settings.
#[tauri::command]
pub async fn open_main_settings<R: Runtime>(app: AppHandle<R>) {
    if app.get_webview_window(PIP).is_some() {
        close_pip(&app);
    }
    show_main(&app);
    eval_in(&app, MAIN, "window.__ytMusic && window.__ytMusic.openSettings()");
}

// ---------------------------------------------------------------------------
// Tray
// ---------------------------------------------------------------------------

pub fn build_tray(app: &tauri::App) -> tauri::Result<()> {
    let show = MenuItem::with_id(app, "show", "Afficher YouTube Music", true, None::<&str>)?;
    let pip = MenuItem::with_id(app, "pip", "Mini lecteur", true, None::<&str>)?;
    let toggle = MenuItem::with_id(app, "toggle", "Lecture / Pause", true, None::<&str>)?;
    let prev = MenuItem::with_id(app, "prev", "Précédent", true, None::<&str>)?;
    let next = MenuItem::with_id(app, "next", "Suivant", true, None::<&str>)?;
    let settings = MenuItem::with_id(app, "settings", "Paramètres…", true, None::<&str>)?;
    let quit_item = MenuItem::with_id(app, "quit", "Quitter", true, None::<&str>)?;
    let menu = Menu::with_items(
        app,
        &[
            &show,
            &pip,
            &PredefinedMenuItem::separator(app)?,
            &toggle,
            &prev,
            &next,
            &PredefinedMenuItem::separator(app)?,
            &settings,
            &quit_item,
        ],
    )?;

    let mut builder = TrayIconBuilder::with_id("youtube-music")
        .tooltip("YouTube Music")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "show" => {
                if app.get_webview_window(PIP).is_some() {
                    close_pip(app);
                } else {
                    show_main(app);
                }
            }
            "pip" => toggle_pip(app),
            cmd @ ("toggle" | "prev" | "next") => eval_in(
                app,
                MAIN,
                &format!("window.__ytMusic && window.__ytMusic.exec('{cmd}')"),
            ),
            "settings" => {
                let app = app.clone();
                tauri::async_runtime::spawn(async move { open_main_settings(app).await });
            }
            "quit" => quit(app),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                let app = tray.app_handle();
                if let Some(pip) = app.get_webview_window(PIP) {
                    let _ = pip.set_focus();
                } else {
                    show_main(app);
                }
            }
        });
    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }
    builder.build(app)?;
    Ok(())
}
