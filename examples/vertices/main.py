import asyncio
import sys

from panoone_sdk import PluginError, run_plugin


def outer_ring(region):
    geometry = region.get("geometry") if region.get("type") == "Feature" else region
    if not geometry or geometry.get("type") != "Polygon":
        raise PluginError("invalid_data", "Expected Polygon", code="bad_region")
    rings = geometry.get("coordinates")
    if not rings or len(rings[0]) < 4 or rings[0][0] != rings[0][-1]:
        raise PluginError("invalid_data", "Expected a closed ring", code="bad_ring")
    return rings[0][:-1]


async def discover(params, ctx):
    points = outer_ring(params.get("region") or {})
    cursor = (params.get("resume") or {}).get("cursor") or "0"
    if not str(cursor).isdecimal() or int(cursor) > len(points):
        raise PluginError("invalid_data", "Invalid cursor", code="bad_cursor")
    start = int(cursor)
    delay = (params.get("settings") or {}).get("delayMs", 0) / 1000
    for i in range(start, len(points)):
        await asyncio.sleep(delay)
        lon, lat = points[i][:2]
        key = f"vertex-{lon}-{lat}"
        record = {
            "id": key, "source_id": key,
            "source": "vertices", "provider": "vertices", "kind": "other",
            "longitude": lon, "latitude": lat, "location_source": "geometry",
            "sequence_id": "outer-ring",
        }
        await ctx.emit_records([record], cursor=str(i + 1))
        ctx.progress({"stage": "discover", "done": i + 1,
                      "total": len(points), "unit": "records"})
    return {"summary": {"records": len(points) - start, "completeness": "complete"}}


async def resolve(params, ctx):
    # Only validate the plan shape. There is no image server in this exercise.
    return {"templates": [{
        "planVersion": 1,
        "asset": {"kind": "image"},
        "stages": [],
        "fetch": {"strategy": "single", "url": "https://example.invalid/{record.id}.jpg"},
        "output": {"template": "settings.namingTemplate"},
    }]}


if __name__ == "__main__":
    sys.exit(run_plugin(methods={"source.discover": discover, "source.resolve": resolve}))
