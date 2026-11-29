//! Daily usage ping: app version, UI language and a random install id, so we know how many
//! people use the app. Nothing else is sent. Can be turned off in Settings > Advanced.

use std::{hash::{BuildHasher, Hasher}, time::Duration};
use tauri::{AppHandle, Runtime};

use crate::settings;

const ENDPOINT: &str = "https://youtube-music-desktop-telemetry.mathis-emaille.workers.dev/ping";

/// Random UUID v4, generated once at first launch.
pub fn new_install_id() -> String {
    let mut hex = String::new();
    for i in 0..2 {
        let mut h = std::collections::hash_map::RandomState::new().build_hasher();
        h.write_usize(i);
        hex.push_str(&format!("{:016x}", h.finish()));
    }
    format!("{}-{}-4{}-a{}-{}", &hex[0..8], &hex[8..12], &hex[13..16], &hex[17..20], &hex[20..32])
}

pub fn spawn<R: Runtime>(app: &AppHandle<R>) {
    let app = app.clone();
    std::thread::spawn(move || loop {
        std::thread::sleep(Duration::from_secs(20));
        let s = settings::current(&app);
        if s.telemetry {
            let _ = ureq::post(ENDPOINT).timeout(Duration::from_secs(10)).send_json(serde_json::json!({
                "id": s.install_id,
                "version": app.package_info().version.to_string(),
                "lang": settings::effective_lang(&app),
            }));
        }
        std::thread::sleep(Duration::from_secs(12 * 3600));
    });
}
