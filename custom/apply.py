#!/usr/bin/env python3
"""Put custom/custom.css and custom/custom.js into the compiled site.

The site is a compiled Next.js export. Editing index.html would be undone when the page's
own scripts start, so the custom code is appended to files the page already loads.
Run from the repository root after changing either file:  python3 custom/apply.py
"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
targets = {
    "custom.css": root / "_next/static/chunks/0g9q8fiwij0xd.css",
    "custom.js": root / "_next/static/chunks/0637v33xsjp-6.js",
}
for name, target in targets.items():
    src = (root / "custom" / name).read_text()
    begin, end = "/*<museum-custom>*/", "/*</museum-custom>*/"
    body = target.read_text()
    body = re.sub(re.escape(begin) + r".*?" + re.escape(end), "", body, flags=re.S).rstrip("\n")
    target.write_text(body + "\n" + begin + "\n" + src + end + "\n")
    print("applied", name, "->", target.relative_to(root))
