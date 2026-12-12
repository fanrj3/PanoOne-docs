# Collect metadata for an area

**Discovered points** shows the number of image records found. Records usually include an image ID. Coordinates and capture dates depend on the source. Download the image files separately.

## Select a source {#source}

Open the project and go to **Collect metadata → Collection settings**. Select **New metadata batch** and set **Source** to **Mapillary**. If prompted for credentials, configure the access token in [Preferences](/en/guide/settings#token).

To use Google Street View, install and enable GSV from the [plugin marketplace](/en/guide/marketplace). Keep the sources in separate batches because their image IDs are not interchangeable.

## Collect a Manhattan block by coordinates {#coordinates}

Under **Study area**, choose **Coordinates** and enter these bounds.

| West longitude | South latitude | East longitude | North latitude |
| --- | --- | --- | --- |
| -73.9870 | 40.7560 | -73.9830 | 40.7590 |

1. Select **Apply rectangle**. Verify that the rectangle appears in Manhattan. If the location is incorrect, check the minus signs on both longitudes and the position of each decimal point.
2. Set **Batch name** to **Manhattan Mapillary** and keep the remaining defaults.
3. Under **Review before collecting**, check the source, bounds, and collection mode. Select **Collect new batch**.
4. When collection finishes, select **Process this result** to [remove duplicates and take a sample](/en/guide/processing). If no records appear, check for request errors before expanding the area.

## Draw or import an area {#area}

Choose **Polygon** and mark at least three vertices that do not lie on a single straight line. After drawing the polygon, drag vertices to adjust its boundary or add holes to exclude areas inside it.

For an existing GIS boundary file, select **Area files → Open area JSON**. Alternatively, choose **Area JSON**, paste the following polygon, and select **Apply area JSON**. It covers the same rectangle as the coordinates above.

```json
{
  "type": "Polygon",
  "coordinates": [[
    [-73.9870, 40.7560],
    [-73.9830, 40.7560],
    [-73.9830, 40.7590],
    [-73.9870, 40.7590],
    [-73.9870, 40.7560]
  ]]
}
```

Coordinates use `[longitude, latitude]` order in degrees. Convert projected coordinates in meters before entering them. PanoOne supports `Polygon`, `MultiPolygon`, and `FeatureCollection`.

## Resume collection or reuse an area {#resume}

| Goal | Action |
| --- | --- |
| Resume an interrupted collection | Select **Resume selected batch** to continue from the last saved progress with the original area and settings. |
| Compare sources for the same area | Create a new batch, choose **Reuse batch area**, and set **Source batch** to **Manhattan Mapillary**. Verify the boundary on the map, then change the source or settings. |
| Import existing point records | Select **Import metadata files** and choose JSON, JSONL, CSV, or GeoJSON files. For files containing only boundaries, use **Area files** instead. |
