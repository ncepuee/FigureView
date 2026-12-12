# 安装和更新

[返回手册](README.md) · [下一步](Quick-Start.md)

使用 Obsidian 桌面版 1.8.7 或更高版本。Windows、macOS 和 Linux 使用相同的三个文件。

1. 从 [1.0.1 发布页](https://github.com/ncepuee/FigureView/releases/tag/1.0.1) 的 Assets 分别下载 `main.js`、`manifest.json` 和 `styles.css`。GitHub 自动生成的 Source code 压缩包用于开发。
2. 将三个文件放入笔记库的 `.obsidian/plugins/fig-view/`。自定义了配置目录的库请将 `.obsidian` 换成实际目录。
3. 如需校验，在该文件夹中运行 PowerShell 命令 `Get-FileHash -Algorithm SHA256 main.js,manifest.json,styles.css`，逐一对照发布说明中的 SHA-256。
4. 重载 Obsidian，在「设置 → 第三方插件」里启用 Figure View。

## 使用安装包

登录 GitHub，打开发布说明中的构建链接，在 Artifacts 下载 `fig-view-1.0.1.zip`。解压后将包含许可证的 `fig-view` 文件夹放到配置目录的 `plugins` 下。该 ZIP 保留 90 天，之后仍可从发布页下载三个文件。

## 升级与原生预览

更新时先停用插件，替换上述三个文件，保留已有的 `data.json`，然后重新启用。停用或卸载后，笔记中的代码块仍会保留。

在 Windows 上使用原生预览需要安装相应的桌面版 Visio 或 PowerPoint。从 1.0.0 升级后，自动调用 Office 默认关闭。只在可信库中点击预览区的显示器图标，选择「为此库开启」，或在「设置 → Figure View」中打开「使用本机 Office 生成预览」。
