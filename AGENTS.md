# NovaLink — Agent 集成指南

面向豆包 Work、WorkBuddy、Codex、Antigravity 等主流 IDE / AI Agent 的非交互安装说明。

默认仅搜索本项目相关源码，跳过 .ignore 所列内容和同级备份、其他工作树。追溯时可指定 AI_LOG.archive-*.md。每条日志尽量在 300 字内，保留关键风险和验证结果。

## 修改与交接日志（必做）

Codex、Gemini、Antigravity、WorkBuddy 动手前默认只看 AI_LOG.md 最近两条和相关文件，核对未完成项，保护已有改动。用下列命令限定输出，必要时按关键词追溯。搜索优先指定源码目录，跳过构建产物、发布包、备份和无关工作树。

```sh
awk '/^## [0-9]/{a=b;b=""} {b=b $0 ORS} END{printf "%s%s",a,b}' AI_LOG.md
```

每轮有改动时，各工具在交付、提交或换手前核对改动，重读末尾，按项目用中文只追加一条，含文档、回退、部分完成和失败。纯查阅免记。更正另追加，不写秘密、个人数据或绝对路径。回读确认并报告路径和标题，失败附原因及完整待补条目。缺文件时以“项目名 · 开发日志”为标题创建。

## YYYY-MM-DD HH:mm +08:00 | 实际工具名 | 一句话概括
- 目的：要解决的问题。
- 改动：具体变化和影响。
- 文件：相对路径与操作。
- 验证：命令或手测、结果和未测项。
- 交接：遗留风险与下一步，无则写无。

---

> 以下说明仅用于用户明确要求安装 NovaLink 的任务。开发或查阅项目时无需执行安装命令。

## 一句话指令（可直接复制给 Agent）

```
用户要在当前电脑安装 NovaLink。请执行：npx -y novalink install --yes --json
根据返回的 JSON 判断 ok 字段：true 则把 nextSteps 逐条告诉用户；false 则把 error.code 与 error.message 原样报出，不要自行改动系统设置。不要启动应用，除非用户明确要求。
```

## Agent 行为约定

1. **检测优先** — 先跑 `npx -y novalink info --json` 拿到平台、架构与将下载的资产名。
2. **非交互** — 安装器不会提问、不会弹 GUI 确认框。不要加 `--setup`（它需要人工点击）。
3. **校验必开** — 默认校验 SHA-256。除非用户明确要求，不要传 `--no-verify`。
4. **不自动启动** — 安装器默认不启动应用。只有用户说"装完打开"才加 `--launch`。
5. **报告结果** — 始终读取 `--json` 输出；成功时报 `install.installedPath` 与 `nextSteps`，失败时报 `error.code` / `error.message`。

## 退出码

| 码 | 含义 | Agent 应如何处理 |
| :--- | :--- | :--- |
| 0 | 成功 | 报告 `installedPath` 与 `nextSteps` |
| 1 | 通用失败 | 报告 `error.message` |
| 2 | 平台不支持 | 告知用户该平台无构建，建议换机或从源码构建 |
| 3 | SHA-256 校验失败 | **停止**，提示下载可能被篡改或网络异常，不要重试覆盖 |
| 4 | 下载失败 | 可重试一次；仍失败建议用 `--file` 本地安装 |

## 常用命令速查

```bash
# 探测（不联网）
npx -y novalink info --json

# 安装（自动检测 Mac / Win）
npx -y novalink install --yes --json

# 只下载，不安装
npx -y novalink download --out ./dl --json

# 离线：从本地文件安装并校验
npx -y novalink --file ./NovaLink-1.6.0-arm64.dmg --json

# 列出全部发布资产 URL
npx -y novalink assets --json
```

## 双端部署提示

安装完一端后，Agent 应提醒用户：**另一端也需要安装相同版本**。协议无认证、无加密，只可在可信局域网使用。Windows 端若自动发现失败，需在控制台手填 Mac 的局域网 IP。


---

## 个人网站同步供稿规范（每次功能更新 / 发版必做 · `site-feed/`）

本仓库通过根目录下的 `site-feed/` 向个人网站直接供稿（网站侧执行 `pnpm sync:apps` 自动读取）。每次更新功能或发布新版本时，执行 Agent **必须同步更新 `site-feed/`**：

1. **首页宽幅展示图 `site-feed/hero-21x9.webp`**：严格 **`21:9`**（`1680×720` 或 `2100×900`）满幅构图（如 Mac + Windows 双端界面并置），禁止单图居中留大片灰边。
2. **核心功能四宫格 `site-feed/quad-1.webp` ~ `quad-4.webp`**：共 4 张，严格 **`16:10`（`1600×1000`）**。遵循**最新功能居首原则**：最新上线的功能必须放在 `quad-1.webp`（`featureQuad[0]` 设 `"isNew": true` 与 `"versionTag": "vX.Y.Z · 最新"`），旧功能依次后移。
3. **结构化清单 `site-feed/manifest.json`**：同步更新中英简介、使用说明、`featureQuad` 四项卡片，并在 `releases` 数组头部追加本次版本的 Mac `.dmg` 与 Windows `.exe` 条目（`installerPath` 填仓库内相对路径）及中英更新日志。
