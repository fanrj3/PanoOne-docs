<script setup>
import { withBase } from 'vitepress'
</script>

# Build a Python source plugin

This example simulates a paginated query using the four vertices of a rectangular region. The test runner stops the plugin after the second record, then resumes from the last cursor. The combined result should contain four records, with no omissions or duplicates. The example runs offline without an API key.

::: info Scope
The vertices mark the region boundary, not street imagery locations. The example requests no network access and uses the reserved invalid domain `example.invalid` in its download plan. To download actual images, see [Connect an imagery provider](/en/plugins/source).
:::

<a :href="withBase('/downloads/vertices.zip')" download>Download the Python source and test scenario (ZIP)</a>

## 1. Prepare the working directory {#setup}

Install Git, Node.js 24 or later, npm, and Python 3.12 or later. The Python SDK requires only the standard library. The commands below use PowerShell. Run all `node scripts/...` commands from the root of the [PanoOne repository](https://github.com/fanrj3/PanoOne).

```powershell
git clone https://github.com/fanrj3/PanoOne.git
cd PanoOne
npm ci --prefix service-runtime
python --version
$py = (Get-Command python).Source
New-Item -ItemType Directory -Path ../vertices
```

If you prepared the repository and dependencies in [Your first plugin](/en/plugins/first), enter the repository root and start at `python --version`. If `python` points to an older interpreter, set `$py` to the full path of the required interpreter.

**When using the ZIP archive**, skip the `New-Item` command above. Extract `vertices/` and `vertices.conformance.json` alongside `PanoOne/`. The archive includes the files for steps 2 through 4, so you can proceed directly to step 5.

The completed directory layout is shown below. Keep the test scenario `vertices.conformance.json` outside the plugin directory.

```text
workspace/
  PanoOne/
  vertices/
    plugin.json
    fields.json
    main.py
    panoone_sdk/
  vertices.conformance.json
```

## 2. Declare the source {#declaration}

Declare the `vertices` source in `../vertices/plugin.json`. It accepts a `Polygon` region, returns points with coordinates, and supports resuming from a cursor. Leave `files` empty until step 5 generates the file hashes.

<<< @/examples/vertices/plugin.json

Declare additional fields in `../vertices/fields.json`. The `sequence_id` field groups vertices on the same exterior ring.

<<< @/examples/vertices/fields.json

`example.vertices` is the plugin ID. The source namespace, `vertices`, must match the name in the activation event `onSource:vertices` and the `source` field in each record. Use your own publisher prefix and a distinct namespace when publishing.

## 3. Implement the entry point {#entry}

Place the following code in `../vertices/main.py`.

<<< @/examples/vertices/main.py

Running `main.py` directly may produce no terminal output. After registering handlers, `run_plugin` waits for a message from the host.

`discover` calls `outer_ring` to read the GeoJSON exterior ring. A closed polygon repeats its first coordinate at the end. The slice `[:-1]` removes that duplicate, leaving four vertices. This example handles only the exterior ring of a valid polygon. It ignores holes and does not support multipolygons.

For each vertex, `discover` calls `emit_records` and reports progress. The cursor points to the next vertex, so the record at index `0` carries the string cursor `"1"`.

Progress covers the entire region, while `summary.records` counts only records sent in the current call. After resuming from `"2"`, final progress is `4/4` and the summary count is `2`.

`resolve` returns a download plan template without initiating a download.

## 4. Test cancellation and resumption {#scenario}

Configure the rectangular region and test parameters in `../vertices.conformance.json`.

<<< @/examples/vertices.conformance.json

A normal query returns four vertices. The cancellation test inserts a 500 ms delay before each emission. The host requests cancellation after 100 ms to verify that the handler can stop while waiting. Remove `asyncio.sleep` when integrating a provider.

The resumption test stops the process after the second batch. On restart, the plugin should continue with the third vertex.

## 5. Bundle the SDK and run the checks {#sdk}

Before the first test, copy the SDK into the plugin directory so an independent installation can resolve the import.

```powershell
New-Item -ItemType Directory -Path ../vertices/panoone_sdk
Copy-Item ./sdk/python/src/panoone_sdk/*.py ../vertices/panoone_sdk/
```

After each plugin change, update the manifest before running the tests.

```powershell
node scripts/plugins/update-files.mjs ../vertices
node scripts/plugins/conformance.mjs ../vertices --python "$py" --scenario ../vertices.conformance.json
```

Compare your output with the expected results below. Timings vary by environment.

| Check | Expected result |
| --- | --- |
| `methods` | `source.discover:vertices` emits four records and `source.resolve:vertices` returns successfully |
| `cancellation` | The handler stops within two seconds of the cancellation request |
| `resume` | Resuming from `"2"` yields all four records with no duplicates |
| `protocol` | Every message conforms to PPP. The final report shows `conformance: passed` |

The test runner skips network and credential checks because the example declares neither. The command above checks the JSON structure of the download plan but skips `plans` unless a Rust validator is supplied.

If you built `panoon-tui.exe` for Windows, replace the path after `--plan-validator` with the path to your executable. The `plans` result should read `accepted by the Rust plan validator`. This check validates plan syntax without downloading images.

```powershell
node scripts/plugins/conformance.mjs ../vertices --python "$py" --scenario ../vertices.conformance.json --plan-validator ./src-tauri/target/release/panoon-tui.exe
```

## 6. Package and troubleshoot {#packaging}

```powershell
node scripts/plugins/pack.mjs ../vertices --out ../dist
```

The output file is `../dist/example.vertices-0.1.0-any.panoplugin`. This package is for local testing only. **Do not submit it directly to the plugin marketplace.**

| Symptom | Check |
| --- | --- |
| `ModuleNotFoundError: panoone_sdk` | Verify that `panoone_sdk/__init__.py` exists relative to `main.py` and that the package also contains `_http.py` |
| File hash mismatch | Rerun `update-files.mjs` after editing the entry point or copying the SDK |
| Task finishes before cancellation | Check that the command includes `--scenario` and that the handler reads `settings.delayMs` |
| Records missing after resumption | Verify that the last emitted cursor does not skip unsent records |

For an additional test, change the region to a closed pentagon and keep `killAfterBatches: 2`. A full run should emit five records. The resumed call should emit the remaining three. Continue with [Connect an imagery provider](/en/plugins/source).
