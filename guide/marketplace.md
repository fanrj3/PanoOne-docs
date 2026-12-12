# 从插件市场安装插件

PanoOne 自带 **Mapillary**，使用前需[配置访问令牌](/guide/settings#token)。**Google Street View**（GSV）位于插件市场推荐列表首位，需单独安装。

<Photo src="/images/market.png" alt="Google Street View 位于插件市场首位，条目下方显示来源仓库" :width="1280" :height="760" />

## 安装 Google Street View {#gsv}

1. 打开 **插件 → 插件市场**，选择 **Google Street View**，或搜索 `panoone.gsv`。
2. 打开来源链接，确认仓库为 [the-bluespace/panoone.gsv](https://github.com/the-bluespace/panoone.gsv)。街景深度插件仅处理深度数据，不提供 GSV 数据源。
3. 点击安装按钮。PanoOne 下载并检查插件包后，核对确认窗口中的发布者、版本和权限，阅读数据源条款。接受条款后点击 **安装**，否则点击 **不安装**。
4. 在 **插件管理 → 已安装的插件** 中确认 GSV 已启用。返回 **元信息采集**，新建批次，确认 **数据源** 列表中显示 Google Street View。

关闭确认窗口后，可在 **等待你处理** 中查看尚未确认的请求。此处也会列出其他会话发起的请求，批准前请核对请求方。

## 插件及来源 {#sources}

| 插件与 GitHub 仓库 | 用途 | 安装方式 |
| --- | --- | --- |
| [Google Street View](https://github.com/the-bluespace/panoone.gsv) | 采集 Google 街景全景元信息 | 按需安装 |
| [Mapillary](https://github.com/the-bluespace/panoone.mapillary) | 采集 Mapillary 影像元信息 | 随软件提供 |
| [街景深度](https://github.com/the-bluespace/panoone.gsv-depth) | 处理街景深度数据 | 按需安装 |
| [AutoRemote](https://github.com/the-bluespace/panoone.autoremote) | 将下载的图片传到 SSH 服务器并校验 | 按需安装 |
| [核心操作](https://github.com/the-bluespace/panoone.ops-core) | 提供去重、抽样等元信息处理步骤 | 引擎组件，无需在市场安装 |

市场从 [PanoOne 插件索引](https://github.com/the-bluespace/panoone-plugin-index) 读取插件仓库、版本和包摘要。离线时仍可能显示内置清单，安装包需另行下载。

## 安装指定版本或本地文件 {#install}

在 **插件管理 → 安装插件** 中输入以下来源可安装 GSV 0.1.0。移除末尾的 `@v0.1.0` 可获取最新发布版。

```text
github:the-bluespace/panoone.gsv@v0.1.0
```

安装本地插件时，点击 **选择文件**，选择从可信发布页下载的 `.panoplugin` 文件。GitHub 自动生成的源码 ZIP 无法直接安装。

指定来源或选择文件后，点击 **检查插件包**，核对详情并确认安装。

::: warning 插件包校验
从市场安装时，PanoOne 会核对插件 ID、版本和包的 SHA-256 摘要。任一项不匹配，请停止安装，刷新索引并向维护者核实。摘要一致仅表示文件与索引记录相符，不能替代发布者签名或代码安全审核。
:::

## 停用与卸载 {#remove}

在 **已安装的插件** 中选择 **停用**，PanoOne 会等待当前调用结束后停用插件，并保留文件和设置。点击 **启用** 可恢复使用。

选择 **卸载** 将移除自行安装的插件。再次安装时需重新获取插件包。
