# PanoOne 中英文文档

[中文文档](https://fanrj3.github.io/PanoOne-docs/) · [English documentation](https://fanrj3.github.io/PanoOne-docs/en/) · [PanoOne](https://github.com/fanrj3/PanoOne)

独立的 VitePress 站点，当前说明对应 PanoOne 0.7.0 插件市场版。运行文档站不需要启动桌面软件或提供数据源令牌。

## 本地预览

建议使用 Node.js 24 和 npm，在项目目录执行：

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 31970
```

中文首页为 `index.md`，使用指南和开发教程分别位于 `guide/` 和 `plugins/`。英文版在 `en/` 中使用相同的目录结构。新增或修改页面时同步维护中英文路径和章节锚点（如 `{#external}`），确保切换语言后定位到同一节。

目录和导航由 `.vitepress/config.mts` 维护，搜索索引按语言生成。英文文档中的内部页面链接加 `/en/` 前缀，下载文件和图片仍使用 `/downloads/` 与 `/images/`。

## 构建与验收

```sh
npm test
npm run build
npm run test:ui
npm run preview
```

`test:ui` 在临时端口启动生产预览，需要已安装的 Chrome。可设置环境变量 `BROWSER=msedge` 使用 Edge。它会检查所有正文链接和锚点、搜索、移动目录、截图弹窗、主题切换以及下载内容。

推送到 `main` 后，GitHub Actions 使用 `DOCS_BASE=/PanoOne-docs/` 构建站点，运行测试并部署至 GitHub Pages。也可在 Actions 中手动运行 Publish documentation。

本地构建默认使用根路径。部署到其他子路径时，为构建及浏览器测试设置相同的 `DOCS_BASE`，保留首尾斜杠。仅发布 `.vitepress/dist/` 中的静态文件。服务器需支持将 `/guide/install` 解析到 `/guide/install.html`。

## 更新示例

- `examples/hello-tool`：Node.js 离线工具。按 `plugins/first.md` 和 `plugins/test.md` 在独立工作目录更新 SDK 与清单、运行一致性测试、构建和安装试运行。更改后同步示例源码、安装包和 SHA-256 文件。
- `examples/vertices` 与 `examples/vertices.conformance.json`：Python 离线数据源。按 `plugins/python.md` 在独立工作目录补齐 SDK 并测试中断恢复。源码下载不包含该 SDK。
- 代码块直接引用示例源文件。仅把已核对的源码和测试场景打入 ZIP，不要加入缓存、凭据或报告。Windows 上可在项目根目录执行以下命令重新生成两个下载文件。

```powershell
tar.exe -a -cf public/downloads/hello-tool.zip -C examples hello-tool
tar.exe -a -cf public/downloads/vertices.zip -C examples vertices vertices.conformance.json
```

桌面截图来自独立的中文测试项目，地图署名保留在原图内。更新截图时请隐藏令牌、私有目录和最近项目。升级文档版本时，同步核对 `package.json`、主题版本标识、开发快照及下载文件。
