---
description: Build a .panoplugin package, install it in a temporary directory, and verify the returned coordinates with the PanoOne plugin host.
---

<script setup>
import { withBase } from 'vitepress'
</script>

# Package and test a plugin

Run the protocol checks against the source directory, then install and call the packaged plugin in a temporary directory. This verifies that the package includes the SDK and other runtime dependencies.

Use the directory layout from [Build your first plugin](/en/plugins/first). Run the commands in `hello-tool/` with the PanoOne source at `../PanoOne/`.

## 1. Verify the plugin files {#files}

Keep only the manifest, entry file, tool declarations, and runtime dependencies in `plugin/`. Before updating the manifest, remove `.env`, test data, and old packages. Check that the remaining files contain no access tokens.

```sh
node ../PanoOne/scripts/plugins/update-files.mjs plugin
node ../PanoOne/scripts/plugins/update-files.mjs plugin --check
```

The first command updates `files` in `plugin.json`. The second uses `--check` to verify the manifest without modifying files. A successful exit with no output usually means the manifest matches the files. In continuous integration, run only the second command. It returns a nonzero exit code on a mismatch.

## 2. Run the protocol checks {#protocol}

The runner starts the plugin on this computer. Run it only on code you trust.

```sh
node ../PanoOne/scripts/plugins/conformance.mjs plugin --scenario scenario.json --json report.json
```

The terminal displays a summary. The runner writes detailed results to `report.json`.

| Check | What it verifies |
| --- | --- |
| `package` | Manifest, file hashes, and version compatibility |
| `handshake` | Whether the SDK responds to initialization |
| `methods` | Whether `tool.call:point.geojson` accepts the scenario input and returns a result |
| `protocol` | Whether messages conform to the protocol |

A successful run ends with `conformance: passed`. The runner skips network and resume checks for this short, offline operation. Add the appropriate [test scenarios](https://github.com/fanrj3/PanoOne/blob/main/service-runtime/plugins/README.md) when introducing network access or long-running tasks.

## 3. Build the package {#package}

```sh
node ../PanoOne/scripts/plugins/pack.mjs plugin --out dist
```

The `dist/` directory should contain two files:

```text
dist/
├── example.point-0.1.0-any.panoplugin
└── example.point-0.1.0-any.panoplugin.sha256
```

Keep both files in the same directory without compressing them into a ZIP. The message `(not signed)` indicates that the example is unsigned. The `.sha256` file verifies package integrity but cannot establish the publisher's identity.

## 4. Test installation and invocation {#verify}

```sh
node smoke.test.mjs
```

The script uses `PluginInstaller` to check the package in `dist/`, verify the plugin ID and permissions, and install the package in a temporary directory. It then calls the tool through `PluginHost`. The script removes the temporary directory after the test without affecting plugins installed in the desktop app.

Expect coordinates of `[121.47,31.23]` and a failure count of `0`. Output formatting may vary by Node.js version.

```text
{"type":"Point","coordinates":[121.47,31.23]}
✔ install and call example.point
ℹ pass 1
ℹ fail 0
```

The report shows `pass 1` because `smoke.test.mjs` groups several assertions in one test.

| Input | Expected result |
| --- | --- |
| `{"lon":0,"lat":0}` | Returns `[0,0]`. Zero is valid. |
| `{"lon":-180,"lat":90}` | Accepts both boundary values. |
| `{"lon":181,"lat":0}` | Returns `invalid_coordinates`. |
| `{"lon":"0","lat":0}` | Rejects a numeric string. |
| Unknown tool name | Returns the error category `unsupported`. |

::: details Run from the documentation repository
If the documentation repository and `PanoOne/` share a parent directory, run these commands from `examples/hello-tool/` in the documentation repository. Both `prepare.mjs` and `smoke.test.mjs` take the main repository path as their first argument. The second argument to `smoke.test.mjs` specifies the package directory.

```sh
node prepare.mjs ../../../PanoOne
node ../../../PanoOne/scripts/plugins/update-files.mjs plugin
node ../../../PanoOne/scripts/plugins/pack.mjs plugin --out dist
node smoke.test.mjs ../../../PanoOne dist
```
:::

## Install in the desktop app {#local-install}

1. Keep the `.panoplugin` file and its matching `.sha256` file in the same directory. You can also download the <a :href="withBase('/downloads/example.point-0.1.0-any.panoplugin')" download>example package</a> and <a :href="withBase('/downloads/example.point-0.1.0-any.panoplugin.sha256')" download>checksum file</a>.
2. Open **Plugins → Manage → Install a plugin**, select **Choose file**, and open the `.panoplugin` file.
3. Select **Check package**. Verify the source, plugin ID `example.point`, and version `0.1.0`. This example uses only the default scoped file access. It requests no network or secret access.
4. Install the plugin only if you trust the source. Find **GeoJSON point** under **Installed plugins**. You can disable or uninstall it there.

Installation does not run the conversion. Use `node smoke.test.mjs` to verify the result.

## Troubleshooting {#troubleshooting}

| Symptom | Resolution |
| --- | --- |
| `Cannot find package 'ajv'` | Run `npm ci --prefix ../PanoOne/service-runtime` from `hello-tool/`. |
| Missing `./sdk/index.mjs` | Run `node prepare.mjs`, update the file hashes, and rebuild the package. |
| `file_hash` or `file_missing` | Check for deleted files, content changes, or different line endings before updating the manifest. |
| `file_undeclared` | Remove unrelated files. Confirm the remaining files can be published, then update the manifest. |
| `invalid_coordinates` | Pass `--scenario scenario.json` and check that `lon` and `lat` are numbers within the valid ranges. |
| `incompatible` | Compare the required PanoOne version, plugin API, and platform with the local environment. Verify compatibility before changing the manifest. |
| Code changes have no effect | The test reads the package in `dist/`. Update the file hashes and rebuild the package. |

For distribution instructions, see [Publish on GitHub and submit to the marketplace](/en/plugins/publish).
