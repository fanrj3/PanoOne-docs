# Frequently asked questions

## Why is indexing taking so long? {#indexing}

The first time you open a project, PanoOne reads the collected records and builds an index for metadata queries. Larger datasets generally take longer. Check the current stage in the startup window.

If the path no longer exists, select **Choose another project** and locate the moved `.pano` file. Creating an empty project with the same name will not restore the original records.

## Why can't I start collection after defining an area? {#collection}

After entering coordinates or JSON, select **Apply rectangle** or **Apply area JSON**. Verify that the area is greater than zero and that you have selected an available source.

If both collection and processing are locked, check whether this computer is contributing bandwidth to another controller. See [how to disconnect a worker node](/en/guide/nodes).

## Why do I see points but no images after collection? {#metadata}

Collection saves image records only. Select **Process this result** and sample a few records, or select **Skip processing and download**. Start the task in **Download images**. For a first test, [download five images](/en/guide/processing).

## Why is Google Street View missing from the source list? {#gsv}

Install Google Street View (GSV) from the [plugin marketplace](/en/guide/marketplace). After downloading the package, approve any pending installation request under **Waiting for you**. Check that GSV is enabled under **Installed plugins**. Installing only the Street View depth plugin does not add GSV as a source.

## Why did the same area return no records? {#empty}

If the request failed, check the network, proxy, and [Mapillary token](/en/guide/settings#token). If it succeeded but returned no records, verify the map location, source coverage, and filters.

Create a new batch with the original area and change one condition at a time to compare results.

## Why did processing return too few records or none at all? {#processing}

Check whether the input is the original batch or a previous processing result. Switch to the original batch and preview each step in order to identify where the record count drops.

When filtering by year, check for missing capture dates. After deduplicating by image ID, keep the sample size within the remaining record count.

## Why does the completed download count differ from the number of local images? {#files}

Confirm that you are viewing the current task's output directory. Check the **Existing** and **Download failed** counts. If this computer is contributing bandwidth as a worker node, the controller stores the images.

If an output manifest is available, use [Verify output](/en/guide/download) to identify missing or damaged files.

## Why does the update check report no releases? {#updates}

**About → Check for updates** queries [fanrj3/PanoOne Releases](https://github.com/fanrj3/PanoOne/releases). New commits may exist even when no stable release is available.

If the connection fails or times out, open the release page in a browser, then check the app's connection under **Preferences → Advanced and diagnostics → Network proxy**. The plugin marketplace index and PanoOne update independently.

## What should I include in a bug report? {#diagnostics}

1. Under **About**, select **Copy version information**. Include your operating system, data source, the step that failed, and the expected result.
2. Copy the task error or select **Open diagnostics** and copy the summary from **Activity**. If the issue is reproducible, include the shortest steps that trigger it.
3. Before sharing a diagnostic package, remove tokens, pairing codes, private directory paths, sensitive coordinates, and images unsuitable for public distribution. Submit the report to [PanoOne Issues](https://github.com/fanrj3/PanoOne/issues).
