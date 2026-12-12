# Connect an imagery provider

Start with the [region vertices example](/en/plugins/python). Replace vertex generation with a provider query for imagery metadata in the selected region. Keep the progress notifications and batch delivery. The provider's pagination API determines how the plugin can resume an interrupted query.

The snippets below use the [Mapillary plugin](https://github.com/the-bluespace/panoone.mapillary) as a reference. The full implementation is in `plugins/panoone.mapillary/` in the main PanoOne repository. For other providers, use authorized endpoints and domains and follow the provider's authentication requirements.

## 1. Declare source capabilities {#capabilities}

Set `contributes.sources[].capabilities` according to the operations the provider supports. Implement the corresponding protocol method for each declaration.

| Manifest field | Required method | Inputs and outputs |
| --- | --- | --- |
| `discover` | `source.discover` | Accept a region, settings, and an optional cursor. Stream records and return a summary. |
| `estimate: true` | `source.estimate` | Estimate the workload from the region and settings. |
| `import.formats` | `source.import` | Import the specified formats and stream records. |
| `ids: { "lookup": false }` | `source.parseIds` | Parse multiline text and return `ids` and `invalid`. |
| `ids: { "lookup": true }` | Also implement `source.lookup` | Query metadata by ID. |
| `acquire.strategies` | `source.resolve` | Return plan templates for the requested assets and download settings. |
| `acquire.expiringUrls: true` | Also implement `source.refresh` | Refresh temporary URLs using stable record keys. |
| Top-level `credentials` | `source.checkCredential` | Validate the requested credential and return its status. |

Every source must declare `geometry`, `assets`, and `acquire` and provide a `fields` file. Configure the other fields according to the provider API.

- If IDs follow a fixed format but the provider does not support lookup by ID, set `ids.lookup: false` and implement parsing only. Omit `ids` if the source does not accept ID input.
- Set `discover.resume: "none"` if the provider cannot reliably resume a query. Using the number of records received as a page offset can skip records when the dataset changes.

Assign a distinct `namespace` to each new source. The `legacyProvider` field is reserved for bundled plugins that support older projects.

## 2. Configure network access and credentials {#credentials}

Mapillary declares `accessToken` in `credentials`. The gateway may inject credentials listed in `secrets.inject` into requests. The `network.hosts` list restricts which domains it can access.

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

Declare only the required domains and credentials. The API and image CDN may use different domains. Image downloads typically do not require the API authorization header. Never store tokens in `plugin.json` or include them in URLs.

The following handler validates the token using the Mapillary user information endpoint.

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

Add `"source.checkCredential": check_credential` to `run_plugin(methods=...)`. Pass the double braces in the authorization header template to the gateway unchanged. Do not format the template as a Python f-string.

If a service failure prevents validation, return `unknown` to avoid incorrectly reporting an invalid token.

## 3. Convert query results into records {#records}

The following example shows a single point returned by the provider.

```json
{
  "id": "13579",
  "geometry": { "type": "Point", "coordinates": [121.48, 31.23] },
  "captured_at": 1704067200000,
  "sequence": "A12"
}
```

The conversion function for the sample `cityphotos` source assumes WGS84 coordinates and timestamps in milliseconds.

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

This record has the key `cityphotos:13579`. Use a stable provider identifier for `id`. Avoid page offsets and temporary image URLs.

Coordinates are ordered longitude first, latitude second. Set `captured_at` to UTC epoch milliseconds. Leave it null if the capture date is only known to the month. Keep additional fields at the same level as standard fields and declare them in `fields.json`.

### Pagination and cursor updates {#pagination}

Implement `make_query_url(region, cursor)` to encode the region and cursor according to the provider's API. The example assumes the response contains `items` and `next_cursor`.

If the provider only accepts bounding boxes, filter out points outside the polygon and inside any holes before emitting records.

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

The SDK splits records into batches of up to 1,000 records and limits each message to 8 MiB. Once four batches are awaiting acknowledgment, the SDK pauses until the host responds.

Only the final batch carries the new cursor. After an interruption, some records may be sent again. Identify duplicates by their stable IDs.

Handlers share one event loop. Move blocking operations to a worker thread with `await asyncio.to_thread(...)`. Propagate `asyncio.CancelledError` on cancellation. Requests already in flight may continue, but the handler must stop requesting pages and writing results.

## 4. Configure the download plan {#plan}

The offline `resolve` handler returns a fixed URL template. If the provider offers multiple image sizes, include the available URLs in each record and let the plan select a size. The following entry from Mapillary's `fetch.variants` configures the 2048 variant.

```json
{
  "id": "2048",
  "url": "{record.thumb_2048_url}",
  "width": "min(2048, record.width)",
  "height": "ceil(record.height * min(2048, record.width) / record.width)"
}
```

Each record must contain values for `thumb_2048_url`, `width`, and `height`. Declaring those fields in `fields.json` alone does not provide the data required for this download rule.

The complete `image-plan.json` also defines other sizes, selection rules, missing URL messages, retries, resizing, encoding, and output paths.

**URL refresh.** Mapillary permits one refresh when an image download returns 401 or 403. The host calls `source.refresh` with `keys`, and the plugin queries the provider for new URLs by stable ID. The following response contains one updated record and one missing record.

```json
{
  "records": [{
    "key": "cityphotos:13579",
    "fields": { "thumb_2048_url": "https://images.example.invalid/new/13579.jpg" }
  }],
  "failed": [{ "key": "cityphotos:24680", "reason": "not_found" }]
}
```

If the metadata endpoint returns an authentication error, check the credentials first. Declare `expiringUrls: true` only when the provider supports URL refresh, and limit the number of refresh attempts.

## 5. Simulate request failures and interruptions {#errors}

`ctx.fetch` returns HTTP error responses from the provider. For standard queries, call `response.raise_for_status()` to let the SDK classify errors and handle `Retry-After`. For credential checks, handle status codes individually as in step 2.

| Test case | Expected behavior |
| --- | --- |
| No records in the region | Complete successfully with a summary count of 0. |
| HTTP 401 | Report an authentication error without logging raw response headers. |
| HTTP 429 with `Retry-After: 2` | Report `rate_limited` with a delay of 2,000 ms. |
| HTTP 500 or 503 | Report a provider error rather than a successful empty result. |
| Interrupted while sending page 2 | The set of record keys after resuming matches that of an uninterrupted run. |
| One URL expired and another record was deleted | Return the updated record and the failed item separately, retaining the refreshed URL. |

Use the scenario files in [Testing and troubleshooting](/en/plugins/test) to simulate responses and verify protocol calls. Test a small download within an authorized region. Check the map locations, record keys, image dimensions, and file names before [publishing and listing the plugin](/en/plugins/publish).
