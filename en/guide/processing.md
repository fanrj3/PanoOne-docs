# Process metadata

To select five distinct images from **Manhattan Mapillary**, remove duplicate image IDs before sampling. Sampling first can leave fewer than five images after deduplication.

## Select five images {#sample}

1. Go to **Process metadata → Choose input data** and select the original **Manhattan Mapillary** batch. Check the source and record count. The batch must contain at least five distinct image IDs.
2. Under **Configure processing steps**, choose **Deduplicate image IDs** and select **Add step**.
3. Add **Random sampling**, select sampling by count, and enter `5`. To reproduce the sample, set the random seed to `42` and keep the input data and step order unchanged.
4. Select **Preview complete flow**. If fewer than five records remain after deduplication, reduce the sample size or choose a larger batch.
5. Enter **5-image sample** as the result name and select **Process and save result**. Open [Download images](/en/guide/download) and verify that **5-image sample** is the selected input.

To download the entire batch, select **Skip processing and download**. To standardize field formats only, leave the step list empty and select **Normalize and save result**.

## Adjust filters {#filters}

| Goal | Step order | Check |
| --- | --- | --- |
| Images from a specific year | Filter years → Deduplicate image IDs → Random sampling | The original records include capture dates. |
| Panoramas | Filter image type → Random sampling | The preview excludes perspective images. |
| A subset of an existing sample | Choose a saved result as input, then add steps. | The input count matches the previous output count. |

Each step processes only the records retained by the previous step. If the preview is empty, remove the last step and preview again. Repeat until records reappear to identify the filter that excluded them. To recover records excluded in an earlier run, select the original batch again.

## Inspect groups {#groups}

Expand **Preview and groups**. Orange circles mark group reference positions. Gray points represent candidate images, and green points mark selected images. The map may show only some group members. Refer to the saved result for the full count.

## Reuse a processing flow {#reuse}

Within the same project, select **Use this result's steps**. To reuse a flow across projects, expand **Processing flows and custom modules**, enter a name and description, and select **Export flow**. The `.panoon-flow.json` file contains processing rules, not the source images.

In the destination project, choose the input data and select **Import flow**. Verify that the input contains the fields required by each step, then preview the flow again.

::: warning Flows with custom modules
Include the resource folder generated during export when sharing a flow. Custom Python modules can execute code. Import only flows you trust and have reviewed.
:::
