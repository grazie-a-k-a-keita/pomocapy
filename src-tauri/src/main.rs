use std::thread;
use std::time::Duration;
use tauri::Manager;
use tauri::tray::TrayIconBuilder;

fn main() {
    tauri::Builder::default()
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
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
