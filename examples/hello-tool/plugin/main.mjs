import { PluginError, runPlugin } from "./sdk/index.mjs";

runPlugin({
  methods: {
    async "tool.call"({ name, arguments: args }) {
      if (name !== "point.geojson") {
        throw new PluginError("unsupported", "Unknown tool", {
          code: "unknown_tool",
        });
      }

      const { lon, lat } = args ?? {};
      if (!Number.isFinite(lon) || Math.abs(lon) > 180 ||
          !Number.isFinite(lat) || Math.abs(lat) > 90 ||
          Object.keys(args).length !== 2) {
        throw new PluginError("invalid_data", "Expected lon and lat in degrees", {
          code: "invalid_coordinates",
        });
      }

      const point = { type: "Point", coordinates: [lon, lat] };
      return {
        content: [{ type: "text", text: JSON.stringify(point) }],
        structuredContent: point,
      };
    },
  },
});
