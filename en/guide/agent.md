# Agent chat and MCP connections

PanoOne connects its tools to each session in **Agent → Chat** automatically. To use the same tools from an external client, configure **MCP connection**. The client manages the model and sign-in credentials.

## Start a chat {#chat}

1. Install a supported agent client on this computer and sign in. In the PanoOne desktop app, open **Agent → Settings**.
2. Check the client status under **Local agents**. If it shows **Not installed** or **Cannot start**, select **Details**. Resolve the issue and select **Rescan**.
3. Open **Chat → Conversations**, select an available local agent, and choose **New chat**.
4. Review **Directory and context**. For the first test, use an empty directory and omit project paths and private files. Start a new chat to change the agent or working directory.

Select **Readiness check** to test the bundled tools, local service, and network without calling the model. If the local service is disconnected, sending a task can start it automatically.

## Verify a tool call {#tools}

Send this read-only request in the chat:

> Use only the PanoOne status tool. Report whether the service is available and how many worker nodes are online. Omit device names, addresses, and paths. Do not read or write project files, start collection or downloads, or change settings. If the tool is unavailable, say so.

If **Allow this action?** appears, expand **Request details** and review the tool, command, and arguments. Select **Allow once** only for a status query. Select **Deny** for requests to install plugins, write files, or submit downloads. Prompt instructions cannot replace the client's permission controls.

Open **Trajectory** to inspect the tool call and its result. An available service with zero online workers means no other devices are participating. Without a recorded tool call, the model's response alone cannot confirm the connection.

## Configure an external client {#clients}

1. In the desktop app, open **Agent → MCP connection**. **Bundled resources ready** confirms that the required files are present on this computer. The client connection still needs to be configured and tested.
2. Expand **Setup and help → Setup**, select the format for your client, and choose **Copy configuration**. Use the paths generated on this device. Merge the configuration into the client's existing settings without replacing other services.
3. Enable or reload PanoOne in the client. Return to **Check**, select **Copy read-only check**, and run the copied request in the external client. You can also use the example above.

If the client cannot find the tools, review its error output, configuration format, and executable path. PanoOne includes the required runtime. No separate Node.js installation is needed.

## Conversation and data storage {#storage}

PanoOne stores conversations and tool traces locally. The client may retain its own session history or send messages, attachments, and tool results to the model provider. Keep access tokens, pairing codes, and private configuration out of chats.

Deleting a local conversation leaves existing projects and download tasks intact. View and manage tasks in [Download images](/en/guide/download).
