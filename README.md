## pomocapy

[![CI](https://github.com/grazie-a-k-a-keita/pomocapy/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/grazie-a-k-a-keita/pomocapy/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/grazie-a-k-a-keita/pomocapy)](https://github.com/grazie-a-k-a-keita/pomocapy/releases/latest)
[![License](https://img.shields.io/github/license/grazie-a-k-a-keita/pomocapy)](LICENSE)

English | [日本語](README.ja.md)

A Pomodoro timer for people who can't stick with Pomodoro.

<img src="docs/demo.svg" width="800" alt="A Mac screen. You click the capybara in the menu bar, and it walks while the time counts down from 25:00. Then a popup says &quot;Time for a break&quot;, and the capybara sleeps.">

pomocapy lives in the macOS menu bar. It has no Dock icon and no main window. You see the time you have left, and a popup when it's time for a break.

### Features

- 25-minute work and 5-minute break timers that repeat automatically
- A capybara in the menu bar that walks while you work and sleeps during breaks
- A popup in the center of the screen when work or a break ends

### Install

You need a Mac with Apple silicon and macOS 14 or later.

#### Homebrew

```bash
brew install grazie-a-k-a-keita/tap/pomocapy
```

Then start the app:

```bash
pomocapy
```

To also open it from your Applications folder, add a link there:

```bash
ln -s "$(brew --prefix)/opt/pomocapy/pomocapy.app" /Applications/
```

#### DMG

1. Download `pomocapy.dmg` from the [latest release](https://github.com/grazie-a-k-a-keita/pomocapy/releases/latest).
2. Open it and drag pomocapy into **Applications**.
3. Open pomocapy. macOS blocks it, because the app is not notarized by Apple.
4. Open **System Settings** > **Privacy & Security** and click **Open Anyway**.

You do steps 3 and 4 once for each version you download.

### Usage

The timer waits at `25:00` when the app starts.

| Action                   | Result                              |
| ------------------------ | ----------------------------------- |
| Left-click the capybara  | Start or pause                      |
| Right-click the capybara | Open the menu to start over or quit |
| Press Esc in the popup   | Close the popup                     |

### Contributing

Bug reports, ideas, and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) to run pomocapy from source.

### License

[MIT](LICENSE)
