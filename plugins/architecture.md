# 插件架构

PanoOne 0.7.0 将影像查询和下载分为两个阶段。数据源插件查询服务商接口，将结果转换为统一记录，并提供下载计划。PanoOne 作为宿主，负责启动插件、接收记录和调度下载。用户可以先查看点位，再选择要下载的影像。

## 选择插件类型 {#types}

| 需求 | 清单字段 | 参考示例 |
| --- | --- | --- |
| 为工作流添加计算工具 | `contributes.tools` | [第一个 Node.js 插件](/plugins/first) |
| 按选区查询影像和拍摄时间 | `contributes.sources` | [Python 离线数据源](/plugins/python) |
| 接入网络查询、鉴权与下载接口 | `sources[].capabilities` 与 `permissions` | [接入真实数据源](/plugins/source) |
| 下载完成后再处理影像 | `contributes.postprocessors` | [GSV Depth](https://github.com/the-bluespace/panoone.gsv-depth) |

Python 和 Node.js SDK 均支持工具和数据源插件。已有 Python 处理脚本时可复用现有依赖；仅读写 JSON 的工具可参考 Node.js 示例。

::: tip 版本范围
示例适用于 PanoOne `0.7.0`、插件 API `0.1.0` 和清单格式 `manifestVersion: 1`。升级 SDK 前，请核对[清单中的兼容范围](/plugins/manifest)。
:::

## 数据源调用流程 {#lifecycle}

以下流程以 `vertices` 数据源为例。

1. 宿主读取 `plugin.json`，核对插件 ID、运行时、兼容版本、权限和数据源命名空间。安装包必须通过文件散列校验。
2. 收到 `onSource:vertices` 事件后，宿主运行 `runtime.entry` 指定的文件，通过 `initialize` 发送配置。SDK 负责握手，处理函数通过 `ctx.plugin` 读取上下文。
3. 宿主调用 `source.discover` 并传入选区 `region` 和设置 `settings`。插件分批发送记录，单独报告进度，结束时返回摘要。
4. 用户选择记录后，宿主调用 `source.resolve` 获取计划模板，交由下载引擎执行。离线示例仅返回模板，实际下载需接入影像服务。
5. 用户取消任务时，SDK 通知处理函数停止。宿主关闭插件时发送 `shutdown` 和 `exit`。如需支持续传，插件必须能在重启后恢复上次的处理位置。

## 安装包文件 {#files}

| 文件 | 用途 | 常见问题 |
| --- | --- | --- |
| `plugin.json` | 声明插件身份、权限、功能和文件 SHA-256 | 修改代码后未更新 `files` |
| `main.py` 或 `main.mjs` | 注册处理函数 | 注册方法名与清单不匹配 |
| SDK 及运行依赖 | 允许插件在独立安装目录中导入依赖 | 仅在主仓库内能找到模块 |
| `fields.json` 等声明文件 | 定义数据源字段、可选设置等 | 清单引用了未打包的文件 |

请在空目录中准备运行所需的文件，再生成清单并打包。不要包含测试场景、缓存、构建输出或本地凭据。

## 通信协议与网络权限 {#permissions}

PanoOne Plugin Protocol（PPP）通过标准输入和标准输出传输 JSON-RPC 2.0 消息，每行一条。SDK 处理消息编号、进度通知、取消请求和批次确认。

**SDK 接管标准输出前，禁止输出普通文本。** 宿主会按协议消息解析启动提示或调试信息，可能导致握手失败。

网络请求优先使用宿主网关。在清单中声明域名和凭据 ID，通过 SDK 指定注入模板。日志可记录任务阶段、状态码和批次数，不应包含令牌、完整签名 URL 或原始响应体。插件在本机运行，安装前应核对发布者和代码来源。

## 参考实现 {#references}

- [Mapillary](https://github.com/the-bluespace/panoone.mapillary) 随应用提供，可参考凭据验证、影像查询、尺寸选择和链接刷新逻辑。
- [Google Street View](https://github.com/the-bluespace/panoone.gsv) 通过插件市场安装，可参考分块影像处理逻辑。
- [PanoOne 源码](https://github.com/fanrj3/PanoOne)中的 `schemas/` 定义清单、协议、记录和下载计划。`sdk/` 提供两种语言的 SDK，`scripts/plugins/` 包含测试和打包脚本。
- 插件市场从[插件索引](https://github.com/the-bluespace/panoone-plugin-index)读取条目。上传 Release 安装包和提交索引的步骤见[发布与收录](/plugins/publish)。

建议先实现一个离线方法，通过[一致性测试](/plugins/test)验证握手、输入输出和异常处理，再接入网络、凭据和第三方依赖。
