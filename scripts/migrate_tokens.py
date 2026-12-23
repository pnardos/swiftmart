"""Migrate the v0.2 draft token file + Figma variable export into DTCG 2025.10 files.
Primitives and colour aliases come from Figma (the richer source); everything else from v0.2.
Run once; afterwards packages/tokens/src is the single source of truth."""
import json, sys, pathlib
SRC = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(sys.argv[2]); FIG = json.loads(pathlib.Path(sys.argv[3]).read_text())
old = json.loads(SRC.read_text())
def col(h):
    h = h.lstrip('#'); c = [round(int(h[i:i+2], 16)/255, 4) for i in (0, 2, 4)]
    return {"colorSpace": "srgb", "components": c, "hex": "#"+h[:6]}
def dim(v):
    s = str(v); n = float(s[:-2]) if s.endswith('px') else float(s)
    return {"value": int(n) if n.is_integer() else n, "unit": "px"}
def dur(v): return {"value": int(str(v).rstrip('ms')), "unit": "ms"}
def setp(d, path, leaf):
    for k in path[:-1]: d = d.setdefault(k, {})
    d[path[-1]] = leaf
prim = {"color": {}}
for name, hx in FIG["primitives"].items():
    setp(prim["color"], name.split('/'), {"$type": "color", "$value": col(hx)})
modes = {"till": {}, "store": {}, "till-hc": {}}
fm = {"Till": "till", "Store": "store", "Till high contrast": "till-hc"}
for name, per in FIG["color"].items():
    path = name.split('/')
    for fmode, p in per.items():
        ref = "{color." + p.replace('/', '.') + "}"
        setp(modes[fm[fmode]], path, {"$type": "color", "$value": ref})
base = modes.pop("till")
counts = {"dimension": 0, "duration": 0, "other": 0}
def conv(o, path, store_over, base_out):
    if '$value' in o:
        t = o['$type']; v = o['$value']; ex = o.get('$extensions', {}).get('modes', {})
        if t == 'dimension':
            leaf = {"$type": t, "$value": dim(v)}; counts["dimension"] += 1
            if 'store' in ex and ex['store'] != v: setp(store_over, path, {"$type": t, "$value": dim(ex['store'])})
        elif t == 'duration': leaf = {"$type": t, "$value": dur(v)}; counts["duration"] += 1
        elif t == 'shadow':
            # "0 1px 3px rgba(16,24,32,0.12)"
            import re
            x, y, b, rgba = re.match(r'(\S+) (\S+) (\S+) rgba\((.*)\)', v).groups()
            r, g, bb, a = [float(z) for z in rgba.split(',')]
            leaf = {"$type": t, "$value": {"color": {"colorSpace": "srgb", "components": [round(r/255,4), round(g/255,4), round(bb/255,4)], "alpha": a},
                     "offsetX": dim(x), "offsetY": dim(y), "blur": dim(b), "spread": {"value": 0, "unit": "px"}}}
        elif t == 'string':
            return  # not a DTCG type; recorded in $extensions instead
        else: leaf = {"$type": t, "$value": v}; counts["other"] += 1
        if 'description' in o: leaf['$description'] = o['description']
        setp(base_out, path, leaf); return
    for k, v in o.items():
        if k.startswith('$'): continue
        conv(v, path+[k], store_over, base_out)
sem = {}; store_extra = {}
for group in ["space", "radius", "size", "font", "elevation", "motion", "density", "border", "icon"]:
    conv(old[group], [group], store_extra, sem)
# Figma is newer: store display face is Fraunces
setp(store_extra, ["font", "family", "display"], {"$type": "fontFamily", "$value": FIG["store_display"]})
setp(sem, ["font", "feature", "tabular"], {"$type": "number", "$value": 1, "$description": "1 = use tabular figures (font-variant-numeric: tabular-nums) for every amount. A number, not a string, so build tools keep it."})
layout = {}
for k, v in old["layout"].items():
    if k.startswith('$'): continue
    for m, val in v["$extensions"]["modes"].items():
        setp(layout.setdefault(m, {}), ["layout", k], {"$type": v["$type"], "$value": dim(val) if v["$type"] == "dimension" else val})
for k, v in modes.items(): store_extra if False else None
OUT.mkdir(parents=True, exist_ok=True); (OUT/"modes").mkdir(exist_ok=True)
w = lambda p, d: (OUT/p).write_text(json.dumps(d, indent=2, ensure_ascii=False)+"\n")
w("primitives.tokens.json", prim)
base_all = json.loads(json.dumps(sem)); base_all["color"] = base["color"]
w("semantic.tokens.json", base_all)
st = json.loads(json.dumps(store_extra)); st["color"] = modes["store"]["color"]
w("modes/store.tokens.json", st)
w("modes/till-hc.tokens.json", {"color": modes["till-hc"]["color"]})
for m, d in layout.items(): w(f"modes/layout-{m}.tokens.json", d)
resolver = {
  "name": "SwiftMart", "version": "2025.10",
  "description": "SwiftMart design tokens. Surface: till (default), store, till-hc. Breakpoint: compact, medium, expanded.",
  "sets": {"core": {"sources": [{"$ref": "primitives.tokens.json"}, {"$ref": "semantic.tokens.json"}]}},
  "modifiers": {
    "surface": {"contexts": {"till": [], "store": [{"$ref": "modes/store.tokens.json"}], "till-hc": [{"$ref": "modes/till-hc.tokens.json"}]}, "default": "till"},
    "breakpoint": {"contexts": {m: [{"$ref": f"modes/layout-{m}.tokens.json"}] for m in layout}, "default": "compact"}},
  "resolutionOrder": [{"$ref": "#/sets/core"}, {"$ref": "#/modifiers/surface"}, {"$ref": "#/modifiers/breakpoint"}]}
w("swiftmart.resolver.json", resolver)
print("primitive colours", len(FIG["primitives"]), "semantic colours", len(FIG["color"]), counts)
