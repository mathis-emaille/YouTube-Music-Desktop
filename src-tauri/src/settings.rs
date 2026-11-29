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
    /// UI language: "auto" (follow YouTube Music) or a code from `LANGS`.
    pub language: String,
    /// Send the anonymous daily usage ping (see telemetry.rs).
    pub telemetry: bool,
    /// Random id generated at first launch, only used to count unique installs.
    pub install_id: String,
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
            language: "auto".into(),
            telemetry: true,
            install_id: String::new(),
        }
    }
}

pub struct SettingsState(pub Mutex<Settings>);

/// Language reported by the YouTube Music page (follows the Google account).
#[derive(Default)]
pub struct DetectedLang(pub Mutex<String>);

pub const LANGS: [&str; 6] = ["en", "fr", "es", "de", "pt-BR", "zh-CN"];

/// Maps any locale code to a supported UI language.
pub fn resolve_lang(code: &str) -> &'static str {
    let c = code.to_ascii_lowercase();
    if c.starts_with("fr") {
        "fr"
    } else if c.starts_with("es") {
        "es"
    } else if c.starts_with("de") {
        "de"
    } else if c.starts_with("pt") {
        "pt-BR"
    } else if c.starts_with("zh") {
        "zh-CN"
    } else {
        "en"
    }
}

fn detected<R: Runtime>(app: &AppHandle<R>) -> String {
    app.try_state::<DetectedLang>()
        .and_then(|s| s.0.lock().ok().map(|g| g.clone()))
        .unwrap_or_default()
}

pub fn effective_lang<R: Runtime>(app: &AppHandle<R>) -> &'static str {
    let s = current(app);
    if s.language != "auto" && !s.language.is_empty() {
        return resolve_lang(&s.language);
    }
    let d = detected(app);
    if !d.is_empty() {
        return resolve_lang(&d);
    }
    sys_locale().map(|l| resolve_lang(&l)).unwrap_or("en")
}

/// Windows user UI language (used until the page reports its own).
fn sys_locale() -> Option<String> {
    static CACHE: std::sync::OnceLock<Option<String>> = std::sync::OnceLock::new();
    CACHE.get_or_init(read_sys_locale).clone()
}

fn read_sys_locale() -> Option<String> {
    std::env::var("LANG").ok().filter(|v| !v.is_empty()).or_else(|| {
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            let out = std::process::Command::new("powershell")
                .args(["-NoProfile", "-Command", "(Get-UICulture).Name"])
                .creation_flags(0x0800_0000)
                .output()
                .ok()?;
            let s = String::from_utf8_lossy(&out.stdout).trim().to_string();
            (!s.is_empty()).then_some(s)
        }
        #[cfg(not(windows))]
        None
    })
}

fn settings_path<R: Runtime>(app: &AppHandle<R>) -> Option<PathBuf> {
    app.path().app_config_dir().ok().map(|p| p.join("settings.json"))
}

pub fn load<R: Runtime>(app: &AppHandle<R>) -> Settings {
    let mut s: Settings = settings_path(app)
        .and_then(|p| fs::read_to_string(p).ok())
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default();
    if s.install_id.is_empty() {
        s.install_id = crate::telemetry::new_install_id();
        save(app, &s);
    }
    s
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
        "lang": effective_lang(app),
        "detectedLang": resolve_lang(&detected(app)),
        "langs": LANGS,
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
            if obj.contains_key(k) && k != "installId" {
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
    broadcast(&app)
}

/// Pushes the settings snapshot to both webviews and relabels the tray.
fn broadcast<R: Runtime>(app: &AppHandle<R>) -> Value {
    let snap = snapshot(app);
    eval_in(app, MAIN, &format!("window.__ytMusic && window.__ytMusic.onSettings({snap})"));
    eval_in(app, PIP, &format!("window.cmSettings && window.cmSettings({snap})"));
    refresh_tray(app);
    snap
}

/// Called by the YouTube Music page with its own language (Google account setting).
#[tauri::command]
pub fn set_detected_lang<R: Runtime>(app: AppHandle<R>, lang: String) {
    let lang: String = lang.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_').take(16).collect();
    let before = effective_lang(&app);
    if let Some(state) = app.try_state::<DetectedLang>() {
        if let Ok(mut g) = state.0.lock() {
            if *g == lang {
                return;
            }
            *g = lang;
        }
    }
    if effective_lang(&app) != before {
        broadcast(&app);
    }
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

const TRAY_ID: &str = "youtube-music";

/// Tray labels: show, mini player, play/pause, previous, next, settings, quit.
fn tray_labels(lang: &str) -> [&'static str; 7] {
    match lang {
        "fr" => ["Afficher YouTube Music", "Mini lecteur", "Lecture / Pause", "Précédent", "Suivant", "Paramètres…", "Quitter"],
        "es" => ["Mostrar YouTube Music", "Minirreproductor", "Reproducir / Pausar", "Anterior", "Siguiente", "Configuración…", "Salir"],
        "de" => ["YouTube Music anzeigen", "Mini-Player", "Wiedergabe / Pause", "Zurück", "Weiter", "Einstellungen…", "Beenden"],
        "pt-BR" => ["Mostrar YouTube Music", "Miniplayer", "Reproduzir / Pausar", "Anterior", "Próxima", "Configurações…", "Sair"],
        "zh-CN" => ["显示 YouTube Music", "迷你播放器", "播放 / 暂停", "上一首", "下一首", "设置…", "退出"],
        _ => ["Show YouTube Music", "Mini player", "Play / Pause", "Previous", "Next", "Settings…", "Quit"],
    }
}

fn tray_menu<R: Runtime, M: Manager<R>>(app: &M, lang: &str) -> tauri::Result<Menu<R>> {
    let l = tray_labels(lang);
    let show = MenuItem::with_id(app, "show", l[0], true, None::<&str>)?;
    let pip = MenuItem::with_id(app, "pip", l[1], true, None::<&str>)?;
    let toggle = MenuItem::with_id(app, "toggle", l[2], true, None::<&str>)?;
    let prev = MenuItem::with_id(app, "prev", l[3], true, None::<&str>)?;
    let next = MenuItem::with_id(app, "next", l[4], true, None::<&str>)?;
    let settings = MenuItem::with_id(app, "settings", l[5], true, None::<&str>)?;
    let quit_item = MenuItem::with_id(app, "quit", l[6], true, None::<&str>)?;
    Menu::with_items(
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
    )
}

fn refresh_tray<R: Runtime>(app: &AppHandle<R>) {
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        if let Ok(menu) = tray_menu(app, effective_lang(app)) {
            let _ = tray.set_menu(Some(menu));
        }
    }
}

pub fn build_tray(app: &tauri::App) -> tauri::Result<()> {
    let menu = tray_menu(app, effective_lang(app.handle()))?;
    let mut builder = TrayIconBuilder::with_id(TRAY_ID)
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
