# 侧栏图标网格 · dsh-sidebar-compact

<div align="center">
  <b>中文</b> · <a href="README.en.md">English</a>
</div>

> **把 DeepSeek Harness 左侧栏的面板入口收成紧凑的图标网格。**
> 悬停显示名称，设置页可视化调整列数与尺寸，并在一处固定或收起入口。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub release](https://img.shields.io/github/v/release/AFAP/dsh-sidebar-compact?display_name=tag)](https://github.com/AFAP/dsh-sidebar-compact/releases)
[![DSH](https://img.shields.io/badge/DSH-%5E0.3.0--alpha.1-blue)](https://github.com/deepseek-ai/deepseek-harness)

## 1. 它解决了什么问题

DSH 的左侧栏默认一行一个面板入口。插件一多，导航区就被撑高，工作区列表被挤到下面。
本插件只改浏览器端的排版：

- 把面板入口排成图标网格，默认 4 列，名称移到悬停气泡里；
- 不改其它插件的图标，每个入口仍用它们自己的默认图标；
- 把列数、格子高度、图标大小做成可视化设置；
- 接管新版 DSH 在悬停时浮出的图钉按钮，避免小图标被它盖住，并把固定/收起集中到设置页。

## 2. 功能特性

- ✅ **紧凑网格**：默认 4 列、44px 格子、20px 图标，十来个面板 + 「更多」约 140px（3 行）。
- ✅ **悬停名称**：鼠标悬停或键盘聚焦时，在侧栏右侧浮出名称气泡。
- ✅ **可视化设置**：点侧栏的「侧栏网格」滑杆图标，调整列数（2–6）、格子高度（36–56px）、图标大小（14–24px）。
- ✅ **固定在侧栏**：设置页底部逐项开关入口；「插件」和本设置页始终显示，支持「全部显示」。
- ✅ **不再遮挡点击**：隐藏新版 DSH 行内图钉与行尾占位，图标严格居中。
- ✅ **本地持久化**：设置和固定状态存在 `localStorage`，刷新/重启 DSH 后保留。
- ✅ **只读无网络**：不写文件、不发请求、不读取会话内容；只操作当前页面的侧栏 DOM。
- ✅ **默认线性风格**：本插件自己的入口使用与宿主一致的线性滑杆图标。

## 3. 效果预览

| 侧栏图标网格 + 悬停名称 | 可视化设置与「固定在侧栏」 |
|:---:|:---:|
| ![侧栏图标网格](screenshot/preview.png) | ![可视化设置](screenshot/panel.png) |

## 4. 快速开始

### 从 GitHub 安装（推荐）

```powershell
# 如果还装着旧的本地链接版，先移除，避免侧栏出现两个「侧栏网格」
dsh plugin --profile web remove @local/sidebar-compact

dsh plugin --profile web add github:AFAP/dsh-sidebar-compact
```

然后**重启 `dsh web`** 生效。

> 安装后插件位于 `$DSH_HOME\profiles\web\node_modules\dsh-sidebar-compact`，
> 与源码仓库位置无关。
>
> 升级：`dsh plugin --profile web update dsh-sidebar-compact`
>
> 卸载：`dsh plugin --profile web remove dsh-sidebar-compact`

### 从源码目录安装（验证用）

```powershell
dsh plugin --profile web add "D:\path\to\dsh-sidebar-compact"
```

### 验证是否加载成功

1. 左侧栏出现图标网格，默认 4 列；
2. 网格里有一个滑杆图标的「侧栏网格」入口；
3. 点它 → 右侧出现「侧栏图标网格」设置页，底部有「固定在侧栏」列表。

## 5. 使用

- **调整排版**：点「侧栏网格」→ 右侧设置页 → 选列数 / 拖格子高度 / 拖图标大小，左侧即时变化。
- **收起入口**：在「固定在侧栏」里关掉不需要的面板；入口会从网格中收起，随时可以重新打开。
- **全部恢复**：点该区域右上角的「全部显示」，再点左下角「恢复默认」可回到默认排版。
- **收起侧栏**：侧栏变成 56px 竖条时，插件不套用网格，沿用宿主原来的竖排图标与 Tooltip。

## 6. 配置与存储

| 键 | 内容 | 说明 |
|---|---|---|
| `dsh-sidebar-compact:settings:v1` | `{ columns, cell, icon }` | 网格列数、格子高度、图标大小 |
| `dsh-sidebar-compact:hidden:v1` | `["面板名称", ...]` | 被收起的入口名称 |

- 只存在浏览器 `localStorage`，不写入 `$DSH_HOME`，不需要任何密钥。
- 不同浏览器/不同设备之间不共享。
- DSH 自身的内存固定状态重置时，本插件的固定/收起状态仍然保留。

## 7. 目录结构

```
dsh-sidebar-compact/
├── package.json          # bundle / client 声明、engines.dsh
├── cordis.patch.yml      # 插入 dsh-sidebar-compact 这一行
├── lib/
│   ├── index.js          # Host 半：空插件，给 Loader 一个包行
│   └── client.js         # Client 半：网格、气泡、设置页、固定状态
├── locale/
│   ├── zh.json           # Plugin Manager 标题与描述
│   └── en.json
├── icon.svg              # 插件列表图标
├── screenshot/           # README 效果图
├── README.md
├── README.en.md
├── LICENSE
└── .gitignore
```

## 8. 兼容性与排错

| 现象 | 排查方向 |
|---|---|
| 侧栏出现两个「侧栏网格」 | 旧本地链接版还在：执行 `dsh plugin --profile web remove @local/sidebar-compact` |
| 安装后界面没变 | 重启 `dsh web`；确认插件列表里 `dsh-sidebar-compact` 已启用 |
| 提示 `incompatible-version` | 当前 DSH 低于 `0.3.0-alpha.1`；升级 DSH，或使用旧版本插件 |
| 行图标偏移/背景不居中 | 本插件已隐藏新版 `panelTrailing` 占位；确认安装的是本仓库版本，不是旧本地版 |
| 点开设置页但没有「固定在侧栏」 | 浏览器缓存了旧客户端；刷新页面，或重启 `dsh web` |
| 想恢复宿主图钉 | 关闭本插件；宿主图钉与默认布局立即恢复 |

## 9. 安全与隐私

- 仅操作当前页面的侧栏 DOM 与 `localStorage`。
- **不读取**会话内容、工作区文件、日志或凭据；**不发起**网络请求。
- **不删除** DSH 的面板注册；收起的入口只是在本插件的网格里 `display:none`，随时可以恢复。
- 隐藏的是宿主行内图钉按钮，不会修改 DSH 安装目录或 profile 配置文件。
- 卸载后所有注入的样式、气泡、监听器和 `data-*` 标记都会撤掉。

## 10. FAQ

**Q：为什么不直接用 DSH 自带的图钉？**  
A：新版图钉是悬停时浮在面板行右上角的 28px 按钮。网格图标只有 20px 左右，它会盖住图标和点击区；本插件把它隐藏，并把同样的“固定/收起”做成设置页里的列表开关。

**Q：收起入口会删除插件吗？**  
A：不会。入口仍在 DSH 中注册，只是本插件不把它画在网格里；在「固定在侧栏」里打开即可恢复。

**Q：为什么不改其它插件的图标？**  
A：每个插件保留自己的默认图标，升级/卸载其它插件时不会互相影响。

**Q：设置会跟着 DSH 升级丢失吗？**  
A：不会。设置在 `localStorage`；但 DSH 自身的图钉状态是内存态，重启会重置，本插件的固定状态不受影响。

## 11. 开发

纯 JavaScript，无构建步骤：

- `lib/index.js` 是空的 Host 插件，只为让 Loader 挂上包行；
- `lib/client.js` 是 ModuleLoader 格式的浏览器 bundle，注册 `sidebar.panellist` 与 `main` 两个 slot；
- 本地验证：`dsh plugin --profile web add "<repo-dir>"`，重启或刷新后检查侧栏；
- 发布：`git tag v1.0.0 && git push origin v1.0.0`。

## 12. License

MIT © 2026 AFAP

---

> 本项目是个人维护的 DSH 第三方插件，与 DeepSeek 官方无隶属关系。
