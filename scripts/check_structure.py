#!/usr/bin/env python3
"""Check a design system's component code against shared/system-structure.md (code rules SS2, SS5-SS8).

Usage:
  python3 check_structure.py <component source folder> [more ...]
      [--package path/to/package.json]   defaults to the nearest package.json above the first folder
      [--max-lines 300]                  longest file before a split is suggested
      [--level 2]                        fit level; from 3, a subpath export per component is expected
      [--kind auto|app|library]          auto (default) reads package.json: "private": true with no
                                         exports, main or module is an app; package rules are skipped for apps
      [--json]

What it reports (rule ids from the standard):
  SS5  error    a file exports more than one component family (a component and the subcomponents named after it)
  SS5  warning  a component lives in a shared file instead of its own folder
  SS5  warning  a component folder has no stories or no tests
  SS6  error    a component folder has no index file (its public front door)
  SS6  warning  package.json has no "exports" map, or (level 3+) no subpath export per component
  SS7  error    an import reaches inside another component's folder instead of using its index
  SS2  warning  two components with the same name in different places
  SS9  warning  a file over --max-lines non-blank lines
  pkg  warning  package.json does not declare "sideEffects"

Exit code 1 when there are errors. Standard library only. React, Preact and Solid (.tsx/.jsx) are read
in full. Vue and Svelte single-file components (.vue, .svelte) count as one component each, named by the
file. Component folders may be PascalCase (Button/Button.tsx) or kebab/lower case (button/Button.vue, the
shadcn-vue and shadcn-svelte layout): a folder is a component folder when a file in it has the folder's name.
For apps, the package checks (exports map, subpath exports, sideEffects) and the stories warning are skipped:
they only matter for a package other projects install.

Single-file HTML apps (.html, .htm, with inline <script>): there is no component layer to check, so the
script reports what stands in for one. Custom elements (customElements.define) count as components. Render
functions (a function that writes innerHTML or returns an HTML string) count as UI pieces, reported once
per file under SS5 as "no component layer". A render function or custom element with the same name in two
files is reported under SS2 (hand-copied code that will drift). Long files get SS9 as usual.
"""
import argparse, json, os, re, sys
from collections import defaultdict

SRC_EXT = {".tsx", ".jsx", ".ts", ".js", ".vue", ".svelte", ".html", ".htm"}
HTML_EXT = {".html", ".htm"}
SCRIPT_BLOCK = re.compile(r"<script\b(?![^>]*\bsrc=)[^>]*>(.*?)</script>", re.S | re.I)
FUNC_DECL = re.compile(r"(?:^|[\s;{}])(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(|(?:^|[\s;{}])(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)")
HTML_OUT = re.compile(r"\.(?:innerHTML|outerHTML)\s*\+?=|insertAdjacentHTML\s*\(|return\s*[`'\"]\s*<[a-zA-Z]|[`'\"]\s*<(?:div|button|span|li|tr|td|section|article|form|ul|table|p|h\d|img|input|label|a)\b")
CUSTOM_EL = re.compile(r"customElements\.define\(\s*['\"]([\w-]+)['\"]")
SKIP_DIRS = {"node_modules", "dist", "build", "lib", "es", "cjs", "esm", ".storybook", "coverage", "__snapshots__", "generated", ".git"}
SIDE_FILE = re.compile(r"\.(stories|story|test|spec|docs|figma|d|types|constants|context|meta|styles?|mock|fixtures?)\.(t|j)sx?$")
PASCAL = re.compile(r"^[A-Z][A-Za-z0-9]+$")
EXPORT_PATTERNS = [
    re.compile(r"^export\s+(?:default\s+)?function\s+([A-Z]\w*)\s*[(<]", re.M),
    re.compile(r"^export\s+const\s+([A-Z]\w*)\s*(?::[^=]+)?=\s*(?:React\.)?(?:forwardRef|memo)\b", re.M),
    re.compile(r"^export\s+const\s+([A-Z]\w*)\s*(?::[^=]+)?=\s*(?:\([^)]*\)|[a-z]\w*)\s*(?::[^=]+)?=>", re.M),
    re.compile(r"^export\s+class\s+([A-Z]\w*)\s+extends\s+(?:React\.)?(?:Component|PureComponent|HTMLElement|LitElement)\b", re.M),
]
SFC_EXT = {".vue", ".svelte"}
norm = lambda s: re.sub(r"[-_.\s]", "", s).lower()


