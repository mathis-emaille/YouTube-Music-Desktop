//! Auto-update from GitHub Releases (`latest.json` produced by tauri-action, signed with minisign).

use serde_json::{json, Value};
use std::{sync::Mutex, time::Duration};
use tauri::{AppHandle, Manager, Runtime};
use tauri_plugin_updater::{Update, UpdaterExt};

use crate::{eval_in, settings, MAIN};

#[derive(Default)]
pub struct PendingUpdate(pub Mutex<Option<Update>>);

fn describe(update: &Update) -> Value {
    json!({
        "available": true,
        "version": update.version,
        "current": update.current_version,
        "notes": update.body.clone().unwrap_or_default(),
        "date": update.date.map(|d| d.to_string()),
    })
}

async fn check<R: Runtime>(app: &AppHandle<R>) -> Result<Value, String> {
    let updater = app.updater().map_err(|e| e.to_string())?;
    let found = updater.check().await.map_err(|e| e.to_string())?;
    let out = match &found {
        Some(u) => describe(u),
        None => json!({ "available": false, "current": app.package_info().version.to_string() }),
    };
    if let Some(state) = app.try_state::<PendingUpdate>() {
        if let Ok(mut g) = state.0.lock() {
            *g = found;
        }
    }
    Ok(out)
}

/// Background check shortly after launch, then every 6 hours.
pub fn spawn_auto_check<R: Runtime>(app: &AppHandle<R>) {
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        tokio_sleep(Duration::from_secs(8)).await;
        loop {
            if settings::current(&app).auto_update {
                if let Ok(info) = check(&app).await {
                    if info["available"] == true {
                        eval_in(&app, MAIN, &format!("window.__ytMusic && window.__ytMusic.onUpdate({info})"));
                    }
                }
            }
            tokio_sleep(Duration::from_secs(6 * 3600)).await;
        }
    });
}

async fn tokio_sleep(d: Duration) {
    let _ = tauri::async_runtime::spawn_blocking(move || std::thread::sleep(d)).await;
}

#[tauri::command]
pub async fn check_update<R: Runtime>(app: AppHandle<R>) -> Result<Value, String> {
    check(&app).await
}

/// Downloads + installs the pending update (NSIS, passive), then restarts.
#[tauri::command]
pub async fn install_update<R: Runtime>(app: AppHandle<R>) -> Result<(), String> {
    let pending = app
        .try_state::<PendingUpdate>()
        .and_then(|s| s.0.lock().ok().and_then(|mut g| g.take()));
    let update = match pending {
        Some(u) => u,
        None => app
            .updater()
            .map_err(|e| e.to_string())?
            .check()
            .await
            .map_err(|e| e.to_string())?
            .ok_or("Aucune mise à jour disponible")?,
    };
    let progress_app = app.clone();
    let mut done: u64 = 0;
    update
        .download_and_install(
            move |chunk, total| {
                done += chunk as u64;
                if let Some(total) = total {
                    let pct = (done * 100 / total.max(1)).min(100);
                    eval_in(&progress_app, MAIN, &format!("window.__ytMusic && window.__ytMusic.onUpdateProgress({pct})"));
                }
            },
            || {},
        )
        .await
        .map_err(|e| e.to_string())?;
    for label in [MAIN, crate::PIP] {
        if let Some(w) = app.get_webview_window(label) {
            crate::persist_window_state(&w);
        }
    }
    app.restart();
}
