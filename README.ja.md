## pomocapy

[English](README.md) | 日本語

ポモドーロが続かない人のための、ポモドーロタイマーです。

pomocapyはmacOSのメニューバーに常駐します。Dockのアイコンもメインウィンドウもありません。あるのは残り時間の表示と、休憩の時間を知らせるポップアップだけです。

> [!NOTE]
> pomocapyは開発の初期段階です。ビルド済みのアプリはまだ配布していないため、ソースコードから動かす必要があります。

### 機能

- 25分の作業と5分の休憩を自動で繰り返すタイマー
- 作業中は歩き、休憩中は眠る、メニューバーのカピバラ
- 左クリックで開始・一時停止、右クリックで最初からやり直し・終了
- 作業や休憩が終わると画面の中央に出るポップアップ（Escで閉じる）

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

アプリを起動すると、タイマーは `25:00` で待機します。メニューバーの表示を左クリックすると始まります。

### コントリビュート

バグ報告や機能の提案を歓迎します。[Issueを作成](https://github.com/grazie-a-k-a-keita/pomocapy/issues)してください。

### ライセンス

[MIT](LICENSE)