def is_component_folder(d, names):
    base = norm(os.path.basename(d))
    return bool(base) and any(norm(os.path.splitext(x)[0]) == base for x in names
                              if os.path.splitext(x)[1] in SRC_EXT and not SIDE_FILE.search(x) and not x.startswith("index."))


def package_kind(pj):
    if not pj:
        return "unknown"
    if any(k in pj for k in ("exports", "main", "module", "types", "files")):
        return "library"
    return "app" if pj.get("private") else "library"


IMPORT = re.compile(r"""(?:^|\n)\s*(?:import|export)\s[^'";]*?from\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)""")


def nonblank(text):
    return sum(1 for line in text.splitlines() if line.strip() and not line.strip().startswith("//"))


def walk(roots):
    for root in roots:
        if os.path.isfile(root):
            yield root
            continue
        for d, dirs, files in os.walk(root):
            dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
            for f in files:
                if os.path.splitext(f)[1] in SRC_EXT and not f.endswith(".d.ts"):
                    yield os.path.join(d, f)


def exported_components(text):
    names = []
    for pat in EXPORT_PATTERNS:
        names += pat.findall(text)
    seen, out = set(), []
    for n in names:
        if n not in seen and not n.endswith(("Props", "Context", "Provider")):
            seen.add(n); out.append(n)
    return out


def families(names, primary):
    """Group exported names: a name that starts with another exported name (or with the primary) joins its family."""
    fams = []
    for n in sorted(names, key=len):
        for fam in fams:
            if n.startswith(fam[0]):
                fam.append(n); break
        else:
            fams.append([n])
    if primary:  # names starting with the folder or file name form one family with it
        main = [n for f in fams for n in f if n.startswith(primary)]
        rest = [f for f in fams if not any(n.startswith(primary) for n in f)]
        fams = ([main] if main else []) + rest
    return fams


