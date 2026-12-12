# Plugin architecture

PanoOne 0.7.0 separates image discovery from downloading. A source plugin queries the provider, converts results into PanoOne records, and supplies a download plan. PanoOne, the host, starts the plugin, receives records, and schedules downloads. Users can review locations before selecting images to download.

## Choose a plugin type {#types}

| Task | Manifest field | Example |
| --- | --- | --- |
| Add a calculation tool to a workflow | `contributes.tools` | [Your first Node.js plugin](/en/plugins/first) |
| Find images and capture times in a selected region | `contributes.sources` | [Offline Python source](/en/plugins/python) |
| Add network queries, authentication, and downloads | `sources[].capabilities` and `permissions` | [Connect an imagery provider](/en/plugins/source) |
| Process images after download | `contributes.postprocessors` | [GSV Depth](https://github.com/the-bluespace/panoone.gsv-depth) |

Both the Python and Node.js SDKs support tools and sources. Choose Python to reuse existing data processing scripts, or start with the Node.js example for a tool that only reads and writes JSON.

::: tip Version compatibility
The examples target PanoOne `0.7.0`, plugin API `0.1.0`, and manifest format `manifestVersion: 1`. Check the [version ranges in the manifest](/en/plugins/manifest) before upgrading the SDK.
:::

## Source lifecycle {#lifecycle}

The `vertices` source illustrates the sequence of host calls.

1. The host reads `plugin.json` to check the plugin ID, runtime, compatible versions, permissions, and source namespace. The package must pass file hash verification.
2. On `onSource:vertices`, the host runs the file specified by `runtime.entry` and sends configuration via `initialize`. The SDK handles the handshake. Handlers access the context through `ctx.plugin`.
3. The host calls `source.discover` with the selected `region` and `settings`. The plugin streams batches of records, reports progress separately, and returns a summary when finished.
4. After the user selects records, the host calls `source.resolve` for plan templates and passes them to the download engine. The offline example only returns a template. Downloading actual images requires a provider integration.
5. When the user cancels a task, the SDK notifies the handler to stop. The host sends `shutdown` and `exit` to close the plugin. To support resuming, the plugin must recover its position after a restart.

## Package contents {#files}

| File | Purpose | Common issue |
| --- | --- | --- |
| `plugin.json` | Declares identity, permissions, capabilities, and SHA-256 file hashes | `files` was not updated after a code change |
| `main.py` or `main.mjs` | Registers handlers | Method names do not match the manifest |
| SDK and runtime dependencies | Resolve imports from a standalone installation | Modules can only be found in the main repository |
| Declaration files such as `fields.json` | Describe source fields and optional settings | A file referenced in the manifest is missing |

Stage only runtime files in an empty directory before generating the manifest and building the package. Exclude test scenarios, caches, build output, and local credentials.

## Protocol and network access {#permissions}

The PanoOne Plugin Protocol (PPP) carries JSON-RPC 2.0 messages over standard input and output, one message per line. The SDK manages message IDs, progress notifications, cancellation requests, and batch acknowledgments.

**Do not print plain text before the SDK takes control of standard output.** The host may parse a startup banner or debug message as protocol data, causing the handshake to fail.

Prefer the host gateway for network requests. Declare domains and credential IDs in the manifest and specify injection templates through the SDK. Logs may include task stages, status codes, and batch counts. Omit tokens, complete signed URLs, and raw response bodies. Plugins run locally, so verify the publisher and code origin before installation.

## Reference implementations {#references}

- [Mapillary](https://github.com/the-bluespace/panoone.mapillary) ships with PanoOne. Its implementation covers credential checks, imagery queries, image size selection, and URL refresh.
- [Google Street View](https://github.com/the-bluespace/panoone.gsv) is available from the plugin marketplace. See its implementation for processing tiled imagery.
- In the [PanoOne repository](https://github.com/fanrj3/PanoOne), `schemas/` defines manifests, protocol messages, records, and download plans. Both SDKs are in `sdk/`. Test and packaging scripts are in `scripts/plugins/`.
- The marketplace reads entries from the [plugin index](https://github.com/the-bluespace/panoone-plugin-index). See [Publish and list a plugin](/en/plugins/publish) for instructions on uploading a release asset and submitting an index entry.

Start with one offline method. Run the [conformance tests](/en/plugins/test) to verify the handshake, inputs, outputs, and error handling before adding network access, credentials, or external dependencies.
