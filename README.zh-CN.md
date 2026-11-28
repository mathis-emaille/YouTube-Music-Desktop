<p align="center">
  <img src="docs/assets/header.zh-CN.svg" alt="YouTube Music Desktop：Windows 原生 YouTube Music 桌面客户端，带置顶迷你播放器" width="100%">
</p>

<h1 align="center">YouTube Music Desktop</h1>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.pt-BR.md">Português</a> ·
  <b>简体中文</b>
</p>

<p align="center">
  <b>轻量、原生的 Windows 版 YouTube Music 桌面客户端。</b><br>
  在独立窗口中使用 YouTube Music，支持置顶迷你播放器（画中画）、
  媒体键、系统托盘图标和自动更新。<br>
  基于 Rust 和 Tauri 构建：不依赖 Electron，安装包小巧，内存占用低。
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest">下载</a> ·
  <a href="#功能">功能</a> ·
  <a href="#截图">截图</a> ·
  <a href="#从源码构建">构建</a> ·
  <a href="#常见问题">常见问题</a> ·
  <a href="#支持">支持</a>
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest"><img src="https://img.shields.io/github/v/release/mathis-emaille/YouTube-Music-Desktop?label=release" alt="最新版本"></a>
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases"><img src="https://img.shields.io/github/downloads/mathis-emaille/YouTube-Music-Desktop/total" alt="下载量"></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-0078D6?logo=windows&logoColor=white" alt="Windows 10 和 11">
  <img src="https://img.shields.io/badge/built%20with-Tauri%202%20%2B%20Rust-24C8DB?logo=tauri&logoColor=white" alt="基于 Tauri 2 和 Rust 构建">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/mathis-emaille/YouTube-Music-Desktop" alt="许可证"></a>
  <a href="https://paypal.me/MathisEma"><img src="https://img.shields.io/badge/PayPal-支持项目-00457C?logo=paypal&logoColor=white" alt="通过 PayPal 支持"></a>
</p>

---

## 功能

- **置顶迷你播放器**：可自由调整大小的悬浮画中画窗口。可适应任意
  尺寸：带封面的完整卡片、紧凑条，或仅保留进度条和播放控制。
- **迷你播放器即可完成一切**：首页合辑、播放队列、播放列表、搜索、歌词、
  点赞、电台、播放速度和睡眠定时器，无需打开主窗口。
- **原生窗口**：与 YouTube Music 融为一体的自定义标题栏、纤细滚动条，记住
  窗口大小和位置。
- **真正的 Windows 应用**：在音量合成器、媒体浮窗、任务栏
  和 Alt+Tab 中显示为“YouTube Music”。支持媒体键。
- **系统托盘**：通过托盘图标播放、暂停、下一首、上一首和打开迷你播放器。可选择在关闭窗口后
  继续播放音乐。
- **开机自启**（可选），直接在后台运行。
- **自动更新**：签名发布版本，几秒钟即可完成安装。
- **轻量**：Tauri 使用 Windows 自带的 WebView2，因此安装包仅
  约 2 MB。

## 截图

<p align="center">
  <img src="docs/assets/screens/zh-CN/main-window.webp" alt="YouTube Music Desktop 主窗口及自定义标题栏" width="100%">
  <br><em>主窗口：带原生标题栏的 YouTube Music（设置、迷你播放器、窗口控制）。</em>
</p>

<p align="center">
  <img src="docs/assets/screens/zh-CN/mini-player.webp" alt="YouTube Music 迷你播放器：大卡片、紧凑播放器和细条" width="100%">
  <br><em>置顶迷你播放器会随尺寸自动调整，从大卡片到细条。</em>
</p>

<p align="center">
  <img src="docs/assets/screens/zh-CN/mini-player-panels.webp" alt="迷你播放器首页（合辑）与歌词面板" width="100%">
  <br><em>首页和歌词，直接在迷你播放器中查看。</em>
</p>

