---
description: 生成 .panoplugin 安装包，在临时目录中安装并通过 PanoOne 宿主验证坐标转换结果。
---

<script setup>
import { withBase } from 'vitepress'
</script>

# 打包与测试

先在源码目录验证插件协议，再从临时目录安装并调用打包后的插件，确认安装包包含 SDK 等运行时依赖。

沿用[第一个插件](/plugins/first)的目录结构。以下命令均在 `hello-tool/` 下执行，PanoOne 源码路径为 `../PanoOne/`。

## 1. 校验插件文件 {#files}

`plugin/` 中仅保留清单、入口文件、工具声明和运行时依赖。更新清单前，移除 `.env`、测试数据和旧安装包，并确认文件不含访问令牌。

```sh
node ../PanoOne/scripts/plugins/update-files.mjs plugin
node ../PanoOne/scripts/plugins/update-files.mjs plugin --check
```

第一条命令更新 `plugin.json` 中的 `files`。第二条命令使用 `--check` 只读校验。正常退出且无输出通常表示清单与文件一致。持续集成可仅执行第二条命令，发现差异时将返回非零退出码。

## 2. 运行协议测试 {#protocol}

测试会在本机启动插件，请仅对可信代码执行。

```sh
node ../PanoOne/scripts/plugins/conformance.mjs plugin --scenario scenario.json --json report.json
```

终端显示摘要，详细结果写入 `report.json`。

| 报告项 | 检查内容 |
| --- | --- |
| `package` | 清单、文件摘要和版本兼容性 |
| `handshake` | SDK 是否响应初始化请求 |
| `methods` | `tool.call:point.geojson` 是否接受场景输入并返回结果 |
| `protocol` | 通信消息是否符合协议格式 |

测试通过时，末行显示 `conformance: passed`。本例为短时离线工具，网络访问和断点恢复检查会跳过。增加联网查询或长任务时，需补充相应的[测试场景](https://github.com/fanrj3/PanoOne/blob/main/service-runtime/plugins/README.md)。

## 3. 生成安装包 {#package}

```sh
node ../PanoOne/scripts/plugins/pack.mjs plugin --out dist
```

`dist/` 目录中应包含以下两个文件。

```text
dist/
├── example.point-0.1.0-any.panoplugin
└── example.point-0.1.0-any.panoplugin.sha256
```

安装包和校验文件应保存在同一目录，无需压缩为 ZIP。`(not signed)` 表示示例包未签名。`.sha256` 可校验安装包内容，不能证明发布者身份。

## 4. 验证安装与调用 {#verify}

```sh
node smoke.test.mjs
```

脚本通过 `PluginInstaller` 检查 `dist/` 中的安装包、插件 ID 和权限，在临时目录安装后由 `PluginHost` 调用工具。测试结束时自动清理临时目录，不影响桌面端已安装的插件。

预期坐标为 `[121.47,31.23]`，失败数为 `0`。输出格式可能随 Node.js 版本变化。

```text
{"type":"Point","coordinates":[121.47,31.23]}
✔ install and call example.point
ℹ pass 1
ℹ fail 0
```

`smoke.test.mjs` 将多组断言放在同一个测试中，因此报告显示 `pass 1`。

| 输入 | 预期结果 |
| --- | --- |
| `{"lon":0,"lat":0}` | 返回 `[0,0]`，零值有效 |
| `{"lon":-180,"lat":90}` | 接受经纬度边界值 |
| `{"lon":181,"lat":0}` | 返回 `invalid_coordinates` |
| `{"lon":"0","lat":0}` | 拒绝数字字符串 |
| 未知工具名 | 错误类别为 `unsupported` |

::: details 从文档仓库运行测试
若文档仓库与 `PanoOne/` 同级，可在文档仓库的 `examples/hello-tool/` 下执行以下命令。`prepare.mjs` 和 `smoke.test.mjs` 的第一个参数为主仓库路径，`smoke.test.mjs` 的第二个参数为安装包目录。

```sh
node prepare.mjs ../../../PanoOne
node ../../../PanoOne/scripts/plugins/update-files.mjs plugin
node ../../../PanoOne/scripts/plugins/pack.mjs plugin --out dist
node smoke.test.mjs ../../../PanoOne dist
```
:::

## 在桌面端安装 {#local-install}

1. 将 `.panoplugin` 与对应的 `.sha256` 文件保存在同一目录。也可直接下载<a :href="withBase('/downloads/example.point-0.1.0-any.panoplugin')" download>示例插件</a>和<a :href="withBase('/downloads/example.point-0.1.0-any.panoplugin.sha256')" download>校验文件</a>。
2. 打开 **插件 → 插件管理 → 安装插件**，点击 **选择文件**，选择 `.panoplugin`。
3. 点击 **检查插件包**，核对来源、插件 ID `example.point` 和版本 `0.1.0`。本例仅使用默认的受限文件访问权限，不申请网络或密钥访问权限。
4. 确认来源可信后安装。在 **已安装的插件** 中查找“经纬度转 GeoJSON”，可在此停用或卸载插件。

安装不会自动执行坐标转换。运行 `node smoke.test.mjs` 可验证转换结果。

## 常见问题 {#troubleshooting}

| 现象 | 处理方式 |
| --- | --- |
| `Cannot find package 'ajv'` | 在 `hello-tool/` 下执行 `npm ci --prefix ../PanoOne/service-runtime` |
| 找不到 `./sdk/index.mjs` | 执行 `node prepare.mjs`，更新文件摘要并重新打包 |
| `file_hash` 或 `file_missing` | 检查文件删除、内容修改或换行符变化，确认差异后更新清单 |
| `file_undeclared` | 移除无关文件，确认剩余文件可公开后更新清单 |
| `invalid_coordinates` | 检查是否传入 `--scenario scenario.json`，以及 `lon`、`lat` 是否为有效范围内的数字 |
| `incompatible` | 核对清单要求的 PanoOne 版本、插件 API 和平台，验证兼容后再修改声明 |
| 修改代码后结果未变 | 测试读取 `dist/` 中的安装包。更新文件校验值并重新打包 |

分发步骤见[发布到 GitHub 并申请市场收录](/plugins/publish)。
