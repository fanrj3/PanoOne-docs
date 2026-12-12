# Create and open projects

In this example, create a project named **Manhattan**, collect metadata for one city block, and download five images to check their location, viewing angle, and image quality.

## Choose a starting point {#open}

| Starting point | Action |
| --- | --- |
| Built-in example | On the start screen, select **Start** under **Download your first street views** and follow the guided tour. |
| A study area | Select **New project**, then [collect metadata](/en/guide/collection). |
| An existing project | Open it from **Recent projects**, or select **Open project** and locate the `.pano` file. |
| An image list with coordinates or capture dates | Open the project and select **Collect metadata → Import metadata files**. |
| A list of image IDs | Go to **Download images** and [download from a list](/en/guide/download#external). |

## Create a project {#create}

1. On the start screen, select **New project**. Create an empty folder named `Manhattan` and select it.
2. Wait for the project name to appear in the main window. PanoOne uses the folder name by default. The metadata service may take several seconds to start the first time.
3. Confirm the name in **Project details**. Select **Open project folder** to verify the storage location. The new project contains no records yet. Next, [define the study area](/en/guide/collection).

## Batches, results, and tasks {#batches}

| Project item | Example |
| --- | --- |
| Metadata batch | Collect the same area once with Mapillary and once with Google Street View. Each batch retains its source, area, settings, and image records. Download the image files separately. |
| Processing result | Remove duplicate IDs from the Mapillary batch, take a sample, and save it as **5-image sample**. Select the original batch again to apply different filters and save a separate result. |
| Download task | Start a download with **5-image sample** as the input. The task records successful downloads, existing files, and failures. |

## Reopen and back up a project {#backup}

Under **Recent projects**, find **Manhattan** and select **Open**. If you moved the project, select **Open project** and locate the `.pano` file in its new folder. **Remove from list** clears the recent entry and keeps the files on disk.

Wait for running tasks to finish before copying the entire project folder. Copying only the `.pano` file omits the metadata and images. Back up any input files stored outside the project folder separately.
