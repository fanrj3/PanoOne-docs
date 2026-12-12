# Install plugins from the marketplace

PanoOne includes **Mapillary**. [Configure an access token](/en/guide/settings#token) before using it. **Google Street View** (GSV) is the first recommended plugin in the marketplace and requires a separate installation.

<Photo src="/images/market-en.png" alt="Google Street View listed first in the marketplace with its source repository below the name" :width="1280" :height="760" />

## Install Google Street View {#gsv}

1. Open **Plugins → Marketplace** and select **Google Street View**, or search for `panoone.gsv`.
2. Follow the source link and verify that it points to [the-bluespace/panoone.gsv](https://github.com/the-bluespace/panoone.gsv). The separate Street View depth plugin processes depth data and does not add GSV as a source.
3. Select the install button. After PanoOne downloads and checks the package, review the publisher, version, permissions, and data source terms in the confirmation dialog. Select **Install** to accept or **Don’t install** to decline.
4. Under **Manage → Installed plugins**, verify that GSV is enabled. Return to **Collect metadata**, create a batch, and confirm that Google Street View appears in the **Source** list.

If you close the confirmation dialog, open **Waiting for you** to review pending requests. Check the requester before approving a request. Other sessions can submit requests to the same list.

## Plugins and repositories {#sources}

| Plugin and GitHub repository | Purpose | Availability |
| --- | --- | --- |
| [Google Street View](https://github.com/the-bluespace/panoone.gsv) | Collect Google Street View panorama metadata | Optional |
| [Mapillary](https://github.com/the-bluespace/panoone.mapillary) | Collect Mapillary image metadata | Bundled |
| [Street View depth](https://github.com/the-bluespace/panoone.gsv-depth) | Process Street View depth data | Optional |
| [AutoRemote](https://github.com/the-bluespace/panoone.autoremote) | Transfer downloaded images to an SSH server and verify them | Optional |
| [Core operations](https://github.com/the-bluespace/panoone.ops-core) | Deduplicate and sample metadata | Included in the engine |

The marketplace reads repository names, versions, and package hashes from the [PanoOne Plugin Index](https://github.com/the-bluespace/panoone-plugin-index). A bundled catalog may remain visible offline. Plugin packages still require a separate download.

## Install a specific version or a local file {#install}

Under **Manage → Install a plugin**, enter the following source for GSV 0.1.0. Omit `@v0.1.0` to request the latest release.

```text
github:the-bluespace/panoone.gsv@v0.1.0
```

For a local installation, select **Choose file** and open a `.panoplugin` file from a trusted release page. GitHub's automatically generated source ZIP cannot be installed directly.

After entering a source or selecting a file, select **Check package**, review the details, and confirm installation.

::: warning Package verification
For marketplace installations, PanoOne checks the plugin ID, version, and SHA-256 package hash. If any value differs, stop the installation, refresh the index, and contact the maintainer. A matching hash confirms only that the file matches the index entry. It cannot replace a publisher signature or a code security review.
:::

## Disable or uninstall a plugin {#remove}

Under **Installed plugins**, select **Disable**. PanoOne waits for active calls to finish and keeps the files and settings. Select **Enable** to use the plugin again.

Select **Uninstall** to remove a plugin you installed. You will need the package again to reinstall it.