def find_package(start):
    d = os.path.abspath(start if os.path.isdir(start) else os.path.dirname(start))
    while True:
        p = os.path.join(d, "package.json")
        if os.path.exists(p):
            return p
        nd = os.path.dirname(d)
        if nd == d:
            return None
        d = nd


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("paths", nargs="+")
    ap.add_argument("--package")
    ap.add_argument("--max-lines", type=int, default=300)
    ap.add_argument("--level", type=int, default=2)
    ap.add_argument("--kind", choices=["auto", "app", "library"], default="auto")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()

    issues = []  # (severity, rule, where, message)
    add = lambda sev, rule, where, msg: issues.append({"severity": sev, "rule": rule, "where": where, "message": msg})
    roots = [os.path.abspath(p) for p in a.paths]
    base = os.path.commonpath(roots) if len(roots) > 1 else (roots[0] if os.path.isdir(roots[0]) else os.path.dirname(roots[0]))
    rel = lambda p: os.path.relpath(p, base)

    files = list(walk(roots))
    pkg = a.package or find_package(roots[0])
    pj = None
    if pkg and os.path.exists(pkg):
        try:
            pj = json.load(open(pkg, encoding="utf-8"))
        except ValueError:
            pj = {}
    kind = a.kind if a.kind != "auto" else package_kind(pj)
    is_app = kind == "app"

    comp_files = {}          # file -> [component names]
    html_files = {}          # single-file HTML apps -> what stands in for components
    by_dir = defaultdict(list)
    for f in files:
        by_dir[os.path.dirname(f)].append(os.path.basename(f))
    folders = {d: n for d, n in by_dir.items() if is_component_folder(d, n)}  # component folder -> files
    where_defined = defaultdict(list)
    for f in files:
        name = os.path.basename(f)
        parent = os.path.basename(os.path.dirname(f))
        in_comp_folder = os.path.dirname(f) in folders
        if SIDE_FILE.search(name):
            continue
        try:
            text = open(f, encoding="utf-8", errors="replace").read()
        except OSError:
            continue
        lines = nonblank(text)
        if lines > a.max_lines and not name.startswith("index."):
            add("warning", "SS9", rel(f), f"{lines} non-blank lines (over {a.max_lines}); split by component or move helpers out")
        ext = os.path.splitext(name)[1]
        stem = os.path.splitext(name)[0]
        if ext in SFC_EXT:
            if stem == "index" or stem.startswith("+"):  # route files (pages/index.vue, +page.svelte)
                continue
            comp = stem[0].upper() + re.sub(r"[-_](\w)", lambda m: m.group(1).upper(), stem[1:])
            comp_files[f] = [comp]
            where_defined[comp].append(rel(f))
            if not in_comp_folder and not is_app:
                add("warning", "SS5", rel(f), f"{comp} isn't in its own folder (expected …/{stem}/{name})")
            continue
        if ext in HTML_EXT:
            scripts = "\n".join(SCRIPT_BLOCK.findall(text))
            elements = CUSTOM_EL.findall(scripts)
            starts = [(m.start(), m.group(1) or m.group(2)) for m in FUNC_DECL.finditer(scripts)]
            renders = []
            for i, (pos, fn) in enumerate(starts):
                body = scripts[pos: starts[i + 1][0] if i + 1 < len(starts) else len(scripts)]
                if HTML_OUT.search(body):
                    renders.append(fn)
            names = elements + renders
            if not names:
                continue
            comp_files[f] = names
            html_files[f] = {"custom_elements": elements, "render_functions": renders, "lines": lines}
            for n in dict.fromkeys(names):
                where_defined[n].append(rel(f))
            shown = ", ".join(renders[:6]) + (f" and {len(renders) - 6} more" if len(renders) > 6 else "")
            if renders:
                add("warning", "SS5", rel(f), f"no component layer: {len(renders)} UI pieces built as HTML strings inside one file ({shown}); "
                    "extract the repeated ones (buttons, fields, cards, modals) into components or custom elements")
            continue
        if ext not in {".tsx", ".jsx", ".ts", ".js"}:
            continue
        comps = exported_components(text)
        if not comps:
            continue
        comp_files[f] = comps
        folder_name = parent if in_comp_folder else None
        primary = (folder_name if PASCAL.match(folder_name or "") else None) or (stem if PASCAL.match(stem) else None)
        fams = families(comps, primary)
        for fam in fams:
            where_defined[fam[0]].append(rel(f))
        if len(fams) > 1:
            heads = [fam[0] for fam in fams]
            shown = ", ".join(heads[:8]) + (f" and {len(heads) - 8} more" if len(heads) > 8 else "")
            add("error", "SS5", rel(f), f"exports {len(fams)} separate components ({shown}); give each its own folder")
        elif not in_comp_folder or not norm(fams[0][0]).startswith(norm(parent)):
            if not is_app or not in_comp_folder:
                add("warning", "SS5", rel(f), f"{fams[0][0]} isn't in its own folder (expected …/{fams[0][0]}/{fams[0][0]}{ext})")

    html_rel = {rel(f) for f in html_files}
    copied = defaultdict(list)   # single-file HTML: group names by the set of files that share them
    for n, places in where_defined.items():
        if len(set(places)) > 1:
            if set(places) <= html_rel:
                copied[tuple(sorted(set(places)))].append(n)
            else:
                add("warning", "SS2", ", ".join(sorted(set(places))), f"{n} is defined in more than one place")
    for places, names in copied.items():
        shown = ", ".join(names[:8]) + (f" and {len(names) - 8} more" if len(names) > 8 else "")
        add("warning", "SS2", ", ".join(places), f"{len(names)} render functions defined in each of these files ({shown}): hand-copied code that will drift; share one source")

    comp_folders = set(folders)
    for d in sorted(comp_folders):
        names = folders[d]; nm = os.path.basename(d)
        if not any(x.startswith("index.") for x in names):
            add("error", "SS6", rel(d), f"no index file; export {nm}'s public API from {nm}/index.ts")
        if not is_app and not any(re.search(r"\.(stories|story)\.", x) for x in names):
            add("warning", "SS5", rel(d), "no stories file next to the component")
        has_tests = any(re.search(r"\.(test|spec)\.", x) for x in names) or os.path.isdir(os.path.join(d, "__tests__")) or os.path.isdir(os.path.join(d, "test")) or os.path.isdir(os.path.join(d, "tests"))
        if not has_tests:
            add("warning", "SS5", rel(d), "no tests next to the component")

    # SS7: imports that reach inside another component folder
    folder_by_name = {os.path.basename(d): d for d in comp_folders}
    for f in files:
        try:
            text = open(f, encoding="utf-8", errors="replace").read()
        except OSError:
            continue
        own = os.path.dirname(f)
        for m in IMPORT.finditer(text):
            spec = m.group(1) or m.group(2)
            if not spec or not spec.startswith("."):
                continue
            target = os.path.normpath(os.path.join(own, spec))
            for nm, d in folder_by_name.items():
                if target.startswith(d + os.sep) and not own.startswith(d):
                    inner = os.path.relpath(target, d)
                    if inner not in ("index", "index.ts", "index.tsx", "index.js", "index.vue", "index.svelte"):
                        add("error", "SS7", rel(f), f"imports '{spec}', inside {nm}; import from its folder ('{os.path.relpath(d, own)}') instead")
                    break

    pkg_info = None
    if pj is not None and is_app:
        pkg_info = {"path": pkg, "kind": "app", "note": "package rules skipped: an app isn't installed by other projects"}
    elif pj is not None:
        exports = pj.get("exports")
        subpaths = [k for k in exports if k not in (".", "./package.json") and not k.endswith(".css")] if isinstance(exports, dict) else []
        pkg_info = {"path": pkg, "kind": kind, "exports": bool(exports), "subpaths": len(subpaths), "sideEffects": "sideEffects" in pj}
        if not exports:
            add("warning", "SS6", os.path.basename(pkg), "no \"exports\" map; declare the package's entry points")
        elif a.level >= 3 and comp_folders and len(subpaths) < len(comp_folders):
            add("warning", "SS6", os.path.basename(pkg), f"{len(subpaths)} subpath exports for {len(comp_folders)} component folders; add one per component at level 3+")
        if "sideEffects" not in pj:
            add("warning", "pkg", os.path.basename(pkg), "no \"sideEffects\" field; declare it (usually [\"*.css\"]) so unused components can be dropped")

    all_comps = sorted({n for f, c in comp_files.items() for n in (c if f in html_files else [x[0] for x in families(c, None)])})
    in_folder = sum(1 for f, c in comp_files.items() if os.path.dirname(f) in comp_folders and len(families(c, None)) == 1)
    errors = sum(1 for i in issues if i["severity"] == "error"); warnings = len(issues) - errors
    summary = {"kind": kind, "files": len(files), "component_files": len(comp_files), "components": len(all_comps),
               "component_folders": len(comp_folders), "files_with_one_component_in_own_folder": in_folder,
               "errors": errors, "warnings": warnings, "package": pkg_info,
               "single_file_html": {rel(f): {"render_functions": len(v["render_functions"]),
                                             "custom_elements": len(v["custom_elements"]), "lines": v["lines"]}
                                    for f, v in html_files.items()}}
    if a.json:
        print(json.dumps({"summary": summary, "issues": issues}, indent=1))
    else:
        order = {"error": 0, "warning": 1}
        for i in sorted(issues, key=lambda i: (order[i["severity"]], i["rule"], i["where"])):
            print(f"{i['severity'].upper():7} {i['rule']:4} {i['where']}: {i['message']}")
        print(f"\nStructure check ({kind}): {errors} errors, {warnings} warnings · {len(all_comps)} components in {len(comp_files)} files · {len(comp_folders)} component folders")
        if html_files:
            print(f"Single-file HTML: {len(html_files)} files; UI pieces are render functions and custom elements, not component folders "
                  f"({sum(len(v['render_functions']) for v in html_files.values())} render functions, "
                  f"{sum(len(v['custom_elements']) for v in html_files.values())} custom elements).")
        if is_app:
            print("Package rules (exports map, subpath exports, sideEffects) and the stories warning were skipped: this is an app. Pass --kind library if other projects install it.")
        if not comp_files:
            print("No components found. Supported: .tsx/.jsx exports, .vue and .svelte files, and single-file HTML (render functions, custom elements). Check the folder, or report the layout as a gap.")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
