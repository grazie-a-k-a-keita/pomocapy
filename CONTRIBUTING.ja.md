# pomocapyへのコントリビュート

[English](CONTRIBUTING.md) | 日本語

pomocapyに興味を持っていただき、ありがとうございます。Issueとプルリクエストは、英語でも日本語でも書けます。

バグやアイデアは、[Issueを作成](https://github.com/grazie-a-k-a-keita/pomocapy/issues/new/choose)して教えてください。大きな変更をしたいときは、方向性を合わせるために、作業の前にIssueを作成してください。

## ソースコードから動かす

必要なものは次のとおりです。

- Apple siliconのMac
- Xcode Command Line Tools（`xcode-select --install`）
- flakesを有効にした [Nix](https://nixos.org/download/)

Node.js、pnpm、RustはNixが用意します。[direnv](https://direnv.net/) を使っている場合は、`nix develop` の代わりに `direnv allow` を実行してください。

```bash
git clone https://github.com/grazie-a-k-a-keita/pomocapy.git
cd pomocapy
nix develop
pnpm install
pnpm tauri dev
```

## ファイルの場所

| パス | 内容 |
| --- | --- |
| `src-tauri/src/timer.rs` | タイマーのルールとテスト |
| `src-tauri/src/main.rs` | メニューバーの表示とポップアップのウィンドウ |
| `index.html`、`src/` | ポップアップの中身 |
| `scripts/capybara.mjs` | カピバラの絵。アイコンとREADMEの両方で使う |

画像ファイルは直接編集しないでください。スクリプトを編集してから、アイコンは `node scripts/generate-icons.mjs`、READMEの画像は `node scripts/generate-demo.mjs` で作り直します。

## プルリクエストを送る

1. `main` からブランチを作ります。
2. 変更を加えます。タイマーのルールを変えるときは、テストを追加します。
3. `pnpm check` を実行します。CIでも同じコマンドを実行します。
4. プルリクエストを作成します。

コミットメッセージは、`feat: ...` や `fix: ...` のように [Conventional Commits](https://www.conventionalcommits.org/ja/) の形式で書きます。

## バージョンをリリースする（メンテナー向け）

1. ブランチを作ります。`src-tauri/Cargo.toml` の `version` を変えてから、`src-tauri` で `cargo update --workspace` を実行します。
2. 変更された2つのファイルでプルリクエストを作成し、マージします。

	マージするとReleaseワークフローが始まり、アプリのビルド、コミットへのタグ付け、リリースの公開を行います。バージョンを変えないマージでは、何も公開されません。

3. Homebrewのformulaは、1日以内に自動で更新されます。すぐに更新するときは、次のコマンドを実行します。

	```bash
	gh workflow run update.yml --repo grazie-a-k-a-keita/homebrew-tap
	```
