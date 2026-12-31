## pomocapy

English | [日本語](README.ja.md)

A Pomodoro timer for people who can't stick with Pomodoro.

pomocapy lives in the macOS menu bar. No Dock icon, no main window: just the time you have left, and a popup when it's time for a break.

> [!NOTE]
> pomocapy is in early development. There are no prebuilt releases yet, so you need to run it from source.

### Features

- 25-minute work and 5-minute break timers that repeat automatically
- A capybara in the menu bar that walks while you work and sleeps during breaks
- Left-click the capybara to start or pause, right-click to start over or quit
- Popup in the center of the screen when work or a break ends (press Esc to close it)

### Development

pomocapy is built with [Tauri v2](https://v2.tauri.app/), Rust, and TypeScript.

#### Requirements

- A Mac with Apple silicon
- Xcode Command Line Tools (`xcode-select --install`)
- [Nix](https://nixos.org/download/) with flakes enabled

Nix provides Node.js, pnpm, and the Rust toolchain. If you use [direnv](https://direnv.net/), run `direnv allow` instead of `nix develop`.

#### Run

```bash
git clone https://github.com/grazie-a-k-a-keita/pomocapy.git
cd pomocapy
nix develop
pnpm install
pnpm tauri dev
```

The timer waits at `25:00` when the app launches. Left-click it in the menu bar to start.

### Contributing

Bug reports and feature requests are welcome. Please [open an issue](https://github.com/grazie-a-k-a-keita/pomocapy/issues).

### License

[MIT](LICENSE)
