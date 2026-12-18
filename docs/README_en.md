<h1 align="center">
  <img src="../src-tauri/icons/icon.png" alt="Clash" width="128" />
  <br>
  Continuation of <a href="https://github.com/zzzgydi/clash-verge">Clash Verge</a>
  <br>
</h1>

<h3 align="center">
A Clash Meta GUI built with <a href="https://github.com/tauri-apps/tauri">Tauri</a>.
</h3>

<p align="center">
  Languages:
  <a href="./README_en.md">English</a> ·
  <a href="./README_es.md">Español</a> ·
  <a href="./README_fa.md">فارسی</a> ·
  <a href="./README_ja.md">日本語</a> ·
  <a href="./README_ko.md">한국어</a> ·
  <a href="./README_pt.md">Português</a> ·
  <a href="./README_ru.md">Русский</a> ·
  <a href="../README.md">简体中文</a>
</p>

## Preview

| Dark                                | Light                                 |
| ----------------------------------- | ------------------------------------- |
| ![Dark Preview](./preview_dark.png) | ![Light Preview](./preview_light.png) |

## Install

Visit the [Release page](https://github.com/clash-verge-rev/clash-verge-rev/releases) to download the installer that matches your platform.<br>
We provide packages for Windows (x64/x86), Linux (x64/arm64), and macOS 11+ (Intel/Apple).

#### Choosing a Release Channel

| Channel     | Description                                                           | Link                                                                                   |
| :---------- | :-------------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
| Stable      | Official builds with high reliability, ideal for daily use.           | [Release](https://github.com/clash-verge-rev/clash-verge-rev/releases)                 |
| Alpha (EOL) | Legacy builds used to validate the publish pipeline.                  | [Alpha](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/alpha)         |
| AutoBuild   | Rolling builds for testing and feedback. Expect experimental changes. | [AutoBuild](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/autobuild) |

#### Installation Guides & FAQ

Read the [Feiliu Client Guide](https://guide.uutec.net) for installation steps, troubleshooting, and frequently asked questions.

Tutorials, downloads, and usage instructions are available at the [Feiliu Client Guide](https://guide.uutec.net).

### ⚡️ [Anyuse — One-Stop Global Search, Social Media Tracking, and Multimodal APIs for AI Agents](https://anyuse.app/?utm_source=clash-verge-rev)

> When it comes to using overseas AI, network access is only the first step — the bigger hassle is that every overseas tool requires its own sign-up, risk-control checks, a foreign-currency card, and a monthly subscription. With one Anyuse account, plug all of these external capabilities into your Agent in one go.

- 📡 **Chinese and international social media tracking and content reading**: no accounts to maintain and no anti-scraping hassle — directly track account activity, posts, comments, and trending topics on **X (Twitter), YouTube, TikTok, Instagram** as well as **Xiaohongshu, Douyin, and WeChat Official Accounts**.
- 🌐 **Real-time web search and page scraping**: brings together search and web-parsing capabilities from **Google, Exa, Tavily, Firecrawl, Jina**, and more (the capability catalog keeps growing), so your AI can always get first-hand public information.
- 🎨 **Unified access to mainstream image, video, and multimodal generation**: one entry point for multimodal models such as **GPT Image, Flux, Seedream, Kling, Seedance**, plus speech synthesis/transcription, document conversion, and OCR — no need to buy memberships everywhere.
- 🔌 **Native MCP / CLI / HTTP API support**: a single config line connects mainstream clients such as **Claude Code, Codex, Cursor, Claude.ai, Cherry Studio, OpenClaw**; @anyuse/cli and a standard API are also available for scripts.
- 💳 **Top up with Alipay / WeChat Pay, pay per call with no monthly fees piling up**: no more foreign-currency card barrier or stack of idle subscriptions — one balance pool, charged only for what you use; every call is quoted up front, with per-call budgets and API Key spending caps, so an Agent can't burn through your balance.
- 🎁 **New users get $1 in free trial credit after signing up and verifying their email** — get it working first, top up later: 👉 [Try Anyuse now](https://anyuse.app/?utm_source=clash-verge-rev)

---

## Features

- Built on high-performance Rust with the Tauri 2 framework
- Ships with the embedded [Clash.Meta (mihomo)](https://github.com/MetaCubeX/mihomo) core and supports switching to the `Alpha` channel
- Clean, polished UI with theme color controls, proxy group/tray icons, and `CSS Injection`
- Enhanced profile management (Merge and Script helpers) with configuration syntax hints
- System proxy controls, guard mode, and `TUN` (virtual network adapter) support
- Visual editors for nodes and rules
- WebDAV-based backup and sync for configurations

### Local automatic route selection

- The client creates a local `Feiliu Auto` group and lets Mihomo continuously test available nodes from the current network.
- Local operator detection only adjusts candidate ordering; if detection is unavailable, latency-based selection still works.
- The original subscription file is never rewritten, and no remote management service is required.

Tutorials, downloads, and usage instructions are available at the [Feiliu Client Guide](https://guide.tikka.cn).

### FAQ

See the [Feiliu Client Guide](https://guide.tikka.cn) for platform-specific guidance.

### Donation

[Support Clash Verge Rev development](https://github.com/sponsors/clash-verge-rev)

## Development

See [CONTRIBUTING.md](../CONTRIBUTING.md) for detailed contribution guidelines.

After installing all **Tauri** prerequisites, run the development shell with:

```shell
pnpm i
pnpm run prebuild
pnpm dev
```

## Contributions

Issues and pull requests are welcome!

## Acknowledgement

Clash Verge Rev builds on or draws inspiration from these projects:

- [zzzgydi/clash-verge](https://github.com/zzzgydi/clash-verge): A Tauri-based Clash GUI for Windows, macOS, and Linux.
- [tauri-apps/tauri](https://github.com/tauri-apps/tauri): Build smaller, faster, more secure desktop apps with a web frontend.
- [Dreamacro/clash](https://github.com/Dreamacro/clash): A rule-based tunnel written in Go.
- [MetaCubeX/mihomo](https://github.com/MetaCubeX/mihomo): A rule-based tunnel written in Go.
- [Fndroid/clash_for_windows_pkg](https://github.com/Fndroid/clash_for_windows_pkg): A Clash GUI for Windows and macOS.
- [vitejs/vite](https://github.com/vitejs/vite): Next-generation frontend tooling with blazing-fast DX.

## Privacy

Clash Verge Rev does not collect any user data; configuration and logs stay on
your own device. See the [Privacy Policy](../PRIVACY.md) for details.

## License

GPL-3.0 License. See the [license file](../LICENSE) for details.
