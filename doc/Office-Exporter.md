# Legacy Office exporter · 旧版持久化页图

[English README](../README.md) · [中文说明](../README_CN.md) · [Windows exporter](../office/FigureView-Export.ps1)

> This script writes PNGs into the vault. For previews without saved images, follow the [memory preview guide](../README.md#office-previews-in-memory).
>
> 本脚本会在笔记库中生成 PNG。只想在内存里预览时，请停止此脚本并使用[内存预览助手](Memory-Preview.md)。

## Windows setup

1. Install Visio for VSDX or PowerPoint for PPTX. Set each application as the default editor for its file type to use the pencil in Obsidian.
2. Copy the reviewed [PowerShell script](../office/FigureView-Export.ps1) from the same release tag into a trusted tools directory **outside the vault**. In Windows PowerShell, run `.\FigureView-Export.ps1` from that directory. Follow your organization's script policy.
3. Select trusted local documents inside a vault. Keep the window open. After the first export it checks just those paths every two seconds and exports updated versions. Press Ctrl+C to stop. Run the tool again to add a different selection or after renaming a document.
4. Disconnect any memory session and enable **Read existing Office page images** (**Prefer Office page images in the vault** in 1.0.2). A page marked **Native preview** is an Office PNG. Without a matching PNG you will see the built-in drawing. An explicit `render=builtin` always uses that drawing.

For a one-time export specify the files. For custom vault configuration directories, specify the vault root too. Add `-Watch` to follow saves.

```powershell
$vault = Read-Host 'Vault folder'
.\FigureView-Export.ps1 -VaultRoot $vault -SourcePath (Join-Path $vault 'Figures/Plan.vsdx'),(Join-Path $vault 'Talk.pptx') -Watch
```

## 中文操作

1. 安装桌面版 Visio 或 PowerPoint，在 Windows 中把对应文件的默认打开应用设为它们。
2. 将与安装版本一致的 [FigureView-Export.ps1](../office/FigureView-Export.ps1) 放在库外可信目录，核对内容后，在该目录的 Windows PowerShell 中运行 `.\FigureView-Export.ps1`。请遵守设备的脚本运行策略。
3. 在弹出的选框中多选库内可信的图纸和演示文稿。首次导出后保持窗口运行，工具每两秒检查一次所选路径的修改时间和大小。按 Ctrl+C 停止。移动、更名或更换文件后请重新选择。
4. 断开内存预览连接，开启「兼容已有 Office 页图」（1.0.2 中称为「优先显示库内 Office 原生页图」）。看到「原生预览」才表示正在看 Office 导出的页面。点铅笔编辑并保存，等待页图更新。`render=builtin` 始终使用内置预览。

上面的命令也能直接指定多个文件。省略 `-Watch` 时，指定文件的命令只导出一次。默认根据父目录中的 `.obsidian` 识别库根目录。自定义配置目录的用户应指定 `-VaultRoot`。

## Storage and privacy · 存储与隐私

The exporter opens a temporary copy read-only, with macros disabled, and attempts to remove its temporary files. It accepts only selected local VSDX and PPTX documents up to 128 MiB. Linked or online-only paths are unsupported. Exported pages live in `FigureView Previews/<SHA-256>/` at the vault root. PowerPoint filenames use slide order (`p-1.png`). Visio filenames use page IDs (`v-4.png`). Keep the folder available to Obsidian.

PNG files contain the visible contents of the documents. They may sync to other devices and can outlive a moved or deleted original. No automatic deletion occurs. To reclaim space, stop the exporter, back up and remove only the generated folders you no longer need. Restart the exporter to rebuild missing pages.

工具使用只读临时副本并禁用宏，结束时尝试清理临时文件。输入限本机受信任的 VSDX、PPTX，单文件不超过 128 MiB，不支持链接或仅联机路径。库根目录 `FigureView Previews/<文件 SHA-256>/` 中按幻灯片序号或 Visio 页面 ID 保存 PNG，请勿从 Obsidian 中排除此目录。

**页图含可见文档内容，可能随库同步，删除或改动源文件不会删除旧页图。** 清理时先停止工具、备份，仅删除确认无用的生成目录。重新运行可补齐缺少的页面。
