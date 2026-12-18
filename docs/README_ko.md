<h1 align="center">
  <img src="../src-tauri/icons/icon.png" alt="Clash" width="128" />
  <br>
  <a href="https://github.com/zzzgydi/clash-verge">Clash Verge</a>의 후속 프로젝트
  <br>
</h1>

<h3 align="center">
<a href="https://github.com/tauri-apps/tauri">Tauri</a>로 제작된 Clash Meta GUI.
</h3>

<p align="center">
  언어:
  <a href="./README_en.md">English</a> ·
  <a href="./README_es.md">Español</a> ·
  <a href="./README_fa.md">فارسی</a> ·
  <a href="./README_ja.md">日本語</a> ·
  <a href="./README_ko.md">한국어</a> ·
  <a href="./README_pt.md">Português</a> ·
  <a href="./README_ru.md">Русский</a> ·
  <a href="../README.md">简体中文</a>
</p>

## 미리보기

| 다크                                 | 라이트                                  |
| ------------------------------------ | --------------------------------------- |
| ![다크 미리보기](./preview_dark.png) | ![라이트 미리보기](./preview_light.png) |

## 설치

[릴리스 페이지](https://github.com/clash-verge-rev/clash-verge-rev/releases)에서 사용 중인 플랫폼에 맞는 설치 프로그램을 다운로드하세요.<br>
Windows (x64/x86), Linux (x64/arm64), macOS 11+ (Intel/Apple)을 지원합니다.

#### 릴리스 채널 선택

| 채널        | 설명                                                                                 | 링크                                                                                   |
| :---------- | :----------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
| Stable      | 안정 릴리스. 신뢰성이 높아 일상 사용에 적합합니다.                                   | [Release](https://github.com/clash-verge-rev/clash-verge-rev/releases)                 |
| Alpha (EOL) | 퍼블리시 파이프라인 검증에 사용되었던 구 테스트 채널입니다.                          | [Alpha](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/alpha)         |
| AutoBuild   | 롤링 빌드 채널. 테스트와 피드백 용도로 권장되며, 실험적인 변경이 포함될 수 있습니다. | [AutoBuild](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/autobuild) |

#### 설치 가이드 및 FAQ

설치 방법, 트러블슈팅, 자주 묻는 질문은 [Feiliu 클라이언트 가이드](https://guide.tikka.cn)를 참고하세요.

### 텔레그램 채널

튜토리얼, 다운로드 및 사용 안내는 [Feiliu 클라이언트 가이드](https://guide.uutec.net)에서 확인하세요.

### ⚡️ [Anyuse — AI 에이전트에 글로벌 검색, 소셜 미디어 추적, 멀티모달 API를 한 번에 연결](https://anyuse.app/?utm_source=clash-verge-rev)

> 해외 AI를 쓰려면 네트워크는 첫걸음일 뿐입니다 — 더 번거로운 것은 해외 도구마다 따로 가입하고, 리스크 심사를 통과하고, 외화 카드를 등록하고, 월 구독을 결제해야 한다는 점입니다. Anyuse 계정 하나로 이런 외부 기능을 한 번에 Agent에 연결하세요.

- 📡 **중국 및 해외 소셜 미디어 추적과 콘텐츠 읽기**: 계정을 키울 필요도, 크롤링 차단과 씨름할 필요도 없이 **X (Twitter), YouTube, TikTok, Instagram** 및 **샤오홍슈, 더우인, 위챗 공식 계정**의 계정 동향, 게시물, 댓글, 인기 트렌드를 바로 추적합니다.
- 🌐 **실시간 웹 검색 및 웹 페이지 수집**: **Google, Exa, Tavily, Firecrawl, Jina** 등의 검색 및 웹 파싱 기능을 한데 모아(기능 카탈로그는 계속 업데이트됩니다) AI가 언제든 공개된 1차 정보를 얻을 수 있습니다.
- 🎨 **주요 이미지 생성 / 영상 생성 / 멀티모달 통합 호출**: 하나의 진입점에서 **GPT Image, Flux, Seedream, Kling, Seedance** 등 멀티모달 모델과 음성 합성/전사, 문서 변환, OCR까지 호출 — 여기저기 멤버십에 가입할 필요가 없습니다.
- 🔌 **MCP / CLI / HTTP API 네이티브 지원**: 설정 한 줄로 **Claude Code, Codex, Cursor, Claude.ai, Cherry Studio, OpenClaw** 등 주요 클라이언트에 바로 연결되며, @anyuse/cli와 표준 API를 통한 스크립트 연동도 지원합니다.
- 💳 **알리페이 / 위챗 충전 지원, 월정액을 쌓아 두지 않는 건별 과금**: 외화 카드 장벽과 쓰지 않는 구독 더미는 이제 그만 — 하나의 잔액 풀에서 쓴 만큼만 차감됩니다. 호출 전에 먼저 견적을 보여 주고, 건당 예산과 API Key 사용 한도를 지원하므로 Agent가 잔액을 다 써 버릴 걱정이 없습니다.
- 🎁 **신규 사용자는 가입 후 이메일을 인증하면 $1 무료 체험 크레딧 제공** — 먼저 돌려 보고 충전하세요: 👉 [지금 Anyuse 체험하기](https://anyuse.app/?utm_source=clash-verge-rev)

---

## 기능

- 고성능 Rust와 Tauri 2 프레임워크 기반 데스크톱 앱
- 내장 [Clash.Meta (mihomo)](https://github.com/MetaCubeX/mihomo) 코어, `Alpha` 채널 전환 지원
- 테마 색상, 프록시 그룹/트레이 아이콘, `CSS Injection` 등 세련된 UI 커스터마이징
- 프로필 관리(병합 및 스크립트 보조), 구성 문법 힌트 제공
- 시스템 프록시 제어, 가드 모드, `TUN`(가상 네트워크 어댑터) 지원
- 노드/규칙 시각 편집기
- WebDAV 기반 설정 백업 및 동기화

### FAQ

플랫폼별 가이드는 [Feiliu 클라이언트 가이드](https://guide.tikka.cn)에서 확인하세요.

### 후원

[Clash Verge Rev 개발 후원](https://github.com/sponsors/clash-verge-rev)

## 개발

자세한 기여 가이드는 [CONTRIBUTING.md](../CONTRIBUTING.md)를 참고하세요.

**Tauri** 필수 구성 요소를 설치한 뒤 아래 명령으로 개발 서버를 실행합니다:

```shell
pnpm i
pnpm run prebuild
pnpm dev
```

## 기여

Issue와 Pull Request를 환영합니다!

## 감사의 말

Clash Verge Rev는 다음 프로젝트에 기반하거나 영향을 받았습니다:

- [zzzgydi/clash-verge](https://github.com/zzzgydi/clash-verge): Windows / macOS / Linux용 Tauri 기반 Clash GUI
- [tauri-apps/tauri](https://github.com/tauri-apps/tauri): 웹 프론트엔드로 더 작고 빠르고 안전한 데스크톱 앱을 빌드
- [Dreamacro/clash](https://github.com/Dreamacro/clash): Go로 작성된 규칙 기반 터널
- [MetaCubeX/mihomo](https://github.com/MetaCubeX/mihomo): Go로 작성된 규칙 기반 터널
- [Fndroid/clash_for_windows_pkg](https://github.com/Fndroid/clash_for_windows_pkg): Windows / macOS용 Clash GUI
- [vitejs/vite](https://github.com/vitejs/vite): 차세대 프론트엔드 툴링, 매우 빠른 DX

## 라이선스

GPL-3.0 라이선스. 자세한 내용은 [LICENSE](../LICENSE)를 참고하세요.
