# 接入影像数据源

在[选区顶点示例](/plugins/python)的基础上，将顶点生成逻辑替换为按选区查询影像元数据的接口调用。可保留进度通知和分批发送逻辑，续传方式取决于服务商的分页接口。

以下片段参考 [Mapillary 插件](https://github.com/the-bluespace/panoone.mapillary)，完整实现位于 PanoOne 主仓库的 `plugins/panoone.mapillary/`。接入其他服务时，请使用获准访问的接口和域名，并按服务商要求配置鉴权。

## 1. 声明数据源能力 {#capabilities}

根据服务商支持的操作填写 `contributes.sources[].capabilities`。插件必须实现各项声明对应的协议方法。

| 清单中的字段 | 需要实现的方法 | 主要输入和输出 |
| --- | --- | --- |
| `discover` | `source.discover` | 接收选区、设置和可选的游标，分批发送记录，最后返回摘要 |
| `estimate: true` | `source.estimate` | 根据选区和设置估算工作量 |
| `import.formats` | `source.import` | 从指定格式导入并发送记录流 |
| `ids: { "lookup": false }` | `source.parseIds` | 输入多行文本，返回 `ids` 与 `invalid` |
| `ids: { "lookup": true }` | 另加 `source.lookup` | 按 ID 查询元数据 |
| `acquire.strategies` | `source.resolve` | 根据所需资产和下载设置返回计划模板 |
| `acquire.expiringUrls: true` | 另加 `source.refresh` | 用稳定记录键更新临时链接 |
| 清单顶层的 `credentials` | `source.checkCredential` | 核验指定凭据并给出状态 |

每个数据源必须声明 `geometry`、`assets` 和 `acquire`，并提供 `fields` 文件。其他字段根据接口能力配置。

- 若 ID 格式固定但不支持按 ID 查询，设置 `ids.lookup: false`，仅实现解析。无需输入 ID 时可省略 `ids`。
- 若接口无法可靠续传，设置 `discover.resume: "none"`。数据集发生增删时，按已接收的记录数分页可能遗漏数据。

为新数据源指定独立的 `namespace`。`legacyProvider` 仅供内置插件兼容旧项目。

## 2. 配置网络和凭据 {#credentials}

Mapillary 在 `credentials` 中声明访问令牌 `accessToken`。`secrets.inject` 指定允许网关注入请求的凭据，`network.hosts` 限定可访问的域名。

```json
{
  "permissions": {
    "network": {
      "mode": "gateway",
      "hosts": ["graph.mapillary.com", "tiles.mapillary.com", "*.fbcdn.net"]
    },
    "secrets": { "inject": ["accessToken"] },
    "filesystem": "scoped"
  },
  "credentials": [{
    "id": "accessToken",
    "kind": "token",
    "label": { "en": "Access token", "zh-CN": "访问令牌" },
    "check": "source.checkCredential"
  }]
}
```

仅声明必要的域名和凭据。API 与图片 CDN 可能使用不同域名，下载图片通常无需转发 API 授权头。请勿将令牌写入 `plugin.json` 或 URL。

以下函数通过 Mapillary 用户信息接口验证令牌。

```python
async def check_credential(params, ctx):
    if params.get("credentialId") != "accessToken":
        raise PluginError("invalid_data", "Unknown credential", code="unknown_credential")
    response = await ctx.fetch(
        "https://graph.mapillary.com/me?fields=id",
        inject={"Authorization": "OAuth {{accessToken}}"},
    )
    if response.status == 200:
        return {"status": "valid"}
    if response.status in (401, 403):
        return {"status": "invalid", "message": f"HTTP {response.status}"}
    return {"status": "unknown", "message": f"HTTP {response.status}"}
```

将 `"source.checkCredential": check_credential` 加入 `run_plugin(methods=...)`。授权头模板中的双花括号须原样传给网关，不要使用 Python f-string 格式化。

服务异常导致令牌状态无法确定时，返回 `unknown`，避免误报令牌失效。

## 3. 转换查询结果 {#records}

以下为单个点的示例响应。

```json
{
  "id": "13579",
  "geometry": { "type": "Point", "coordinates": [121.48, 31.23] },
  "captured_at": 1704067200000,
  "sequence": "A12"
}
```

示例数据源 `cityphotos` 使用以下转换函数，假定服务商返回 WGS84 坐标和毫秒时间戳。

```python
def to_record(item):
    point = item.get("geometry") or {}
    coords = point.get("coordinates") or []
    if point.get("type") != "Point" or len(coords) < 2:
        raise PluginError("invalid_data", "Missing point", code="bad_geometry")
    lon, lat = coords[:2]
    if not (-180 <= lon <= 180 and -90 <= lat <= 90):
        raise PluginError("invalid_data", "Out of bounds", code="bad_coordinates")
    return {
        "source": "cityphotos",
        "id": str(item["id"]),
        "longitude": lon,
        "latitude": lat,
        "location_source": "geometry",
        "captured_at": item.get("captured_at"),
        "sequence_id": item.get("sequence"),
    }
```

该记录的键为 `cityphotos:13579`。`id` 应使用服务商分配的稳定标识，避免使用分页序号或临时图片链接。

坐标顺序为经度、纬度。`captured_at` 使用 UTC 毫秒时间戳，日期仅精确到月时留空。扩展字段与标准字段位于同一层，在 `fields.json` 中声明。

### 分页与游标更新 {#pagination}

按服务商要求实现 `make_query_url(region, cursor)`，将选区和游标编码至查询地址。以下示例假定响应包含 `items` 和 `next_cursor`。

若接口仅支持按外接矩形查询，需在发送记录前过滤多边形外部及孔洞内的点。

```python
async def discover(params, ctx):
    cursor = (params.get("resume") or {}).get("cursor")
    done = 0
    while True:
        response = await ctx.fetch(
            make_query_url(params["region"], cursor),
            inject={"Authorization": "OAuth {{accessToken}}"},
        )
        response.raise_for_status()
        page = response.json()
        records = [to_record(item) for item in page["items"]]
        next_cursor = page.get("next_cursor")
        if next_cursor is not None and next_cursor == cursor:
            raise PluginError("invalid_data", "Repeated cursor", code="stalled_page")
        if records:
            await ctx.emit_records(records, cursor=next_cursor)
        done += len(records)
        ctx.progress({"stage": "discover", "done": done, "unit": "records"})
        if next_cursor is None:
            break
        cursor = next_cursor
    return {"summary": {"records": done, "completeness": "complete"}}
```

SDK 自动将记录拆分为每批最多 1,000 条、每条消息不超过 8 MiB 的批次。已有 4 批未收到宿主确认时，SDK 暂停发送并等待确认。

新游标仅随最后一批发送。任务中断后，已发送的部分记录可能重复出现，可通过稳定 ID 识别。

处理函数共用一个事件循环。使用 `await asyncio.to_thread(...)` 将阻塞计算移至工作线程。取消时应继续抛出 `asyncio.CancelledError`。已发出的请求可能仍在执行，此时应停止请求后续页面和写入结果。

## 4. 配置下载计划 {#plan}

离线示例的 `resolve` 返回固定地址模板。若服务商提供多种图片尺寸，可将不同规格的可用链接随记录返回，由下载计划选择。以下为 Mapillary 的 `fetch.variants` 中 2048 规格的配置。

```json
{
  "id": "2048",
  "url": "{record.thumb_2048_url}",
  "width": "min(2048, record.width)",
  "height": "ceil(record.height * min(2048, record.width) / record.width)"
}
```

每条记录必须包含 `thumb_2048_url`、`width` 和 `height` 的实际值。仅在 `fields.json` 中声明字段无法满足下载要求。

完整的 `image-plan.json` 还定义其他尺寸、规格选择规则、缺失链接提示、重试策略及缩放、编码和输出路径。

**链接刷新。** Mapillary 下载图片遇到 401 或 403 时允许刷新一次。宿主调用 `source.refresh` 并传入 `keys`，插件根据稳定 ID 重新查询链接。以下响应包含一条更新记录和一条未找到的记录。

```json
{
  "records": [{
    "key": "cityphotos:13579",
    "fields": { "thumb_2048_url": "https://images.example.invalid/new/13579.jpg" }
  }],
  "failed": [{ "key": "cityphotos:24680", "reason": "not_found" }]
}
```

元数据接口返回鉴权错误时，应先检查凭据。仅在服务商支持链接刷新时声明 `expiringUrls: true`，并限制刷新次数。

## 5. 模拟请求失败和任务中断 {#errors}

`ctx.fetch` 会返回上游 HTTP 错误响应。普通查询可调用 `response.raise_for_status()`，由 SDK 分类错误并处理 `Retry-After`。核验令牌等场景可按第 2 步的方式分别处理状态码。

| 测试输入 | 预期行为 |
| --- | --- |
| 选区内没有记录 | 正常结束，摘要记录数为 0 |
| 接口 401 | 报告鉴权错误，不原样输出响应头 |
| 接口 429，带 `Retry-After: 2` | 报告 `rate_limited`，等待时间为 2,000 毫秒 |
| 服务端 500 或 503 | 报告上游错误，不得将查询失败标记为空结果 |
| 发送第 2 页时中断 | 续传完成后的记录键集合与完整运行一致 |
| 一条链接过期，另一条记录已删除 | 返回更新项和失败项，保留成功刷新的链接 |

使用[测试与排错](/plugins/test)中的场景文件模拟响应并验证协议调用。在授权范围内选取小区域试下载，核对地图位置、记录键、图片尺寸和文件名后，再准备[发布与收录](/plugins/publish)。
