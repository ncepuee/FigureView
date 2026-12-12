# FigureView 发布清单

- [ ] 确认 `main` 已同步，检查已有标签和 Release。首次发布交付可安装的插件，文档更新无需单独发版。
- [ ] 在发布分支以 `manifest.json` 为版本源，核对 `package.json`、锁文件、`versions.json`、双语 README、徽章、Wiki 和 CHANGELOG。仅写有依据的来源信息。
- [ ] 按 [贡献指南](CONTRIBUTING.md) 完成干净安装、审计、静态检查、测试、构建和 ZIP 校验。在独立库核验预览与编辑，说明实测平台和限制。
- [ ] 扫描源码、历史和待上传资产中的凭据、个人路径和无关文件，核对依赖许可。审阅发布 PR，等待两项 CI 通过后 squash 合并。
- [ ] 同步本地 `main`，核对远程 SHA 和主分支 CI。创建附注标签 `vX.Y.Z` 并推送该标签，等待标签 CI 全绿。
- [ ] 下载标签工作流生成的 `FigureView-vX.Y.Z`，复核 SHA256SUMS、插件 ZIP、单文件和许可。先用草稿检查标题、安装说明和资产，再发布 GitHub Release。
- [ ] 重新下载资产，复验哈希和 ZIP 目录。检查标签、README、徽章、Wiki 双向链接及匿名下载。
- [ ] 已发布资产与标签保持不可变。若出现回归，停用受影响版本，备份设置，恢复已验证的旧安装包。修复走新版本发布流程。

此清单用于 GitHub 手动安装包。若计划提交 Obsidian 社区目录，应先按 [官方示例](https://github.com/obsidianmd/obsidian-sample-plugin#releasing-new-releases) 调整标签规则与 CI。
