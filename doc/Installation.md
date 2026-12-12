# 安装和更新

[返回手册](README.md) · [下一步](Quick-Start.md)

使用 Obsidian 桌面版 1.8.7 或更高版本。准备使用原生预览时，请先在 Windows 上安装相应的桌面版 Visio 或 PowerPoint，用一份可信的测试文件确认程序可正常启动并保存。

1. 从 [1.0.0 发布页](https://github.com/ncepuee/FigureView/releases/tag/1.0.0) 下载 `fig-view-1.0.0.zip`。GitHub 自动生成的 Source code 压缩包用于开发。
2. 需要核验时，在下载文件所在目录运行 `Get-FileHash -Algorithm SHA256 .\fig-view-1.0.0.zip`，将结果与同页 `SHA256SUMS-1.0.0.txt` 中的 ZIP 记录对照。
3. 将解压后的文件夹放入笔记库。使用自定义配置目录的库，请将下方的 `.obsidian` 换成自己的配置目录。

```text
.obsidian/plugins/fig-view/
├── main.js
├── manifest.json
├── styles.css
└── LICENSE
```

4. 重载 Obsidian，在「设置 → 第三方插件」里启用 Figure View。

更新时先关闭插件，覆盖安装文件，保留已有的 `data.json`。如果已经安装过同名同版本的测试包，也按此步骤手动替换。卸载前可先复制所需的代码块参数，停用插件后笔记中的代码块仍会保留。
