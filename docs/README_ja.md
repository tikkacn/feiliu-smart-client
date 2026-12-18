<h1 align="center">
  <img src="../src-tauri/icons/icon.png" alt="Clash" width="128" />
  <br>
  <a href="https://github.com/zzzgydi/clash-verge">Clash Verge</a> の継続プロジェクト
  <br>
</h1>

<h3 align="center">
<a href="https://github.com/tauri-apps/tauri">Tauri</a> で構築された Clash Meta GUI。
</h3>

<p align="center">
  言語:
  <a href="./README_en.md">English</a> ·
  <a href="./README_es.md">Español</a> ·
  <a href="./README_fa.md">فارسی</a> ·
  <a href="./README_ja.md">日本語</a> ·
  <a href="./README_ko.md">한국어</a> ·
  <a href="./README_pt.md">Português</a> ·
  <a href="./README_ru.md">Русский</a> ·
  <a href="../README.md">简体中文</a>
</p>

## プレビュー

| ダーク                                  | ライト                                   |
| --------------------------------------- | ---------------------------------------- |
| ![ダークプレビュー](./preview_dark.png) | ![ライトプレビュー](./preview_light.png) |

## インストール

[リリースページ](https://github.com/clash-verge-rev/clash-verge-rev/releases) から、ご利用のプラットフォームに対応したインストーラーをダウンロードしてください。<br>
Windows (x64/x86)、Linux (x64/arm64)、macOS 11+ (Intel/Apple) をサポートしています。

#### リリースチャンネルの選び方

| チャンネル  | 説明                                                             | リンク                                                                                 |
| :---------- | :--------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
| Stable      | 安定版。信頼性が高く、日常利用に最適です。                       | [Release](https://github.com/clash-verge-rev/clash-verge-rev/releases)                 |
| Alpha (EOL) | 公開フローの検証に使用した旧テスト版。                           | [Alpha](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/alpha)         |
| AutoBuild   | 継続的に更新されるテスト版。フィードバックや新機能検証向けです。 | [AutoBuild](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/autobuild) |

#### インストール手順と FAQ

詳しい導入手順やトラブルシュートは [Feiliu クライアントガイド](https://guide.tikka.cn) を参照してください。

### Telegram チャンネル

チュートリアル、ダウンロード、利用方法は [Feiliu クライアントガイド](https://guide.uutec.net) を参照してください。

### ⚡️ [Anyuse — AI エージェントにグローバル検索・SNS トラッキング・マルチモーダル API をワンストップで接続](https://anyuse.app/?utm_source=clash-verge-rev)

> 海外の AI を使ううえで、ネットワークは最初の一歩にすぎません — もっと面倒なのは、海外ツールごとに個別の登録、リスク審査の通過、外貨カードの紐付け、月額サブスクリプションの購入が必要になることです。Anyuse のアカウント 1 つで、こうした外部機能をまとめてあなたの Agent に接続できます。

- 📡 **中国・海外の SNS トラッキングとコンテンツ取得**: アカウントの育成もスクレイピング対策との格闘も不要。**X (Twitter)、YouTube、TikTok、Instagram** および **小紅書、抖音、WeChat 公式アカウント** のアカウント動向・投稿・コメント・トレンドを直接追跡できます。
- 🌐 **リアルタイムのウェブ検索とページ取得**: **Google、Exa、Tavily、Firecrawl、Jina** などの検索・ウェブ解析機能を集約（機能カタログは随時更新）。AI がいつでも一次の公開情報を取得できます。
- 🎨 **主要な画像生成 / 動画生成 / マルチモーダルを統一的に呼び出し**: **GPT Image、Flux、Seedream、Kling、Seedance** などのマルチモーダルモデルに加え、音声合成・文字起こし、ドキュメント変換、OCR も 1 つの入口から利用可能 — あちこちで会員登録する必要はありません。
- 🔌 **MCP / CLI / HTTP API にネイティブ対応**: 設定 1 つで **Claude Code、Codex、Cursor、Claude.ai、Cherry Studio、OpenClaw** などの主要クライアントに直接接続でき、@anyuse/cli や標準 API によるスクリプト連携にも対応しています。
- 💳 **Alipay / WeChat でチャージ可能、月額料金を抱え込まない従量課金**: 外貨カードの壁や使わないサブスクリプションの山とはお別れ — 残高プールは 1 つで、使った分だけ引き落とされます。呼び出し前に見積もりが提示され、1 回あたりの予算や API Key の利用上限も設定できるので、Agent が残高を使い切る心配はありません。
- 🎁 **新規ユーザーは登録してメール認証を済ませるだけで $1 の無料体験クレジットを進呈** — まず動かしてからチャージ: 👉 [今すぐ Anyuse を試す](https://anyuse.app/?utm_source=clash-verge-rev)

---

## 機能

- 高性能な Rust と Tauri 2 フレームワークに基づくデスクトップアプリ
- 組み込みの [Clash.Meta (mihomo)](https://github.com/MetaCubeX/mihomo) コアを搭載し、`Alpha` チャンネルへの切り替えも可能
- テーマカラーやプロキシグループ／トレイアイコン、`CSS Injection` をカスタマイズできる洗練された UI
- 設定ファイルの管理および拡張（Merge・Script 支援）、構成シンタックスヒントを提供
- システムプロキシ制御、ガード機能、`TUN`（仮想ネットワークアダプタ）モード
- ノードとルールのビジュアルエディタ
- WebDAV による設定のバックアップと同期

### FAQ

プラットフォーム別の案内は [Feiliu クライアントガイド](https://guide.tikka.cn) を参照してください。

### 寄付

[Clash Verge Rev の開発を支援する](https://github.com/sponsors/clash-verge-rev)

## 開発

詳細な貢献ガイドは [CONTRIBUTING.md](../CONTRIBUTING.md) をご覧ください。

**Tauri** の前提条件を整えたら、以下のコマンドで開発サーバーを起動できます:

```shell
pnpm i
pnpm run prebuild
pnpm dev
```

## コントリビューション

Issue や Pull Request を歓迎します。

## 謝辞

Clash Verge Rev は、以下のプロジェクトに影響を受けています。

- [zzzgydi/clash-verge](https://github.com/zzzgydi/clash-verge): Tauri ベースの Clash GUI。Windows / macOS / Linux に対応。
- [tauri-apps/tauri](https://github.com/tauri-apps/tauri): Web フロントエンドで小型・高速・安全なデスクトップアプリを構築するためのフレームワーク。
- [Dreamacro/clash](https://github.com/Dreamacro/clash): Go 製のルールベーストンネル。
- [MetaCubeX/mihomo](https://github.com/MetaCubeX/mihomo): Go 製のルールベーストンネル。
- [Fndroid/clash_for_windows_pkg](https://github.com/Fndroid/clash_for_windows_pkg): Windows / macOS 向けの Clash GUI。
- [vitejs/vite](https://github.com/vitejs/vite): 次世代のフロントエンドツール群。高速な開発体験を提供。

## ライセンス

GPL-3.0 ライセンス。詳細は [LICENSE](../LICENSE) を参照してください。
