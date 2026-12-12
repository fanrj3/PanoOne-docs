# Download and verify images

## Download a processing result {#result}

1. Open **Download images**. Under **Input and source**, confirm that **5-image sample** and Mapillary are selected. If the entire batch appears, return to [Process metadata](/en/guide/processing) and select the saved result.
2. Set **Download name** to **Manhattan preview** and choose **Quick preview** or **Balanced**. Under **Review before starting**, check the image settings and output location.
3. Select **This device only**, then **Start download**. If a task is already running, select **Add to download queue**.
4. When the task finishes, select **Open output directory**. Check the viewing angles, image quality, and file sizes before downloading a larger set.

For an input of five records, **Success** 3, **Existing** 2, and **Download failed** 0 means that PanoOne downloaded three new images. The other two files were already present.

To distribute downloads across devices, [pair a worker](/en/guide/nodes) first. If you choose **Remote executors**, the task remains queued until a registered executor claims it.

## Download from an external list {#external}

With no project open, select **Download images → Download from a list**. In an open project, select **Download from external ID or metadata files**.

Replace the two placeholders in the first column of this CSV with actual image IDs. Store IDs as text to preserve long numbers, leading zeros, and letter case.

```csv
image_id,block
YOUR_FIRST_IMAGE_ID,A
YOUR_SECOND_IMAGE_ID,B
```

1. Choose the file. Under **Import files and download**, set **Provider** to the source of the IDs.
2. Map the required image ID field to `image_id`. The `block` column contains only a location label.
3. Choose a save directory, enter a task name, and select **Import and continue**. The task should show two input records for this example.

When importing multiple files, PanoOne reads the column names from the first file. Use consistent headers across all files.

## Pause, resume, and retry {#retry}

| Situation | Action |
| --- | --- |
| Temporary pause | Select **Pause download**. The current image finishes before the task pauses. Select **Resume download** to continue. |
| Output drive full | Free up disk space, then select **Resume download**. |
| Some downloads failed | Review **Download errors**, resolve any credential or network issues, then select **Retry failed items**. |
| Task marked **Followed (read-only)** | This device displays progress only. Pause or resume the task on the remote controller. |

## Verify output {#verify}

Once the task generates a manifest, select **Verify output**. The report identifies missing or corrupt files, size mismatches, and near-blank images. Inspect images flagged for size or blank content before downloading them again.

In **Dataset browser**, search by ID, filename, or error. To export a list of missing files, select **Missing files only**, then **Export filtered**. The export contains records only, without image files.
