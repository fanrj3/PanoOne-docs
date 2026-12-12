# Installation and updates

This guide covers **PanoOne 0.7.0** with the plugin marketplace. Earlier preview builds may include different sources or controls. Open **About** to check the version and build information.

## Download the desktop app {#desktop}

Open [PanoOne Releases](https://github.com/fanrj3/PanoOne/releases). Expand **Assets** for a stable release and select the installer for your platform.

| Platform | File | Installation |
| --- | --- | --- |
| Windows x64 | `.exe` | Run the installer and follow the prompts. |
| macOS on Apple silicon | `.dmg` | Open the disk image and drag PanoOne to Applications. |

A Git tag identifies a source revision. If the release has no installer for your platform, wait for a release or [run from source](#source). **Source code** archives contain source files. The updater uses `.sig` files for verification and `latest.json` for release metadata.

## First launch {#start}

<Photo src="/images/start-en.png" alt="Project options on the PanoOne start screen" :width="900" :height="600" />

Select **New project** and follow [Your first street imagery project](/en/) to import the sample area. Mapillary requires a personal access token. To use Google Street View, install it from the [plugin marketplace](/en/guide/marketplace).

## Check for updates {#updates}

Select **About → Check for updates**. PanoOne checks [GitHub Releases](https://github.com/fanrj3/PanoOne/releases) for updates. Let active jobs finish and back up your project folders before installing a new version.

| Status | Action |
| --- | --- |
| No stable release available | Retry after a stable release is available to the updater. |
| Update check failed | Verify that the release page and `latest.json` are accessible. Check the network and proxy settings if either request fails. |

Community plugins update separately. Check the version and repository under [Plugins → Manage](/en/guide/marketplace), then follow the publisher's release instructions.

## Run from source {#source}

Desktop builds require Git, Node.js 24 or later, npm, Python 3.12, stable Rust, and the Tauri 2 prerequisites for your platform. You can [develop a plugin](/en/plugins/first) without building the desktop app.

Run these commands from the [build instructions](https://github.com/fanrj3/PanoOne#build-from-source).

```sh
git clone --recurse-submodules https://github.com/fanrj3/PanoOne.git
cd PanoOne
npm ci
npm ci --prefix service-runtime --install-links --ignore-scripts
npm run tauri -- dev
```

The first launch requires an internet connection to download helper programs and the Python runtime. Development builds may load additional plugins for testing.
