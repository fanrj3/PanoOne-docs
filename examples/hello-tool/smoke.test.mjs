import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";

const panoone = resolve(process.argv[2] ?? "../PanoOne");
const dist = resolve(process.argv[3] ?? "dist");
const runtime = pathToFileURL(join(panoone, "service-runtime/plugins/"));
const { PluginInstaller } = await import(new URL("plugin-installer.js", runtime));
const { PluginHost } = await import(new URL("plugin-host.js", runtime));

test("install and call example.point", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "panoone-example-"));
  const installer = new PluginInstaller({ dir: join(root, "plugins") });
  const host = new PluginHost({ stateDir: join(root, "state"), kernelVersion: "0.7.0" });
  t.after(async () => {
    await host.stopAll();
    rmSync(root, { recursive: true, force: true, maxRetries: 5 });
  });

  const file = join(dist, "example.point-0.1.0-any.panoplugin");
  const pending = await installer.request(file, { kind: "cli", label: "hello-tool" });
  assert.equal(pending.status, "confirmation_required");
  assert.equal(pending.source.checksumFile, true);
  assert.equal(pending.plugin.id, "example.point");
  assert.deepEqual(pending.warning.permissions, [
    { permission: "filesystem", value: "scoped", highRisk: false },
  ]);
  const installed = await installer.accept(pending.id);
  assert.equal(installed.state, "installed");

  const dir = installer.packageDir(pending.plugin.id, pending.plugin.version);
  const manifest = JSON.parse(readFileSync(join(dir, "plugin.json"), "utf8"));
  host.add({ ...manifest, dir });
  const call = (args, name = "point.geojson") =>
    host.call(manifest.id, "tool.call", { name, arguments: args });

  const result = await call({ lon: 121.47, lat: 31.23 });
  assert.deepEqual(result.structuredContent, { type: "Point", coordinates: [121.47, 31.23] });
  assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
  console.log(result.content[0].text);

  for (const [lon, lat] of [[0, 0], [-180, 90], [180, -90]]) {
    assert.deepEqual((await call({ lon, lat })).structuredContent.coordinates, [lon, lat]);
  }
  for (const args of [
    { lon: 181, lat: 0 }, { lon: 0, lat: -91 }, { lon: "0", lat: 0 },
    { lon: 0 }, { lon: 1, lat: 1, alt: 0 }, {},
  ]) {
    await assert.rejects(call(args), (error) =>
      error.category === "invalid_data" && error.data.code === "invalid_coordinates");
  }
  await assert.rejects(call({}, "point.unknown"), (error) => error.category === "unsupported");
});