<p align="center">
  <img src="docs/assets/screens/zh-CN/settings.webp" alt="YouTube Music Desktop 设置窗口" width="100%">
  <br><em>设置：语言、开机启动、系统托盘、迷你播放器、缩放和更新。</em>
</p>

<sub>截图使用虚构的歌曲、艺人和封面。应用会跟随你的 YouTube Music 账号语言。</sub>

## 安装

从
[最新版本](https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest) 下载 `YouTube Music_x.y.z_x64-setup.exe` 并运行。
无需管理员权限。之后应用会自动更新。

系统要求：Windows 10 或 11（需要 WebView2，Windows 11 已内置，缺失时会自动
安装）。

## 键盘快捷键

| 快捷键 | 操作 |
|---|---|
| `Ctrl+Alt+P` | 打开或关闭迷你播放器 |
| `Ctrl+,` | 设置（主窗口） |
| `Space` | 播放 / 暂停 |
| `←` `→` | 后退 / 快进（按住 `Ctrl` 切换上一首 / 下一首） |
| `↑` `↓` | 音量 |
| `L` · `M` · `S` · `R` | 点赞 · 静音 · 随机播放 · 循环 |
| `T` | 窗口置顶 |
| `H` · `Q` · `P` · `F` · `Y` | 首页 · 播放队列 · 播放列表 · 搜索 · 歌词 |

除前两个外，其余快捷键均在迷你播放器中可用。

## 从源码构建

```
src-tauri/   Rust app (Tauri 2): windows, tray, settings, updater
  inject/    Script injected into YouTube Music (title bar, player bridge, settings)
ui/          Mini player (HTML, CSS, JavaScript, no framework)
scripts/     Release script
```

环境要求（Windows）：[Rust](https://rustup.rs)（MSVC 工具链）和 Tauri CLI
（`cargo install tauri-cli --version "^2"`）。

```powershell
cd src-tauri
cargo tauri dev      # development
cargo tauri build    # NSIS installer in target/release/bundle/nsis
```

### 发布新版本

```powershell
pwsh scripts/release.ps1 4.0.1
```

该脚本会更新版本号、提交、创建 `v4.0.1` 标签并推送。随后 GitHub 工作流会
在 `release` 环境中经人工批准后，构建、签名并发布版本，同时生成 `latest.json`（供自动更新使用）。该环境需要以下密钥：
`TAURI_SIGNING_PRIVATE_KEY` 和 `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`。

## 常见问题

### 这是 YouTube Music 官方应用吗？

不是。这是一个独立的开源项目，在原生窗口中显示 YouTube Music 官方网站
（music.youtube.com）。本项目与 Google 或 YouTube 无关。

### 需要订阅 YouTube Music Premium 吗？

不需要。和网页版一样，使用你的 Google 账号登录即可。Premium 功能（无广告、手机端后台
播放、下载）取决于你自己的订阅。

### 会收集我的数据吗？

不会。应用不包含任何统计或遥测。你的会话保存在本地电脑上，位于应用的
WebView2 配置文件中。应用自身唯一的网络请求是在 GitHub 上检查更新。

### 为什么不直接用浏览器或 PWA？

本应用提供了网页版做不到的功能：置顶迷你播放器、托盘图标、开机自启，
以及被 Windows 正确识别为“YouTube Music”。

### 支持 macOS 或 Linux 吗？

代码是跨平台的（Tauri），但目前仅构建和测试了 Windows 版本。

## 参与贡献

欢迎提交 Issue 和 Pull Request。

## 支持

YouTube Music Desktop 免费且开源。如果你喜欢它，可以通过 [PayPal](https://paypal.me/MathisEma) 支持它的开发。谢谢！

## 许可证

基于 [GNU GPL-3.0](LICENSE) 许可证发布。

YouTube 和 YouTube Music 是 Google LLC 的商标。本项目与 Google 无关，
也未获得 Google 的认可或赞助。
