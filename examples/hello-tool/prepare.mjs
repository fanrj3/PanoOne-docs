import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const panoone = resolve(process.argv[2] ?? "../PanoOne");
mkdirSync("plugin/sdk", { recursive: true });
copyFileSync(resolve(panoone, "sdk/node/src/index.mjs"), "plugin/sdk/index.mjs");
