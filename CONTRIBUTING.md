# Contributing to pomocapy

English | [日本語](CONTRIBUTING.ja.md)

Thank you for your interest in pomocapy. You can write issues and pull requests in English or Japanese.

For a bug or an idea, [open an issue](https://github.com/grazie-a-k-a-keita/pomocapy/issues/new/choose). Before you start a large change, open an issue first so that we can agree on the direction.

## Run from source

You need a Mac with Apple silicon and the Xcode Command Line Tools (`xcode-select --install`). Get the other tools in one of two ways:

- **Install them yourself.** You need Node.js 22.12 or later, pnpm 10, and [Rust](https://rustup.rs/) 1.92 or later.
- **Use [Nix](https://nixos.org/download/) with flakes enabled.** Run `nix develop` in the repository to get the same versions as CI. If you use [direnv](https://direnv.net/), run `direnv allow` once instead.

Then start the app:

```bash
git clone https://github.com/grazie-a-k-a-keita/pomocapy.git
cd pomocapy
pnpm install
pnpm tauri dev
```

## Find your way around

| Path                     | Contents                                              |
| ------------------------ | ----------------------------------------------------- |
| `src-tauri/src/timer.rs` | The timer rules and their tests                       |
| `src-tauri/src/main.rs`  | The menu bar item and the popup window                |
| `index.html`, `src/`     | The contents of the popup                             |
| `scripts/capybara.mjs`   | The capybara, drawn once for the icons and the README |

Do not edit the image files. Edit the scripts, and then run `node scripts/generate-icons.mjs` for the icons and `node scripts/generate-demo.mjs` for the README picture. The icon script also needs `rsvg-convert`, which Nix provides. Without Nix, run `brew install librsvg`.

## Send a pull request

1. Create a branch from `main`.
2. Make your change. Add a test if you change the timer rules.
3. Run `pnpm format` to format the code.
4. Run `pnpm check`. CI runs the same command, and it fails if the code is not formatted.
5. Open a pull request.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), such as `feat: ...` or `fix: ...`.

## Release a version (maintainers)

1. Create a branch. Change `version` in `src-tauri/Cargo.toml`, and then run `cargo update --workspace` in `src-tauri`.
2. Open a pull request with both changed files, and merge it.

   The merge starts the Release workflow. It builds the app, tags the commit, and publishes the release. A merge that keeps the version publishes nothing.

3. The Homebrew formula updates itself within a day. To update it now, run:

   ```bash
   gh workflow run update.yml --repo grazie-a-k-a-keita/homebrew-tap
   ```
