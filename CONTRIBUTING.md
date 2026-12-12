# 参与开发

开始前查看 [已有问题](https://github.com/ncepuee/FigureView/issues) 和 [架构](ARCHITECTURE.md)。涉及隐私或漏洞时使用 [安全反馈](SECURITY.md) 中的私密渠道。

## 本地验证

使用 Node.js 24 和 npm。先同步 `main`，从最新提交新建短分支。外部贡献者请在个人 fork 中推送分支。

```sh
git fetch origin --prune
git switch main
git pull --ff-only origin main
git switch -c fix/short-description
npm ci
npm run lockfile:check
npm audit
npm run lint
npm test
npm run package
npm run verify
```

- `npm run dev` 监听源码变化。将 `dist/fig-view/` 复制到独立测试库验证。原生导出和编辑需要 Windows 及对应的 Office 程序。
- 依赖变化需提交 `package-lock.json`。使用镜像源时先执行 `npm run lockfile:normalize`。不要提交依赖目录、生成包、测试库、个人设置或未脱敏的 Office 文档。
- 提交信息使用 `fix:`、`feat:`、`docs:` 或 `chore:` 等前缀。说明关联需求、复现方式、回归测试和兼容性影响。用户可见变化同步到两个 README 与更新日志。
- PR 目标为 `main`。通过 Windows 和 Linux 检查后自查差异，处理审查意见，再由维护者 squash 合并。不要对共享分支强推。

发布使用 [发布清单](RELEASE-CHECKLIST.md)。
