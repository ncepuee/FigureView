# 安装和更新

[手册](README.md) · [第一次使用](Quick-Start.md)

Windows、macOS 和 Linux 使用 Obsidian 桌面版 1.8.7 或更高版本。

1. 从 [1.0.2 发布页](https://github.com/ncepuee/FigureView/releases/tag/1.0.2) 的 Assets 下载 `main.js`、`manifest.json` 和 `styles.css`。自动生成的 Source code 用于开发。
2. 将三个文件放入笔记库的 `.obsidian/plugins/fig-view/`。自定义配置目录的用户请将 `.obsidian` 换成实际目录。更新前停用插件，保留 `data.json`。
3. 可用 `Get-FileHash -Algorithm SHA256 main.js,manifest.json,styles.css` 对照发布说明中的校验值。
4. 重载 Obsidian，在「设置 → 第三方插件」中启用 Figure View。

登录 GitHub 后，也可以从发布说明链接的 Actions 构建中下载 `fig-view-1.0.2.zip`，解压后将 `fig-view` 放入配置目录下的 `plugins`。安装 ZIP 保留 90 天。

## 从旧版本升级

1.0.2 用[独立工具](Office-Exporter.md)导出文件。1.1.0 候选版可以在 Windows 连接[内存助手](Memory-Preview.md)。两者均由用户另行启动，均不随插件分发。切换到内存方式时先停止旧脚本，旧图默认仍可读取，不会自动迁移或删除。
