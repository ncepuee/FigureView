# 更新日志 · Changelog

## [Unreleased]

## [1.0.0] · 2026-12-12

首个独立发布的 FigureView 版本。插件 ID 为 `fig-view`，适用于 Obsidian 桌面版 1.8.7 及以上。

### Added

- 在笔记和独立标签页中查看 Visio、PowerPoint 和 draw.io，支持指定页、缩放、平移和固定视图。
- Windows 可使用本机 Visio 和 PowerPoint 导出预览，点击铅笔编辑库内原件，保存后自动刷新。没有 Office 时提供内置预览。
- 新增 FigureView 标志、中英文使用说明、项目知识库及含校验和的安装包。

### Changed

- 新笔记使用 `fig-view` 代码块。旧笔记可在设置中开启 `rich-view` 兼容选项，开启后重载插件。请停用会争用文件类型的旧插件。
- 升级开发工具链并校验安装包所含文件，保留上游 MIT 声明与第三方许可。

[Unreleased]: https://github.com/ncepuee/FigureView/compare/v1.0.0...main
[1.0.0]: https://github.com/ncepuee/FigureView/releases/tag/v1.0.0
