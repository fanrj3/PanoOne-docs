# 安装与更新

本指南适用于带插件市场的 **PanoOne 0.7.0**。部分早期预览版的内置数据源和界面有所不同。可在 **关于** 中查看版本号和构建信息。

## 获取桌面版 {#desktop}

打开 [PanoOne Releases](https://github.com/fanrj3/PanoOne/releases)，展开稳定版的 **Assets**，根据操作系统和处理器选择安装包。

| 平台 | 文件 | 安装方式 |
| --- | --- | --- |
| Windows x64 | `.exe` | 运行安装程序，按提示完成安装 |
| macOS Apple Silicon | `.dmg` | 打开磁盘映像，将 PanoOne 拖入「应用程序」 |

版本标签仅标记源码版本。若 **Assets** 中没有对应的安装包，请等待发布或[从源码运行](#source)。`Source code` 为源码压缩包，`.sig` 和 `latest.json` 用于签名校验和自动更新。

## 首次启动 {#start}

<Photo src="/images/start.png" alt="PanoOne 启动页与项目入口" :width="900" :height="600" />

单击 **新建项目**，按[第一个街景项目](/)导入示例区域。使用 Mapillary 需提供个人访问令牌；使用 Google Street View 需先在[插件市场](/guide/marketplace)安装插件。

## 检查更新 {#updates}

选择 **关于 → 检查更新**。PanoOne 从 [GitHub Releases](https://github.com/fanrj3/PanoOne/releases) 获取更新信息。安装新版前，等待活动任务结束并备份项目文件夹。

| 提示 | 处理方式 |
| --- | --- |
| 暂无正式版本 | 尚无可用于自动更新的稳定版，发布后重试 |
| 无法检查更新 | 确认发布页和 `latest.json` 均可访问。若访问失败，检查网络和代理设置 |

社区插件需单独更新。在[插件管理](/guide/marketplace)中查看版本和来源，按相应仓库的发布说明更新。

## 从源码运行 {#source}

桌面版构建需要 Git、Node.js 24 或更高版本、npm、Python 3.12、稳定版 Rust 及当前平台的 Tauri 2 构建依赖。仅[开发插件](/plugins/first)时无需编译桌面版。

按[主仓库说明](https://github.com/fanrj3/PanoOne#build-from-source)执行以下命令。

```sh
git clone --recurse-submodules https://github.com/fanrj3/PanoOne.git
cd PanoOne
npm ci
npm ci --prefix service-runtime --install-links --ignore-scripts
npm run tauri -- dev
```

首次启动需联网下载辅助程序和 Python 运行环境。开发版加载的测试插件可能多于发行版的内置插件。
