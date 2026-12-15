# 安装和更新

[手册](README.md) · [第一次使用](Quick-Start.md) · [1.1.0 发布说明](https://github.com/ncepuee/FigureView/releases/tag/1.1.0)

Windows、macOS 和 Linux 使用相同的安装文件。插件要求 Obsidian 桌面版 1.8.7 或更高版本。内置预览可离线使用。

## 社区安装

在「设置 → 第三方插件」中搜索 [Figure View](https://community.obsidian.md/plugins/fig-view)，核对插件 ID 为 `fig-view`，安装并启用。已安装的用户可在第三方插件设置中检查更新。

## 手动安装

1. 从 [1.1.0 发布页](https://github.com/ncepuee/FigureView/releases/tag/1.1.0) 的 Assets 分别下载 `main.js`、`manifest.json` 和 `styles.css`。对照发布说明核验 SHA-256。GitHub 自动生成的 Source code 用于开发及构建独立助手。
2. 将三个文件放入笔记库的 `.obsidian/plugins/fig-view/`。如已自定义配置目录，将 `.obsidian` 换成实际目录。更新前先停用插件，保留 `data.json`。
3. 重载 Obsidian，在「设置 → 第三方插件」中启用 Figure View，检查版本为 1.1.0。

也可以登录 GitHub，从发布说明链接的 Actions 构建中下载 `fig-view-1.1.0.zip`，解压后将 `fig-view` 放入配置目录下的 `plugins`。这份手动安装 ZIP 在 Actions 中保留 90 天。

## 从 1.0.2 升级

- **只用内置预览**　保留原有代码块，停止[旧版导出脚本](Office-Exporter.md)。如果也想跳过读取旧图，关闭「兼容已有 Office 页图」。
- **改用 Windows 原生内存预览**　先在旧脚本窗口按 Ctrl+C，按[内存助手指南](Memory-Preview.md)单独构建、手动启动并用会话码连接助手。社区安装文件和手动 ZIP 均不含助手。
- **继续读取已有页图**　保持「兼容已有 Office 页图」开启，未连接助手时可读取与当前文档匹配的旧图。升级不会删除 `FigureView Previews/`。旧图可能随库同步，清理前请先确认备份和其他设备的使用情况。
