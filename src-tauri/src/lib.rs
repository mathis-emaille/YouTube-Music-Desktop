use serde::{Deserialize, Serialize};
use std::{fs, path::PathBuf};
use tauri::{Manager, PhysicalPosition, PhysicalSize, Position, Size, WebviewWindow, WindowEvent};

const MIN_WIDTH: u32 = 960;
const MIN_HEIGHT: u32 = 640;
const WINDOW_STATE_FILE: &str = "window-state.json";

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct WindowState {
    width: u32,
    height: u32,
    x: i32,
    y: i32,
}

fn window_state_path<R: tauri::Runtime>(app: &tauri::AppHandle<R>) -> Option<PathBuf> {
    app.path()
        .app_config_dir()
        .ok()
        .map(|path| path.join(WINDOW_STATE_FILE))
}

fn load_window_state<R: tauri::Runtime>(app: &tauri::AppHandle<R>) -> Option<WindowState> {
    let path = window_state_path(app)?;
    let contents = fs::read_to_string(path).ok()?;
    serde_json::from_str(&contents).ok()
}

fn persist_window_state<R: tauri::Runtime>(window: &WebviewWindow<R>) {
    let Ok(false) = window.is_maximized() else {
        return;
    };

    let Ok(size) = window.inner_size() else {
        return;
    };
    let Ok(position) = window.outer_position() else {
        return;
    };

    let state = WindowState {
        width: size.width.max(MIN_WIDTH),
        height: size.height.max(MIN_HEIGHT),
        x: position.x,
        y: position.y,
    };

    let Some(path) = window_state_path(&window.app_handle()) else {
        return;
    };
    let Some(parent) = path.parent() else {
        return;
    };

    if fs::create_dir_all(parent).is_err() {
        return;
    }

    let Ok(json) = serde_json::to_string_pretty(&state) else {
        return;
    };

    let _ = fs::write(path, json);
}

fn restore_window_state<R: tauri::Runtime>(window: &WebviewWindow<R>) {
    let Some(state) = load_window_state(&window.app_handle()) else {
        return;
    };

    let _ = window.set_size(Size::Physical(PhysicalSize::new(state.width, state.height)));
    let _ = window.set_position(Position::Physical(PhysicalPosition::new(state.x, state.y)));
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if let Some(window) = app.get_webview_window("main") {
                restore_window_state(&window);
            }

            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() != "main" {
                return;
            }

            if let WindowEvent::CloseRequested { .. } = event {
                if let Some(webview_window) = window.get_webview_window(window.label()) {
                    persist_window_state(&webview_window);
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("failed to run Clear Music");
}
