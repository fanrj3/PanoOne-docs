---
description: Collect street imagery metadata for a Manhattan block, remove duplicate IDs, and download a sample of five images.
---

<script setup>
import { ref } from 'vue'
import { withBase } from 'vitepress'
const gsv = ref(false)
</script>

# Your first street imagery project

Collect metadata for a block near Times Square in Manhattan, remove duplicate image IDs, and download a random sample of **five images**.

<Photo src="/images/block-en.png" alt="Sample area in Manhattan, approximately 0.11 km²" :width="1280" :height="760" />

## 1. Create a project {#create}

Open [PanoOne desktop](/en/guide/install) and select **New project**. Create an empty folder named **Manhattan** and select it. The project name appears under **Workspace** in the lower left.

If you already have a list of image IDs, skip collection and processing and [download from an external list](/en/guide/download#external).

## 2. Select a source {#source}

Open **Collect metadata**. Under **Collection settings**, select **New metadata batch** and configure one of the following sources.

<div class="source-picker" role="group" aria-label="Image source">
  <button :aria-pressed="!gsv" @click="gsv = false">Mapillary</button>
  <button :aria-pressed="gsv" @click="gsv = true">Google Street View</button>
</div>

<div class="source-steps" aria-live="polite">
  <p v-show="!gsv">PanoOne includes Mapillary. Select it under <strong>Source</strong>, enter your <a :href="withBase('/en/guide/settings#token')">Mapillary access token</a>, and select <strong>Save token</strong>.</p>
  <p v-show="gsv">Google Street View (GSV) requires a separate plugin. Open <strong>Plugins → <a :href="withBase('/en/guide/marketplace')">Marketplace</a></strong> and install Google Street View, the first recommended plugin. Enable it, return to <strong>Collect metadata</strong>, and select it under <strong>Source</strong>.</p>
</div>

## 3. Import the area and collect metadata {#collect}

1. <a :href="withBase('/downloads/manhattan.json')" download>Download the Manhattan boundary file (JSON)</a>.
2. Select **Area files → Open area JSON** and import the file. Select **Fit to extent** and compare the selected area with the screenshot above.
3. Select **Collect new batch**. When collection finishes, check the record count and select **Process this result**.

Collection retrieves metadata such as image IDs and locations. It does not download image files. If fewer than five records are available, check for collection errors. If there are no errors, [expand the area](/en/guide/collection) and collect a new batch.

## 4. Remove duplicates and sample records {#sample}

1. In **Process metadata**, select the batch you just collected.
2. Add **Deduplicate image IDs**, then **Sample a count**. Set the count to `5`. Apply any [filters for year or image type](/en/guide/processing) before sampling.
3. Select **Preview complete flow** and verify that the output contains five records. Name the result **5-image sample** and select **Process and save result**.

## 5. Download images {#download}

Open **Download images**. Verify that **Input and source** shows **5-image sample**. If the original batch is selected, return to **Process metadata** and select the saved result to avoid downloading the entire batch.

Select the **Balanced** profile and check the destination under **Review before starting**. Select **This device only**, then **Start download**. When the job finishes, select **Open output folder** to inspect the images.

For partial failures, review **Download errors**. Once you resolve the issue, [retry failed images](/en/guide/download) without collecting metadata again.

## Related tasks {#related}

- [Reuse projects and batches](/en/guide/project)
- [Configure LAN nodes](/en/guide/nodes)
- [Check job status with Agent](/en/guide/agent)
- [Build a tool plugin](/en/plugins/first) or [implement a Python data source](/en/plugins/python)
