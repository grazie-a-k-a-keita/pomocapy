mod timer;

use std::sync::Mutex;
use std::thread;
use std::time::{Duration, Instant};

use objc2::MainThreadMarker;
use objc2_app_kit::{NSColor, NSFont, NSFontWeightRegular, NSWindow};
use objc2_quartz_core::kCACornerCurveContinuous;
use serde::Serialize;
use tauri::image::Image;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIcon, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, WebviewWindow, include_image};

use timer::{Phase, Timer};

static WALK: [Image<'static>; 4] = [
    include_image!("icons/tray/walk-0.png"),
    include_image!("icons/tray/walk-1.png"),
    include_image!("icons/tray/walk-2.png"),
    include_image!("icons/tray/walk-3.png"),
];
static REST: [Image<'static>; 4] = [
    include_image!("icons/tray/rest-0.png"),
    include_image!("icons/tray/rest-1.png"),
    include_image!("icons/tray/rest-2.png"),
    include_image!("icons/tray/rest-0.png"),
];

const UPDATE_INTERVAL: Duration = Duration::from_millis(50);

#[derive(Clone, PartialEq, Serialize)]
struct PopupContent {
    phase: Phase,
    remaining: String,
    ratio: f64,
}

fn animation(phase: Phase) -> (&'static [Image<'static>], Duration) {
    match phase {
        Phase::Work => (&WALK, Duration::from_millis(150)),
        Phase::Break => (&REST, Duration::from_millis(800)),
    }
}

fn run_timer(app: &AppHandle, tray: &TrayIcon) {
    let state = app.state::<Mutex<Timer>>();
    let mut drawn_content = None;
    let mut drawn_icon = None;

    loop {
        // Drawing waits for the main thread, and click handlers take this lock on the
        // main thread. Release it before drawing, or the two deadlock.
        let (now, switched, timer) = {
            let mut timer = state.lock().unwrap();
            // Read the time after locking, or it could be earlier than a click that just happened.
            let now = Instant::now();
            let switched = timer.tick(now);
            (now, switched, *timer)
        };

        let phase = timer.phase();
        let content = PopupContent {
            phase,
            remaining: timer::format_remaining(timer.remaining(now)),
            ratio: timer.remaining_ratio(now),
        };
        if drawn_content.as_ref() != Some(&content) {
            let _ = tray.set_title(Some(&content.remaining));
            let _ = app.emit("popup-content", &content);
            drawn_content = Some(content);
        }

        let (frames, frame_time) = animation(phase);
        let frame =
            (timer.elapsed(now).as_millis() / frame_time.as_millis()) as usize % frames.len();
        if drawn_icon != Some((phase, frame)) {
            let _ = tray.set_icon_templated(Some(frames[frame].clone()));
            drawn_icon = Some((phase, frame));
        }

        // Show the popup after sending the new content, so the old content never appears.
        if switched {
            show_popup(app);
        }

        thread::sleep(UPDATE_INTERVAL);
    }
}

/// Digits in the default font vary in width, so the title shifts every second.
/// Tauri has no font option, so this calls the macOS API directly.
fn use_fixed_width_digits(tray: &TrayIcon) -> tauri::Result<()> {
    tray.with_inner_tray_icon(|inner| {
        let button = MainThreadMarker::new()
            .and_then(|main_thread| inner.ns_status_item()?.button(main_thread));
        if let Some(button) = button {
            let size = NSFont::menuBarFontOfSize(0.0).pointSize();
            let font = NSFont::monospacedDigitSystemFontOfSize_weight(size, unsafe {
                NSFontWeightRegular
            });
            button.setFont(Some(&font));
        }
    })
}

/// CSS alone leaves the square window background visible, so this rounds the window itself.
/// Tauri's `transparent` option uses a private API, so this calls the public one directly.
fn round_popup_corners(app: &AppHandle) -> tauri::Result<()> {
    let popup = popup(app);
    // SAFETY: Tauri created this window and keeps it until the app exits.
    let window = unsafe { &*popup.ns_window()?.cast::<NSWindow>() };
    window.setOpaque(false);
    window.setBackgroundColor(Some(&NSColor::clearColor()));
    if let Some(view) = window.contentView() {
        view.setWantsLayer(true);
        if let Some(layer) = view.layer() {
            layer.setCornerRadius(24.0);
            layer.setCornerCurve(unsafe { kCACornerCurveContinuous });
            layer.setMasksToBounds(true);
        }
    }
    Ok(())
}

fn popup(app: &AppHandle) -> WebviewWindow {
    app.get_webview_window("main")
        .expect("tauri.conf.json defines the main window")
}

fn show_popup(app: &AppHandle) {
    let popup = popup(app);
    // If it is already open, leave the focus with the app the user is working in.
    if !popup.is_visible().unwrap_or(false) {
        let _ = popup.show();
        let _ = popup.set_focus();
    }
}

fn restart(app: &AppHandle) {
    app.state::<Mutex<Timer>>().lock().unwrap().restart();
    let _ = popup(app).hide();
}

fn main() {
    tauri::Builder::default()
        .manage(Mutex::new(Timer::new()))
        .setup(|app| {
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let restart_item = MenuItem::with_id(app, "restart", "Start over", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&restart_item, &quit])?;

            let tray = TrayIconBuilder::new()
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id().as_ref() {
                    "restart" => restart(app),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let timer = tray.app_handle().state::<Mutex<Timer>>();
                        timer.lock().unwrap().toggle(Instant::now());
                    }
                })
                .build(app)?;
            use_fixed_width_digits(&tray)?;
            let handle = app.handle().clone();
            round_popup_corners(&handle)?;

            thread::spawn(move || run_timer(&handle, &tray));

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
