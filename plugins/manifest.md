---
description: 以经纬度转换工具为例，说明插件清单、运行权限和协议参数。
---

# 清单、权限与协议

`plugin.json` 位于插件包根目录。PanoOne 读取清单以识别插件、检查运行环境并确定需用户确认的权限。处理函数仅在收到调用时执行。

## 插件名、工具名和方法名 {#identifiers}

[经纬度转 GeoJSON](/plugins/first) 示例使用以下标识。重命名工具时，须同步更新 `point.geojson` 的所有引用。

| 标识 | 声明位置 | 用途 |
| --- | --- | --- |
| `example.point` | `plugin.json` 的 `id` | 安装、升级、索引和发布文件名 |
| `point.geojson` | `activation`、`tools.json`、`main.mjs`、测试场景 | 选择具体工具 |
| `tool.call` | `main.mjs` 的 `methods`、测试场景 | 接收工具调用的协议方法，不能随意改名 |

在同一插件中添加 `point.bounds` 工具时，保留原插件 ID。

在 `tools.json` 数组中追加带有 `inputSchema` 的声明，将 `onTool:point.bounds` 加入 `activation`。在 `tool.call` 处理函数中根据 `name` 分派请求，并为 `tool.call:point.bounds` 配置独立的测试输入。

## 清单字段 {#fields}

以下清单包含打包工具计算的文件摘要。

::: details 查看完整 plugin.json
<<< ../examples/hello-tool/plugin/plugin.json
:::

### 身份与版本 {#identity}

- `manifestVersion` 为清单格式版本，当前取整数 `1`。插件版本由 `version` 指定。
- `id` 格式为 `publisher.name`，最长 64 个字符。两部分均以小写字母开头，可包含小写字母、数字和连字符。使用独立的发布者前缀，升级时保持 ID 不变。
- `publisher` 为发布者标识。`displayName` 和 `description` 分别指定插件名称和简短说明。多语言对象必须包含 `en`，建议同时提供 `zh-CN`。
- `license` 使用 SPDX 表达式或自定义 `LicenseRef-*`。请根据项目及依赖项的实际许可填写。
- `version` 使用语义化版本号，例如 `0.1.0`。`engines.panoone` 和 `engines.pluginApi` 分别限定主程序和插件接口的兼容版本。`~0.1.0` 接受 `0.1.x` 的稳定补丁版，不含 `0.2.0`。

### 入口与文件 {#entry}

`runtime.type` 支持 `node`、`python` 和 `exec`。宿主按相对于包根目录的 `runtime.entry` 路径加载入口文件，本例为 `main.mjs`。路径使用正斜杠，不允许绝对路径、`..` 或符号链接。

`platforms: ["any"]` 表示安装包适用于所有目标平台。包含本机二进制文件或原生依赖时，仅列出已验证的平台，例如 `win32-x64`、`darwin-arm64` 或 `linux-x64`。`any` 不能与平台名混用。

`files` 列出包内文件及其 SHA-256，清单本身和 `plugin.json.minisig` 除外。为避免依赖开发环境，示例将 SDK 放入 `plugin/sdk/` 并通过相对路径导入。

## 工具调用 {#calls}

`contributes.tools` 指向工具列表，`activation` 指定激活事件。以下示例仅显示调用参数，省略外层请求。测试场景文件需额外包含 `calls` 层。

```json
{
  "name": "point.geojson",
  "arguments": { "lon": 121.47, "lat": 31.23 }
}
```

宿主和插件进程通过标准输入输出交换 JSON-RPC 消息，每行一条。SDK 的 `runPlugin` 负责初始化、分派请求和关闭插件。处理函数接收 `(params, ctx)`。使用 `ctx.log` 记录日志，避免普通文本干扰协议通信。

长时间运行的异步方法应在每批处理结束后检查取消信号。

```js
if (ctx.signal.aborted) {
  throw new PluginError("cancelled", "Cancelled");
}
ctx.log("info", "point.batch", "Batch processed", { count: 20 });
```

参数无效时，可抛出 `PluginError("invalid_data", message, { code: "invalid_coordinates" })`。未知方法或工具使用 `unsupported`。客户端应根据稳定的错误码处理异常，避免依赖提示文本。

## 权限声明 {#permissions}

本地经纬度转换只需 `permissions: {}`。安装时仍可能显示默认的 `filesystem: scoped`。不要为调试申请任意目录访问或网络直连权限。

如需增加地名查询功能，可按以下示例修改 `permissions`，将占位域名替换为实际服务域名。

```json
{
  "permissions": {
    "network": { "mode": "gateway", "hosts": ["api.example.org"] },
    "filesystem": "scoped"
  }
}
```

在处理函数中使用 `ctx.fetch` 访问已声明的 HTTPS 服务。如需密钥，在 `credentials` 定义凭据 ID，并按需将同一 ID 加入 `permissions.secrets.inject`。公开仓库和调试日志不得包含真实密钥、个人路径或用户坐标。

::: warning 安装前审查代码
社区插件可在本机执行第三方代码。安装前应检查数据上传内容、目标服务和本地文件写入范围，升级时重新核对。
:::

## 工具与数据源 {#sources}

仅实现 `tool.call` 不会在数据源选择器中注册新来源。请参考 [Mapillary 插件](https://github.com/the-bluespace/panoone.mapillary)的 `contributes.sources` 声明及其按选区或 ID 查询影像、生成下载计划的实现。

字段定义见[清单 Schema](https://github.com/fanrj3/PanoOne/blob/main/schemas/plugin-manifest-1.json)，处理函数上下文与网络请求见 [Node SDK](https://github.com/fanrj3/PanoOne/blob/main/sdk/node/README.md)。修改入口和清单后，执行[打包与测试](/plugins/test)。
