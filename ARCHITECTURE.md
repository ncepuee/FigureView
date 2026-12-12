# FigureView 架构

| 阶段 | 模块 | 数据流 |
| --- | --- | --- |
| 笔记与附件 | [main.ts](src/main.ts)、[figureFileView.ts](src/figureFileView.ts) | 注册代码块、文件标签页及 Windows 编辑入口。 |
| 解析 | [viewParams.ts](src/viewParams.ts)、[blockRefs.ts](src/blockRefs.ts) | 解析路径、页名、页码、缩放与预览偏好。 |
| 显示 | [figureViewer.ts](src/figureViewer.ts)、[drawingViewer.ts](src/drawingViewer.ts)、[slideViewer.ts](src/slideViewer.ts) | 读取库内文件，处理翻页、文件变化和视图销毁。 |
| 原生导出 | [nativeOffice.ts](src/nativeOffice.ts)、[nativeVisioPreview.ts](src/nativeVisioPreview.ts)、[nativeSlides.ts](src/nativeSlides.ts) | 将副本交给 Office 只读导出，检查 PNG 并缓存预览。 |
| 内置显示 | [visioParser.ts](src/visioParser.ts)、[drawioParser.ts](src/drawioParser.ts)、[slideViewer.ts](src/slideViewer.ts) | 在本地解析，处理禁用原生预览、导出失败或缺少 Office 的情况。 |
| 编辑 | [office.ts](src/office.ts) | 用户点击编辑时将库内原件交给 Office。保存后由库事件触发刷新。 |

## 写入边界

预览和编辑分别使用临时副本与原件。打开旧代码块只在内存里解析参数。图钉固定视图、更换附件、文件改名后的引用维护会更新笔记。详情见 [Wiki](https://github.com/ncepuee/FigureView/wiki/Architecture-Overview)。
