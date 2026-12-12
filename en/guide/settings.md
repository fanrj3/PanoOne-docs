# Preferences

## Configure a Mapillary token {#token}

1. Open **Preferences → Download settings** and expand **Mapillary**.
2. Enter an authorized Mapillary access token and select **Save token**.
3. Return to [Collect metadata](/en/guide/collection) and test a small area. If authentication fails, verify that the token is valid and remove any extra spaces or quotation marks at either end.

The operating system's credential service stores the token. Configure it again when you move a project to another device. Keep tokens out of shared project notes, processing plans, and screenshots.

## Choose a download profile {#profiles}

Expand the source under **Download settings**. Start with **Balanced**, download a few images, and adjust the profile based on the results.

| Profile | When to use it |
| --- | --- |
| Quick preview | Check the location, viewing direction, and image type. |
| Balanced | Run everyday downloads or test a source for the first time. |
| High quality | Inspect details such as distant signs when you have enough disk space. |
| Large batch | Run a long batch download after testing a small sample. |
| Low bandwidth | Work on a congested or shared network, or reduce frequent timeouts. |

Each source has its own settings. Choosing **Quick preview** for Mapillary leaves Google Street View unchanged. **High quality** cannot recover details missing from the original image.

After editing a numeric value, click outside the field to apply the change. The profile changes to **Custom**. Select **Restore balanced settings** to return to the balanced profile.

**Changes apply only to new tasks.** Running tasks retain the settings they started with.

## Check the network and proxy {#proxy}

Under **Advanced and diagnostics → Network proxy**, review **Current connection** and select **Check connections**. If you use a local proxy, verify its address and port and confirm that the proxy is running.

After the check passes, download a few images to verify access to the source. If the download still fails, review **Download errors** for the task. Check whether the credentials are valid and whether the image IDs exist.

## Plugin settings {#plugins}

**Preferences → Plugins** lists only enabled plugins that provide settings.

## Appearance and configuration files {#appearance}

Changes under **Appearance and language** take effect immediately. Save logging options and other settings with separate save buttons in their respective sections.

Back up `settings.json` before editing it manually. Save the file, return to PanoOne, and select **Reload**. If parsing fails, check for missing double quotes around field names, trailing commas, and unmatched brackets or braces. Correct the file and reload it.
