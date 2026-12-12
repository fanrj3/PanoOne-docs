---
description: 使用 Node.js 开发 PanoOne 插件，将经纬度转换为 GeoJSON 点并验证工具调用。
---

<script setup>
import { withBase } from 'vitepress'
</script>

# 开发首个插件：经纬度转 GeoJSON

示例插件在本机将经纬度转换为 GeoJSON 点，无需地图账号或街景项目。输入 `{"lon":121.47,"lat":31.23}`，预期返回以下结果。

```json
{"type":"Point","coordinates":[121.47,31.23]}
```

<a :href="withBase('/downloads/hello-tool.zip')" download>下载示例源码（ZIP）</a> · <a :href="withBase('/downloads/example.point-0.1.0-any.panoplugin')" download>下载插件包</a> · <a :href="withBase('/downloads/example.point-0.1.0-any.panoplugin.sha256')" download>下载校验文件</a>

::: tip 直接安装示例包
将插件包和校验文件保存到同一目录，按[本地安装步骤](/plugins/test#local-install)操作。示例包未签名，安装前请检查源码。安装后可在插件列表中查看。该工具由程序调用，不会添加地图按钮。
:::

## 1. 准备开发环境 {#setup}

安装 Git、npm 和 Node.js 24 或更高版本。将示例源码解压到空目录，在包含 `hello-tool/` 的父目录中打开 PowerShell 或 Unix 终端，执行以下命令。

```sh
node --version
git clone https://github.com/fanrj3/PanoOne.git
git -C PanoOne checkout --detach e8da018994c91003f0ea3ead5bd1a28635e4bafa
npm ci --prefix PanoOne/service-runtime
cd hello-tool
```

示例使用 [PanoOne 0.7.0 开发快照](https://github.com/fanrj3/PanoOne/tree/e8da018994c91003f0ea3ead5bd1a28635e4bafa)，仅安装测试和打包依赖，无需编译桌面端。脚本通过 `../PanoOne` 访问源码，两个目录需位于同一级。

```text
workspace/
├── PanoOne/
└── hello-tool/              # 从这里执行后续命令
    ├── plugin/              # 只有这个目录会打包
    │   ├── plugin.json
    │   ├── tools.json
    │   ├── main.mjs
    │   └── sdk/index.mjs
    ├── prepare.mjs
    ├── scenario.json
    └── smoke.test.mjs
```

下载的示例已包含 SDK。如需从头编写，在 `hello-tool/` 下将 `plugin/` 重命名为 `reference/`，运行 `node prepare.mjs`。脚本会创建 `plugin/sdk/` 并从相邻的 PanoOne 源码目录复制 SDK 入口文件。

## 2. 编写插件清单 {#manifest}

打开或新建 `plugin/plugin.json`。PanoOne 通过 `example.point` 识别插件。调用 `point.geojson` 工具时，宿主根据 `runtime.entry` 启动 `main.mjs`。

```json
{
  "manifestVersion": 1,
  "id": "example.point",
  "version": "0.1.0",
  "publisher": "example",
  "license": "LicenseRef-PanoOne",
  "displayName": { "en": "GeoJSON point", "zh-CN": "经纬度转 GeoJSON" },
  "description": {
    "en": "Build a GeoJSON Point from longitude and latitude offline.",
    "zh-CN": "离线校验经纬度，返回一个 GeoJSON 点。"
  },
  "engines": { "panoone": ">=0.7.0-0 <0.8.0", "pluginApi": "~0.1.0" },
  "platforms": ["any"],
  "runtime": { "type": "node", "entry": "main.mjs" },
  "activation": ["onTool:point.geojson"],
  "permissions": {},
  "contributes": { "tools": "tools.json" },
  "files": {}
}
```

新建清单时将 `files` 设为 `{}`，第 5 步会生成各文件的校验值。下载版已包含三项校验值，可直接保留。其他字段见[插件清单与权限](/plugins/manifest)。

## 3. 声明输入参数 {#inputs}

在 `plugin/tools.json` 中为每个工具添加一个数组元素。`lon` 和 `lat` 分别表示 WGS84 经度和纬度，单位为十进制度。使用投影坐标或度分秒时需先换算。

<<< @/examples/hello-tool/plugin/tools.json

`required` 指定经纬度均为必填项，`additionalProperties: false` 禁止额外字段。调用方可能未执行校验，插件仍需检查输入。

## 4. 实现坐标转换 {#implementation}

将以下代码写入 `plugin/main.mjs`。通过相对路径 `./sdk/index.mjs` 导入包内 SDK，避免依赖开发机目录。

<<< @/examples/hello-tool/plugin/main.mjs{js}

处理函数收到 `tool.call` 后，先核对 `name` 是否为 `point.geojson`，再从 `arguments` 中读取坐标。

- `Number.isFinite` 接受数字 `0`，拒绝字符串 `"0"`。使用 `if (!lon)` 会将零度经线误判为缺值。
- GeoJSON 坐标顺序为 **经度、纬度**。交换示例中的两个数值后，纬度为 `121.47`，超出有效范围。
- `content` 提供文本结果，程序可直接读取 `structuredContent` 中的点对象，无需解析字符串。

## 5. 验证工具调用 {#verification}

测试工具根据 `scenario.json` 构造请求。该文件与 `plugin/` 同级，不会打包。

<<< @/examples/hello-tool/scenario.json

在 `hello-tool/` 中执行以下命令，先更新清单中的校验值，再启动插件并发送请求。

```sh
node ../PanoOne/scripts/plugins/update-files.mjs plugin
node ../PanoOne/scripts/plugins/conformance.mjs plugin --scenario scenario.json
```

报告中出现 `tool.call:point.geojson: answered` 且末行为 `conformance: passed`，表示插件已启动并按协议响应。报告不输出坐标。验证返回值和异常输入见[打包与测试](/plugins/test)。

::: details 验证边界值
将 `scenario.json` 中的参数改为 `{"lon":0,"lat":0}`，重新执行第二条命令，测试应通过。将纬度改为 `91` 再次测试，应返回 `invalid_coordinates` 错误。

测试后恢复原始参数。仅修改场景文件无需更新插件校验值。
:::
