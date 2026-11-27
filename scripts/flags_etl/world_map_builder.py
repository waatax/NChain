import json, math, os

CACHE_DIR = r"C:\Users\User\.gemini\antigravity\brain\4d20092e-8a22-4e3f-8544-e8bac5a102e2\scratch\flags_cache"
OUT_MAP = r"c:\Users\User\OneDrive\文件\Antigravity\NChain\apps\web\public\data\world-map.json"

# Kavrayskiy VII projection cropped to lat [-58, 84] mapped into 1000 x 480
MAP_W = 1000.0
MAP_H = 480.0
LAT_MIN = -58.0
LAT_MAX = 84.0
X_MAX_RAW = (3.0 * math.pi / 2.0) * math.sqrt(1.0 / 3.0)
Y_MIN_RAW = math.radians(LAT_MIN)
Y_MAX_RAW = math.radians(LAT_MAX)

def project(lon: float, lat: float) -> tuple[float, float]:
    lat_c = max(LAT_MIN, min(LAT_MAX, lat))
    lon_c = max(-180.0, min(180.0, lon))
    lam = math.radians(lon_c)
    phi = math.radians(lat_c)
    rx = (1.5 * lam) * math.sqrt(max(0.0, (1.0 / 3.0) - (phi / math.pi) ** 2))
    ry = phi
    px = (rx + X_MAX_RAW) / (2.0 * X_MAX_RAW) * (MAP_W - 20.0) + 10.0
    py = (Y_MAX_RAW - ry) / (Y_MAX_RAW - Y_MIN_RAW) * (MAP_H - 16.0) + 8.0
    return (round(px, 1), round(py, 1))

def decode_arcs(topo):
    scale = topo["transform"]["scale"]
    translate = topo["transform"]["translate"]
    decoded = []
    for arc in topo["arcs"]:
        x = 0
        y = 0
        pts = []
        for dx, dy in arc:
            x += dx
            y += dy
            lon = x * scale[0] + translate[0]
            lat = y * scale[1] + translate[1]
            pts.append((lon, lat))
        decoded.append(pts)
    return decoded

def ring_to_coords(ring_indices, decoded_arcs):
    coords = []
    for idx in ring_indices:
        if idx >= 0:
            pts = decoded_arcs[idx]
        else:
            pts = list(reversed(decoded_arcs[~idx]))
        if coords:
            coords.extend(pts[1:])
        else:
            coords.extend(pts)
    return coords

def ring_to_svg_segments(coords):
    """Project ring and split if antimeridian wrap causes a huge horizontal jump."""
    if len(coords) < 3:
        return [], None
    # Check if polygon crosses antimeridian (jump > 180 deg in lon)
    has_wrap = any(abs(coords[i][0] - coords[i - 1][0]) > 180.0 for i in range(1, len(coords)))
    if has_wrap:
        # Split into east (>0) and west (<0) or skip wrap segment gracefully
        # Keep only non-wrapping runs for clean SVG rendering
        runs = []
        curr = [coords[0]]
        for i in range(1, len(coords)):
            if abs(coords[i][0] - coords[i - 1][0]) > 180.0:
                if len(curr) >= 3:
                    runs.append(curr)
                curr = [coords[i]]
            else:
                curr.append(coords[i])
        if len(curr) >= 3:
            runs.append(curr)
    else:
        runs = [coords]

    parts = []
    min_x, min_y, max_x, max_y = 9999.0, 9999.0, -9999.0, -9999.0
    for run in runs:
        proj = [project(lon, lat) for lon, lat in run]
        # Deduplicate consecutive identical projected points
        cleaned = [proj[0]]
        for p in proj[1:]:
            if p != cleaned[-1]:
                cleaned.append(p)
        if len(cleaned) < 3:
            continue
        for x, y in cleaned:
            if x < min_x: min_x = x
            if y < min_y: min_y = y
            if x > max_x: max_x = x
            if y > max_y: max_y = y
        d = f"M{cleaned[0][0]},{cleaned[0][1]}" + "".join(f"L{x},{y}" for x, y in cleaned[1:]) + "Z"
        parts.append(d)
    if not parts:
        return [], None
    return parts, [round(min_x, 1), round(min_y, 1), round(max_x, 1), round(max_y, 1)]

def build_world_map():
    topo = json.load(open(os.path.join(CACHE_DIR, "world_110m.json"), encoding="utf-8"))
    mledoze = json.load(open(os.path.join(CACHE_DIR, "mledoze_countries.json"), encoding="utf-8"))
    ccn3_to_cca2 = {}
    for c in mledoze:
        if c.get("ccn3"):
            ccn3_to_cca2[str(c["ccn3"]).zfill(3)] = c["cca2"]

    decoded_arcs = decode_arcs(topo)
    features = []
    for geom in topo["objects"]["countries"]["geometries"]:
        gid = str(geom.get("id", "")).zfill(3) if geom.get("id") else ""
        name = geom.get("properties", {}).get("name", "")
        if gid == "010" or name == "Antarctica":
            continue  # Omit Antarctica for cleaner atlas framing

        code = ccn3_to_cca2.get(gid, "")
        if not code:
            if name == "Kosovo":
                code = "XK"
            elif name == "Somaliland":
                code = "SO"
            elif name == "N. Cyprus":
                code = "CY"
            else:
                code = f"_{gid or name[:3].upper()}"

        gtype = geom["type"]
        polys = [geom["arcs"]] if gtype == "Polygon" else (geom["arcs"] if gtype == "MultiPolygon" else [])
        all_parts = []
        bbox = [9999.0, 9999.0, -9999.0, -9999.0]
        for poly in polys:
            for ring in poly:
                coords = ring_to_coords(ring, decoded_arcs)
                parts, rb = ring_to_svg_segments(coords)
                if parts and rb:
                    all_parts.extend(parts)
                    bbox[0] = min(bbox[0], rb[0])
                    bbox[1] = min(bbox[1], rb[1])
                    bbox[2] = max(bbox[2], rb[2])
                    bbox[3] = max(bbox[3], rb[3])

        if all_parts:
            # Merge if code already exists (e.g., Somaliland into SO, N. Cyprus into CY)
            existing = next((f for f in features if f["code"] == code), None)
            if existing:
                existing["d"] += " " + " ".join(all_parts)
                existing["bbox"] = [
                    min(existing["bbox"][0], bbox[0]),
                    min(existing["bbox"][1], bbox[1]),
                    max(existing["bbox"][2], bbox[2]),
                    max(existing["bbox"][3], bbox[3]),
                ]
            else:
                features.append({
                    "code": code,
                    "d": " ".join(all_parts),
                    "bbox": bbox,
                })

    out = {"width": int(MAP_W), "height": int(MAP_H), "features": features}
    os.makedirs(os.path.dirname(OUT_MAP), exist_ok=True)
    with open(OUT_MAP, "w", encoding="utf-8") as f:
        json.dump(out, f, separators=(",", ":"))
    size_kb = os.path.getsize(OUT_MAP) / 1024
    print(f"Built {OUT_MAP}: {len(features)} features, {size_kb:.1f} KB")

if __name__ == "__main__":
    build_world_map()
