use std::thread;
use std::time::Duration;
use tauri::Manager;
use tauri::tray::TrayIconBuilder;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let tray = TrayIconBuilder::new().title("25:00").build(app)?;
            let handle = app.handle().clone();

            thread::spawn(move || {
                let mut remaining = 25 * 60;

                while remaining > 0 {
                    thread::sleep(Duration::from_secs(1));
                    remaining -= 1;

                    let text = format!("{:02}:{:02}", remaining / 60, remaining % 60);
                    let _ = tray.set_title(Some(text));
                }

                if let Some(window) = handle.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![greet])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
