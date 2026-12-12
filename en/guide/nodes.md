# Download across a local network

Mapillary downloads in automatic mode can use multiple devices on a local network. In this example, a desktop acts as the **controller**, assigns tasks, and stores the images. A laptop joins as a **worker**. Ensure the controller has enough free disk space.

## Start the controller {#controller}

1. Connect both devices to the same trusted local network and open PanoOne on each device.
2. On the desktop, select **Nodes → Start controller**. Enter **Lab desktop** as the controller name and select **Confirm and start**.
3. When **Open to LAN** appears, note the six-digit pairing code. Share it only with participants and hide it in public screenshots.

## Connect a worker {#worker}

1. On the laptop, select **Nodes → Connect to controller**. Enter the six-digit code shown on the desktop.
2. Wait for PanoOne to discover the controller, verify the connection, and check the protocol. When **Controller found** appears, verify the name **Lab desktop**.
3. Set the worker name to **Laptop 01** and select **Confirm and connect**. On the desktop, verify that **Laptop 01** appears under **Connected Workers**.

If discovery fails, expand **Discovery blocked? Enter the controller address** on the laptop. Enter the desktop's actual address in the format `http://controller-LAN-IP:port` and select **Retry with address**. The address `localhost` refers to the laptop itself.

## Start a shared download {#download}

On the desktop, open **Download images**, select the Mapillary input, set **How it runs** to **Automatic (recommended)**, and start the download. Workers can join a running task. The controller shows progress by node. The laptop displays **Contributed** and **Contribution rate**.

**Waiting for a task from the controller** means the worker has connected but has not received an assignment. Check that a Mapillary download is still running in automatic mode. A five-image sample may finish before the worker joins. Tasks set to **This device only** do not use workers.

## Pause or disconnect {#stop}

Select **Pause contribution** to pause the laptop's participation and **Resume contribution** to continue. To pause the entire task, use the controller.

Before collecting or processing metadata on the laptop, select **Stop contributing** and verify that the remote controller has disconnected. To remove a saved connection, go to **Saved controllers** and select **Remove pairing**.

After the task finishes, check the output files on the desktop, then select **Close LAN**.
