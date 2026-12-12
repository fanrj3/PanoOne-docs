---
description: Build a PanoOne plugin in Node.js that converts longitude and latitude to a GeoJSON Point, then verify the tool call.
---

<script setup>
import { withBase } from 'vitepress'
</script>

# Build your first plugin: GeoJSON point

This plugin converts coordinates to a GeoJSON Point locally. It requires neither a map account nor a street imagery project. For the input `{"lon":121.47,"lat":31.23}`, the expected result is:

```json
{"type":"Point","coordinates":[121.47,31.23]}
```

<a :href="withBase('/downloads/hello-tool.zip')" download>Example source (ZIP)</a> · <a :href="withBase('/downloads/example.point-0.1.0-any.panoplugin')" download>Plugin package</a> · <a :href="withBase('/downloads/example.point-0.1.0-any.panoplugin.sha256')" download>Checksum file</a>

::: tip Install the example package
Keep the package and checksum file in the same directory and follow the [local installation steps](/en/plugins/test#local-install). The example is unsigned. Review its source before installing it. The plugin appears in the installed list and exposes a callable tool without adding a map button.
:::

## 1. Set up the development environment {#setup}

Install Git, npm, and Node.js 24 or later. Extract the example source into an empty directory. Open PowerShell or a Unix shell in the parent directory of `hello-tool/` and run:

```sh
node --version
git clone https://github.com/fanrj3/PanoOne.git
git -C PanoOne checkout --detach e8da018994c91003f0ea3ead5bd1a28635e4bafa
npm ci --prefix PanoOne/service-runtime
cd hello-tool
```

The example uses a [PanoOne 0.7.0 development snapshot](https://github.com/fanrj3/PanoOne/tree/e8da018994c91003f0ea3ead5bd1a28635e4bafa). Only the dependencies for testing and packaging are required. You do not need to compile the desktop app. The scripts look for the source in `../PanoOne`, so keep the two directories at the same level.

```text
workspace/
├── PanoOne/
└── hello-tool/              # Run the remaining commands here
    ├── plugin/              # Only this directory is packaged
    │   ├── plugin.json
    │   ├── tools.json
    │   ├── main.mjs
    │   └── sdk/index.mjs
    ├── prepare.mjs
    ├── scenario.json
    └── smoke.test.mjs
```

The downloaded source includes the SDK. To write the plugin from scratch, rename `plugin/` to `reference/` inside `hello-tool/` and run `node prepare.mjs`. The script creates `plugin/sdk/` and copies the SDK entry file from the adjacent PanoOne source directory.

## 2. Write the plugin manifest {#manifest}

Open or create `plugin/plugin.json`. PanoOne identifies the plugin by its ID, `example.point`. When a client calls the `point.geojson` tool, the host uses `runtime.entry` to launch `main.mjs`.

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

For a new manifest, set `files` to `{}`. Step 5 generates a hash for each file. Keep the three existing hashes if you are using the downloaded example. For other fields, see [Plugin manifest and permissions](/en/plugins/manifest).

## 3. Declare the input parameters {#inputs}

In `plugin/tools.json`, add one array element per tool. The `lon` and `lat` fields take WGS84 longitude and latitude in decimal degrees. Convert projected coordinates or degrees, minutes, and seconds before calling the tool.

<<< @/examples/hello-tool/plugin/tools.json

The `required` array makes both coordinates mandatory. Setting `additionalProperties` to `false` excludes extra fields. The plugin must also validate its input because clients may skip schema validation.

## 4. Implement the conversion {#implementation}

Add the following code to `plugin/main.mjs`. The relative import `./sdk/index.mjs` loads the bundled SDK without relying on paths on the development machine.

<<< @/examples/hello-tool/plugin/main.mjs{js}

When the handler receives `tool.call`, it checks that `name` is `point.geojson` and reads the coordinates from `arguments`.

- `Number.isFinite` accepts the number `0` and rejects the string `"0"`. A check such as `if (!lon)` would incorrectly reject points on the prime meridian.
- GeoJSON stores **longitude first, latitude second**. Reversing the example coordinates produces a latitude of `121.47`, outside the valid range.
- Text clients can display `content`. Programs can read the point directly from `structuredContent` without parsing a string.

## 5. Verify the tool call {#verification}

The conformance runner uses `scenario.json` to construct a request. This file sits alongside `plugin/` and is excluded from the package.

<<< @/examples/hello-tool/scenario.json

Run the following commands in `hello-tool/` to update the manifest hashes, start the plugin, and send the test request:

```sh
node ../PanoOne/scripts/plugins/update-files.mjs plugin
node ../PanoOne/scripts/plugins/conformance.mjs plugin --scenario scenario.json
```

Look for `tool.call:point.geojson: answered` and a final line of `conformance: passed`. These indicate that the plugin started and responded according to the protocol. The report does not print the coordinates. See [Package and test a plugin](/en/plugins/test) to verify the returned point and test invalid inputs.

::: details Test boundary values
Set the arguments in `scenario.json` to `{"lon":0,"lat":0}` and rerun the second command. The test should pass. Change the latitude to `91` and rerun the test. Expect an `invalid_coordinates` error.

Restore the original arguments when finished. Editing the scenario alone does not require regenerating plugin hashes.
:::
