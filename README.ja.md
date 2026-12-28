## pomocapy

[English](README.md) | 日本語

ポモドーロが続かない人のための、ポモドーロタイマーです。

pomocapyはmacOSのメニューバーに常駐します。Dockのアイコンもメインウィンドウもありません。あるのは残り時間の表示と、休憩の時間を知らせるポップアップだけです。

> [!NOTE]
> pomocapyは開発の初期段階です。ビルド済みのアプリはまだ配布していないため、ソースコードから動かす必要があります。

### 機能

- メニューバーでの25分のカウントダウン
- 時間になると画面の中央に出るポップアップ

### 今後の予定

- [ ] Escでポップアップを閉じる
- [ ] メニューバーから開始・停止・終了する
- [ ] 5分の休憩タイマー
- [ ] どのアプリからでも使えるショートカットキー
- [ ] メニューバーにカピバラを出す

### 開発

pomocapyは [Tauri v2](https://v2.tauri.app/)、Rust、TypeScriptで作られています。

#### 必要なもの

- Apple siliconのMac
- Xcode Command Line Tools（`xcode-select --install`）
- flakesを有効にした [Nix](https://nixos.org/download/)

Node.js、pnpm、Rustのツール一式はNixが用意します。[direnv](https://direnv.net/) を使っている場合は、`nix develop` の代わりに `direnv allow` を実行してください。

#### 動かし方

```bash
git clone https://github.com/grazie-a-k-a-keita/pomocapy.git
cd pomocapy
nix develop
pnpm install
pnpm tauri dev
```

アプリを起動すると、すぐにタイマーが始まります。終了するには、ターミナルで `Ctrl+C` を押してください。

### コントリビュート

バグ報告や機能の提案を歓迎します。[Issueを作成](https://github.com/grazie-a-k-a-keita/pomocapy/issues)してください。

### ライセンス

[MIT](LICENSE)
