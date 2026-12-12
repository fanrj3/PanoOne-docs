---
description: Publish a PanoOne plugin on GitHub, verify installation, and submit a marketplace listing.
---

<script setup>
import { withBase } from 'vitepress'
</script>

# Publish a plugin and list it in the marketplace

Once you publish a GitHub Release, users can install the plugin from its repository. To make it discoverable in the marketplace, submit a listing to the [plugin index](https://github.com/the-bluespace/panoone-plugin-index).

The examples use the repository `myteam/geo-point`, plugin ID `myteam.point`, and version `0.1.0`. Substitute your own values before publishing.

## 1. Prepare the package {#package}

1. In `plugin/plugin.json`, set `publisher` to `myteam` and `id` to `myteam.point`. Verify the display name, version, license, supported platforms, and permissions.
2. Update the package filename, plugin ID, and permission assertions in `smoke.test.mjs`.
3. Document compatible PanoOne versions, installation and removal instructions, and sample input and output in the README. For plugins that access the network, list the hosts contacted, the data read or uploaded, and how credentials are used.
4. Remove unrelated files from `plugin/`. Follow [Testing and packaging](/en/plugins/test) to update the file hashes and run the conformance test.

### Sign the manifest (optional) {#sign}

For Minisign, copy the Base64 public key line from the public key file into `publisherKey` in the manifest. Keep the private key outside the repository. Run these commands from `hello-tool/` to update file hashes, sign the manifest, build the package, and test installation.

```sh
node ../PanoOne/scripts/plugins/update-files.mjs plugin
minisign -Sm plugin/plugin.json
node ../PanoOne/scripts/plugins/pack.mjs plugin --out dist
node smoke.test.mjs
```

The signature file is `plugin.json.minisig`. Any change to the manifest, including line endings, requires a new signature and a new build.

For an unsigned release, omit `publisherKey` and skip the `minisign` command. PanoOne displays an unsigned package warning during installation.

## 2. Publish on GitHub {#release}

Commit the source used for the build to the public repository. Tag that commit `v0.1.0` and create a GitHub Release for the tag.

Upload both files from `dist/` as separate assets. Keep the generated filenames. PanoOne cannot install the source archives GitHub generates automatically.

```text
myteam.point-0.1.0-any.panoplugin
myteam.point-0.1.0-any.panoplugin.sha256
```

For platform-specific builds, include the runtime files for each target. Specify the platform when packaging, for example `--platform win32-x64`, and verify each build. Publish a stable release, not a draft or prerelease.

### Verify installation {#verify}

In PanoOne, open **Plugins → Manage → Install a plugin**. Enter the following source and select **Check package**.

```text
github:myteam/geo-point@v0.1.0
```

Verify that the installer shows `myteam.point` and version `0.1.0`. Review the permissions and test the installation. Repeat the check with `github:myteam/geo-point` to verify that PanoOne can find the latest stable release.

If PanoOne cannot find the package, confirm that the repository is public, the tag includes the `v` prefix, and both files appear under **Assets** for that release.

## 3. Calculate the manifest hash {#hash}

The index field **`packageHash`** is the SHA-256 digest of the exact bytes of `plugin.json` inside the published package. The accompanying `.sha256` file contains a different digest.

| Field or file | SHA-256 input |
| --- | --- |
| `files` in `plugin.json` | Each runtime file, hashed individually |
| `.panoplugin.sha256` | The entire compressed package |
| `packageHash` in the index | The extracted `plugin.json` file |

If the local manifest has not changed since packaging, run this command from `hello-tool/`.

```sh
node -e "console.log(require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync('plugin/plugin.json')).digest('hex'))"
```

The output contains 64 lowercase hexadecimal characters. For builds produced on a different machine, extract `plugin.json` from the published package and substitute its path in the command. Do not reformat or reserialize the JSON. Whitespace and line endings affect the hash.

::: details Sample plugin checksum
The `packageHash` for the downloadable `example.point` plugin is `b5b8040530a6735c40dca61d3a832e8410a76b8376246790490afc0cd01c8e5d`. This differs from the <a :href="withBase('/downloads/example.point-0.1.0-any.panoplugin.sha256')" download>package checksum</a>. Recalculate the manifest hash after changing the publisher or code.
:::

## 4. Submit a marketplace listing {#index}

On your own branch, edit [index.json](https://github.com/the-bluespace/panoone-plugin-index/blob/main/index.json) in [the-bluespace/panoone-plugin-index](https://github.com/the-bluespace/panoone-plugin-index).

For a new plugin, verify that its ID is unique and append an entry to the `plugins` array. For an existing listing, edit its entry. Replace `REPLACE_WITH_MANIFEST_SHA256` with the digest from the previous step.

```json
{
  "id": "myteam.point",
  "repository": "myteam/geo-point",
  "version": "0.1.0",
  "category": "other",
  "name": {
    "en": "GeoJSON point",
    "zh-CN": "经纬度转 GeoJSON"
  },
  "description": {
    "en": "Convert WGS84 coordinates to a GeoJSON Point offline.",
    "zh-CN": "离线校验 WGS84 经纬度并返回 GeoJSON 点。"
  },
  "packageHash": "REPLACE_WITH_MANIFEST_SHA256"
}
```

- Set `repository` to `owner/repository`. Omit the `github:` prefix, URL, and tag.
- Set `category` to `source`, `processing`, `transfer`, or `other`.
- Include English values for the name and description as a fallback for other locales.

In the pull request, link the stable release and document supported platforms, permissions, data handling, and the results of conformance and installation tests. Users must still approve permissions when installing a listed plugin.

## 5. Publish updates {#update}

To release `0.1.1`, keep the plugin ID and update the version in the manifest and tests. Run the tests again and rebuild the package. For signed releases, sign the updated manifest before packaging.

After verifying installation, publish `v0.1.1` and update both `version` and `packageHash` in the index. Keep the old assets intact because existing installations may reference the original manifest hash.
