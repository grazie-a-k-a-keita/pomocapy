## pomocapy

[![CI](https://github.com/grazie-a-k-a-keita/pomocapy/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/grazie-a-k-a-keita/pomocapy/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/grazie-a-k-a-keita/pomocapy)](https://github.com/grazie-a-k-a-keita/pomocapy/releases/latest)
[![License](https://img.shields.io/github/license/grazie-a-k-a-keita/pomocapy)](LICENSE)

[English](README.md) | 日本語

ポモドーロが続かない人のための、ポモドーロタイマーです。

<img src="docs/demo.svg" width="800" alt="Macの画面。メニューバーのカピバラをクリックすると、25:00から減っていく時間の横でカピバラが歩きます。時間になると休憩を知らせるポップアップが出て、カピバラが眠ります。">

pomocapyはmacOSのメニューバーに常駐します。Dockのアイコンもメインウィンドウもありません。あるのは残り時間の表示と、休憩の時間を知らせるポップアップだけです。

### 機能

- 25分の作業と5分の休憩を自動で繰り返すタイマー
- 作業中は歩き、休憩中は眠る、メニューバーのカピバラ
- 作業や休憩が終わると画面の中央に出るポップアップ

### インストール

Apple siliconのMacと、macOS 14以降が必要です。

#### Homebrew

```bash
brew install grazie-a-k-a-keita/tap/pomocapy
```

次のコマンドで起動します。

```bash
pomocapy
```

アプリケーションフォルダからも開きたい場合は、リンクを作ります。

```bash
ln -s "$(brew --prefix)/opt/pomocapy/pomocapy.app" /Applications/
```

#### DMG

1. [最新のリリース](https://github.com/grazie-a-k-a-keita/pomocapy/releases/latest)から `pomocapy.dmg` をダウンロードします。
2. 開いて、pomocapyを **Applications** にドラッグします。
3. pomocapyを開きます。Appleの公証を受けていないため、macOSが起動を止めます。
4. **システム設定** > **プライバシーとセキュリティ** を開き、**このまま開く** をクリックします。

手順3と4は、ダウンロードしたバージョンごとに1回だけ必要です。

### 使い方

アプリを起動すると、タイマーは `25:00` で待機します。

| 操作                    | 動作                                           |
| ----------------------- | ---------------------------------------------- |
| カピバラを左クリック    | 開始・一時停止                                 |
| カピバラを右クリック    | 最初からやり直す、または終了するメニューを開く |
| ポップアップでEscを押す | ポップアップを閉じる                           |

### コントリビュート

バグ報告、アイデア、プルリクエストを歓迎します。ソースコードから動かす方法は [CONTRIBUTING.ja.md](CONTRIBUTING.ja.md) にあります。IssueやPRは日本語でも大丈夫です。

### ライセンス

[MIT](LICENSE)
