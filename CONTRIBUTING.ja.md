# pomocapyへのコントリビュート

[English](CONTRIBUTING.md) | 日本語

pomocapyに興味を持っていただき、ありがとうございます。Issueとプルリクエストは、英語でも日本語でも書けます。

バグやアイデアは、[Issueを作成](https://github.com/grazie-a-k-a-keita/pomocapy/issues/new/choose)して教えてください。大きな変更をしたいときは、方向性を合わせるために、作業の前にIssueを作成してください。

## ソースコードから動かす

Apple siliconのMacと、Xcode Command Line Tools（`xcode-select --install`）が必要です。ほかの道具は、次のどちらかの方法で用意します。

- **自分でインストールする。** Node.js 22.12以降、pnpm 10、[Rust](https://rustup.rs/) 1.92以降が必要です。
- **flakesを有効にした [Nix](https://nixos.org/download/) を使う。** リポジトリの中で `nix develop` を実行すると、CIと同じバージョンがそろいます。[direnv](https://direnv.net/) を使っている場合は、代わりに `direnv allow` を1回実行します。

次のコマンドでアプリを起動します。

```bash
git clone https://github.com/grazie-a-k-a-keita/pomocapy.git
cd pomocapy
pnpm install
pnpm tauri dev
```

## ファイルの場所

| パス                     | 内容                                         |
| ------------------------ | -------------------------------------------- |
| `src-tauri/src/timer.rs` | タイマーのルールとテスト                     |
| `src-tauri/src/main.rs`  | メニューバーの表示とポップアップのウィンドウ |
| `index.html`、`src/`     | ポップアップの中身                           |
| `scripts/capybara.mjs`   | カピバラの絵。アイコンとREADMEの両方で使う   |

画像ファイルは直接編集しないでください。スクリプトを編集してから、アイコンは `node scripts/generate-icons.mjs`、READMEの画像は `node scripts/generate-demo.mjs` で作り直します。アイコンのスクリプトには `rsvg-convert` も必要です。Nixには含まれています。Nixを使わない場合は、`brew install librsvg` で入れてください。

## プルリクエストを送る

1. `main` からブランチを作ります。
2. 変更を加えます。タイマーのルールを変えるときは、テストを追加します。
3. `pnpm format` を実行して、コードの形式を整えます。
4. `pnpm check` を実行します。CIでも同じコマンドを実行し、形式が整っていないと失敗します。
5. プルリクエストを作成します。

コミットメッセージは、`feat: ...` や `fix: ...` のように [Conventional Commits](https://www.conventionalcommits.org/ja/) の形式で書きます。

## バージョンをリリースする（メンテナー向け）

1. ブランチを作ります。`src-tauri/Cargo.toml` の `version` を変えてから、`src-tauri` で `cargo update --workspace` を実行します。
2. 変更された2つのファイルでプルリクエストを作成し、マージします。

   マージするとReleaseワークフローが始まり、アプリのビルド、コミットへのタグ付け、リリースの公開を行います。バージョンを変えないマージでは、何も公開されません。

3. Homebrewのformulaは、1日以内に自動で更新されます。すぐに更新するときは、次のコマンドを実行します。

   ```bash
   gh workflow run update.yml --repo grazie-a-k-a-keita/homebrew-tap
   ```
