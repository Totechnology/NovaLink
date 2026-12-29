# NovaLink

> 用 Windows 看 Mac 主屏，用 Mac 听 Windows 声音。两台电脑还能共用键鼠、同步剪贴板、直接互传桌面文件。

[![License: MIT](https://img.shields.io/badge/License-MIT-1e7a55.svg)](LICENSE)
[![macOS 14+ arm64](https://img.shields.io/badge/macOS-14%2B%20arm64-1565a8.svg)](https://github.com/Totechnology/NovaLink/releases)
[![Windows x64](https://img.shields.io/badge/Windows-x64-1565a8.svg)](https://github.com/Totechnology/NovaLink/releases)
[![Release](https://img.shields.io/badge/release-v1.9.6-8a5f14.svg)](https://github.com/Totechnology/NovaLink/releases/tag/v1.9.6)

NovaLink（原 DeskBridge）让 MacBook 与 Windows 在同一个可信局域网里协同工作：开盖即可将当前主屏镜像到 Windows 窗口，也可以用 Mac 的扬声器或耳机播放 Windows 系统声音。连接 HDMI 和 DP 后，还可通过 DDC/CI 切换共用显示器的输入源。

**1.9.6 · MIT 协议 · 开源免费**

## 不接 HDMI 怎么用

1. 在两台电脑上彻底退出旧版本，使用下方的 1.9.6 客户端。两端接入同一可信局域网，自动发现失败时在 Windows 总览填写 Mac IP。
2. 在 Mac 打开「网络屏幕与声音」，开启「共享 Mac 主屏给 Windows」。首次使用需要允许屏幕录制，按系统提示退出并重启应用后重新开启。
3. 在 Windows 同名页面点「打开网络屏幕」。双击画面或按 F11 切换全屏，Esc 返回或关闭。Mac 保持开盖、唤醒，画面同主屏，最长边 1440 像素，最高 30 帧/秒。
4. 如需操控 Mac，请在 Mac 允许辅助功能并开启跨屏键鼠。在 Windows 模式下点击投屏窗口后按 F8，按 Ctrl+Alt+Esc 收回。网络镜像不增加扩展桌面。
5. 声音可单独使用。在 Mac 开启「在 Mac 播放 Windows 声音」，在 Windows 点击「发送系统声音」。声音来自 Windows 默认播放设备，保留本机播放。Mac 滑块只控制接收音量。
6. Windows 托盘和 Mac 菜单栏都可以停止共享。控制连接中断时授权失效，重连后需要重新开启。仅在可信私有网络使用。

## 如何判断 2 ms 目标

两端每 0.5 秒各自测一次键鼠通道往返时间，按最近 120 个样本显示当前值、P95 和不超过 2 ms 的次数。判断是否每次达标时，请比较达标次数和总次数。P95 只反映 95% 的样本。该读数不包含鼠标传感器、输入注入、画面显示、音频采集或播放缓冲时间。

优先使用有线局域网。先记录空闲 60 秒的两端数值，再开启投屏、声音和文件传输分别测量。网络拥塞或设备负载可能使往返超过 2 ms。

## 功能

- **显示切换** — DDC/CI 控制外接屏输入源（DP / HDMI），自动读回确认，避免"写了没生效"的黑屏。
- **跨屏键鼠** — 开盖后，在任一端拖动显示器图示，即可交换左右位置。鼠标从相邻边缘穿越，合盖时暂停跨屏。
- **剪贴板同步** — 双向同步文本。
- **桌面快传** — 把文件拖到 Mac 或 Windows 控制台的任意位置，也可拖到 Mac 菜单栏面板，直达对方桌面，同名文件不覆盖。
- **开合盖感知** — 合盖/开盖自动调整布局与镜像策略；Windows 关机、重启、休眠时 Mac 自动回切接管外屏。
- **局域网自发现** — UDP 广播自动找到对端，也可在 Windows 控制台手填 Mac IP。
- **常驻托盘** — Windows 关闭窗口后退到托盘，右键彻底退出；可配置开机自启。

## 鼠标与屏幕排列

两个客户端每两秒检查本机的鼠标设备。蓝牙、有线和 2.4G 依据系统与 USB 设备描述区分。接收器被识别时仍需确认鼠标电源。通用 USB 设备不一定能区分有线和无线，界面会显示类型未确认。对端离线时不推测其鼠标状态。

两端在线时任一端都能调整位置，Mac 保存最终排列。Windows 离线拖动会记录待同步的排列，重连后提交。如果两端离线时都改动过，以 Windows 尚未提交的排列为准。

## 键盘映射

请先在 Mac 菜单栏和 Windows 托盘退出旧版，两端均安装 1.9.6。Mac 需要辅助功能权限。
在任一端打开"键鼠与跨屏边缘"里的"键盘映射"。Mac 用下拉菜单，Windows 点击每一行的目标键。选中已占用的目标会交换两行，点击"恢复默认"可重置。
默认 Ctrl ↔ Control，Win ↔ Option，Alt ↔ Command，Shift ↔ Shift。左右键共用映射，位置保留。仅在跨屏控制时生效。已按住的组合键松开后再应用新设置。Windows 离线修改在连接后提交。
例如，用 Windows 键盘操作 Mac 时，Alt+C 复制，Alt+V 粘贴，Alt+Tab 切换应用。想用 Ctrl+C 复制，可把 Ctrl 对应的目标选成 Command。Windows 的 Ctrl+Alt+Esc 固定按物理键收回控制。

## 安装

两端需同时升级到同一版本，升级前先在菜单栏 / 托盘彻底退出旧版。1.6.3 起 Mac → Windows 的文件连接方向改为 Windows 自动连回 Mac 获取文件，不依赖 Windows 入站文件端口；若仅升级一端，仍会沿用旧路径。

### 一键安装（面向 IDE / AI Agent）

```bash
npx -y novalink install --yes --json
```

自动检测 macOS / Windows 并下载对应 1.9.6 安装包，默认校验 SHA-256，不自动启动应用。详细约定见 [`AGENTS.md`](AGENTS.md)。

### 手动下载（v1.9.6）

| 平台 | 文件 | SHA-256 |
| :--- | :--- | :--- |
| macOS 14+ Apple Silicon | `NovaLink-1.9.6-arm64.dmg` | `52c63beed80ac767ae8ae2b17b215d1638811ec03807bdc8a29cd74f323139a4` |
| Windows x64 | `NovaLinkWin-1.9.6.exe` | `e30b7a3319939fd57d5ba5e6a002dd96e20be03c3fed4f89ad11abef01eda566` |

macOS DMG 为本地临时签名，未经 Apple 公证；Windows 单文件绿色版未做商业代码签名，首次运行可能出现 SmartScreen 提示。请先核对来源与 Release 中的 `SHA256SUMS`。

## 共用实体外接屏时的设置

1. **两端都升级到 1.9.6** — 先在两台电脑上从菜单栏 / 托盘彻底退出旧版本，再安装新版本。
2. **接好显示器** — 共用屏设为 Windows 主显示器，显示器菜单开启 DDC/CI。**Windows 接 DP，Mac 接 HDMI**。
3. **确认输入值** — 在 Mac 控制台「显示器 & DDC/CI」检查输入值。DP 1 通常是 15，HDMI 1 为 17，HDMI 2 为 18。手动设置优先于 EDID 推断。
4. **连同一网络** — 两端接同一个可信局域网。自动发现失败时，在 Windows 控制台手填 Mac IP。
5. **授权辅助功能** — macOS 首次打开后到「系统设置 → 隐私与安全性 → 辅助功能」勾选 NovaLink。必要时移除旧条目、重新添加并重启应用。
6. **切换** — 任一控制台选择目标模式；Mac 上 `⌘⇧S` 切换、`⌘⇧M` 请求回到 Mac；Windows 上 `Ctrl+Alt+Esc` 请求收回本机控制。

## 典型场景

- 开盖：按住任一显示器拖过中线，看到"松开交换位置"时松手即可互换左右顺序。Mac 模式下会调整原生扩展桌面，Win 模式下会改变键鼠跨屏边缘。
- 合盖：暂停跨屏，当前模式使用外接显示器。重新开盖后恢复两块屏幕的左右顺序。
- Windows 关机 / 重启 / 休眠：Mac 收到 `SHUTDOWN` 帧后自动把外屏切回 HDMI 并接管。
- 传文件：把本地普通文件拖入任一控制台，松开后依次发送到对方桌面，无需点击确认。写入完成后自动显示成功，若系统首次请求桌面访问权限，请允许访问。

## 网络端口

| 用途 | 端口 | 连接方式 |
| --- | --- | --- |
| 自动发现 | UDP 47892 | Windows 广播，Mac 应答 |
| 键鼠、剪贴板和心跳 | TCP 47890 | Windows 连接 Mac |
| 双向文件 | TCP 47891 | Windows 连接 Mac |
| 主屏镜像和系统声音 | TCP 47893 | Mac 开启后监听，Windows 分别建立两条连接 |

帧格式、消息类型、文件传输流程见 [`PROTOCOL.md`](PROTOCOL.md)。

## 隐私与安全

协议**没有认证、没有加密**。只在可信的私有局域网内使用，不要把 47890–47893 端口映射到公网或暴露到公共 Wi-Fi。安装包为本地临时签名 / 无商业代码签名，详见上方说明。

## 从源码构建

需要 Swift 6、Go 1.23、Python 3。历史 `win/` 下的 C# 与 Inno Setup 文件为旧实现，当前发布代码在 `mac/Sources/NovaLink` 与 `win-go`。

```bash
bash mac/build-app.sh          # 生成 mac/dist/NovaLink-1.9.6-arm64.dmg
bash win-go/build.sh           # 生成 Windows x64 单文件程序
bash tests/check.sh            # Go 竞态检测 + Windows 静态检查 + Swift 无界面测试
bash tests/loopback.sh         # 本机 Swift 与 Go 控制通道往返
bash tests/loopback.sh --media # 同时发送合成画面和声音，避免采集用户数据
python3 tests/verify_release.py # 校验发布包版本、签名、内嵌内容与哈希
```

`tests/e2e_test.py` 为可选联网测试，仅应在隔离环境运行。

## 在 IDE / AI Agent 中使用

NovaLink 的安装命令被设计成**非交互、可机器解析**，可直接交给豆包 Work、WorkBuddy、Codex、Antigravity 等主流 IDE / Agent 执行：

```bash
npx -y novalink install --yes --json
```

仓库根目录的 [`AGENTS.md`](AGENTS.md) 提供了一段可直接复制给 Agent 的指令，说明如何让它在检测到 Mac / Windows 时自动完成安装、校验与后续提示。

## 目录

| 路径 | 内容 |
| :--- | :--- |
| `mac/` | macOS Swift 应用源码、打包脚本、DMG |
| `win-go/` | Windows Go 客户端源码、构建脚本 |
| `npm/` | `novalink` npm 一键安装器源码（零依赖） |
| `docs/` | 截图、Agent 集成说明、发布检查清单 |
| `site-feed/` | 个人网站供稿图文与版本清单 |
| `release/` | 历史校验发布产物与 SHA256SUMS |
| `tests/` | 静态检查、竞态检测、发布校验、可选 E2E |
| `assets/` | 应用图标与生成脚本 |

## 许可证

[MIT](LICENSE) © 2026 Gong Chenyu
