<script setup>
import { withBase } from 'vitepress'
</script>

# Python 数据源开发示例

本例以矩形选区的 4 个顶点模拟分页查询。测试工具在插件发送第 2 条记录后终止进程，再从游标恢复。测试完成时应收到 4 条记录，无遗漏、无重复。示例可离线运行，无需 API 密钥。

::: info 示例范围
顶点来自选区边界，不代表街景位置。示例未申请网络权限，下载计划使用无效测试域名 `example.invalid`。下载实际影像请参阅[接入真实数据源](/plugins/source)。
:::

<a :href="withBase('/downloads/vertices.zip')" download>下载 Python 示例源码与测试场景（ZIP）</a>

## 1. 准备工作目录 {#setup}

需要 Git、Node.js 24 或更高版本、npm 和 Python 3.12 或更高版本。Python SDK 仅依赖标准库。以下命令使用 PowerShell，请在 [PanoOne 主仓库](https://github.com/fanrj3/PanoOne)根目录执行所有 `node scripts/...` 命令。

```powershell
git clone https://github.com/fanrj3/PanoOne.git
cd PanoOne
npm ci --prefix service-runtime
python --version
$py = (Get-Command python).Source
New-Item -ItemType Directory -Path ../vertices
```

已按[第一个插件](/plugins/first)准备仓库和依赖时，进入仓库根目录，从 `python --version` 开始执行。若 `python` 指向旧版解释器，将 `$py` 设为目标解释器的完整路径。

**使用示例包时**，跳过上述 `New-Item` 命令，将 `vertices/` 和 `vertices.conformance.json` 解压至 `PanoOne/` 的同级目录。压缩包已包含第 2 至 4 步的文件，可直接执行第 5 步。

完整目录结构如下。测试场景 `vertices.conformance.json` 必须位于插件目录外。

```text
工作目录/
  PanoOne/
  vertices/
    plugin.json
    fields.json
    main.py
    panoone_sdk/
  vertices.conformance.json
```

## 2. 声明数据源 {#declaration}

在 `../vertices/plugin.json` 中声明数据源 `vertices`。该数据源接收 `Polygon` 选区，返回带坐标的点，支持按游标恢复。暂时将 `files` 留空，第 5 步将计算文件散列值。

<<< @/examples/vertices/plugin.json

在 `../vertices/fields.json` 中声明扩展字段。`sequence_id` 用于标识同一外环上的顶点。

<<< @/examples/vertices/fields.json

`example.vertices` 是插件 ID，`vertices` 是数据源命名空间。命名空间必须与激活事件 `onSource:vertices` 及记录中的 `source` 一致。发布时请使用自己的发布者前缀和独立命名空间。

## 3. 编写入口 {#entry}

将以下代码写入 `../vertices/main.py`。

<<< @/examples/vertices/main.py

直接运行 `main.py` 时，`run_plugin` 注册处理函数后会等待宿主消息，终端可能无输出。

`discover` 调用 `outer_ring` 读取 GeoJSON 外环。由于闭合多边形的首尾坐标相同，`[:-1]` 去除末尾重复点后保留 4 个顶点。本例仅处理有效多边形的外环，不处理内孔和多面。

`discover` 每读取一个顶点便调用一次 `emit_records` 并报告进度。游标指向下一个顶点，因此索引 `0` 对应的游标为字符串 `"1"`。

进度表示整个选区的处理情况，`summary.records` 仅统计本次调用发送的记录。从 `"2"` 恢复后，最终进度为 `4/4`，摘要记录数为 `2`。

`resolve` 仅返回下载计划模板，不发起下载。

## 4. 测试取消和续传 {#scenario}

在 `../vertices.conformance.json` 中配置矩形选区和测试参数。

<<< @/examples/vertices.conformance.json

普通查询应返回 4 个顶点。取消测试将每次发送前的等待时间设为 500 毫秒，宿主在 100 毫秒后请求取消，以验证等待期间的取消响应。接入真实服务后可移除 `asyncio.sleep`。

续传测试在第 2 批后终止进程。重启后，插件应从第 3 个顶点继续发送。

## 5. 复制 SDK 并运行检查 {#sdk}

首次测试前，将 SDK 复制至插件目录，确保插件可在独立安装目录导入 SDK。

```powershell
New-Item -ItemType Directory -Path ../vertices/panoone_sdk
Copy-Item ./sdk/python/src/panoone_sdk/*.py ../vertices/panoone_sdk/
```

每次修改插件后，先更新清单，再运行测试。

```powershell
node scripts/plugins/update-files.mjs ../vertices
node scripts/plugins/conformance.mjs ../vertices --python "$py" --scenario ../vertices.conformance.json
```

核对以下检查结果。实际耗时因运行环境而异。

| 检查 | 预期结果 |
| --- | --- |
| `methods` | `source.discover:vertices` 返回 4 条记录，`source.resolve:vertices` 正常返回 |
| `cancellation` | 取消请求发出后 2 秒内停止 |
| `resume` | 从 `"2"` 恢复，4 条记录齐全，0 条重复 |
| `protocol` | 每条消息均符合 PPP，最终显示 `conformance: passed` |

本例未声明网络权限或凭据，测试工具会跳过相关检查。上述命令仅验证计划的 JSON 结构，未指定 Rust 校验器时会跳过 `plans`。

如已构建 Windows 版 `panoon-tui.exe`，将 `--plan-validator` 后的路径替换为本机可执行文件路径。`plans` 显示 `accepted by the Rust plan validator` 表示计划语法通过校验，此过程不会下载影像。

```powershell
node scripts/plugins/conformance.mjs ../vertices --python "$py" --scenario ../vertices.conformance.json --plan-validator ./src-tauri/target/release/panoon-tui.exe
```

## 6. 打包与排错 {#packaging}

```powershell
node scripts/plugins/pack.mjs ../vertices --out ../dist
```

输出文件为 `../dist/example.vertices-0.1.0-any.panoplugin`。此安装包仅供本地测试，**请勿直接提交到插件市场**。

| 现象 | 检查方法 |
| --- | --- |
| `ModuleNotFoundError: panoone_sdk` | 检查 `main.py` 所在目录下的 `panoone_sdk/__init__.py` 和同一包内的 `_http.py` |
| 文件散列不一致 | 修改入口或复制 SDK 后重新运行 `update-files.mjs` |
| 任务在取消前结束 | 确认已传入 `--scenario` 且处理函数读取了 `settings.delayMs` |
| 恢复后缺少记录 | 检查最后一次发送的游标是否跳过未发送的记录 |

可将选区改为首尾闭合的五边形，保持 `killAfterBatches: 2`。完整运行应产生 5 条记录，恢复调用应发送剩余 3 条。后续步骤见[接入真实数据源](/plugins/source)。
