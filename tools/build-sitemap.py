"""Generate public/sitemap.xml from the HTML files that actually exist."""
import os

BASE = "https://brandongablephotography.com"
PUBLIC = "public"
SKIP = {"404.html"}

urls = []
for root, dirs, files in os.walk(PUBLIC):
    for f in files:
        if not f.endswith(".html") or f in SKIP:
            continue
        path = os.path.relpath(os.path.join(root, f), PUBLIC).replace(os.sep, "/")
        if path == "index.html":
            url = BASE + "/"
        elif path.endswith("/index.html"):
            url = BASE + "/" + path[: -len("index.html")]  # keep trailing slash
        else:
            url = BASE + "/" + path
        urls.append(url)

urls.sort()

lines = ['<?xml version="1.0" encoding="UTF-8"?>',
         '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u in urls:
    lines.append(f"  <url><loc>{u}</loc></url>")
lines.append("</urlset>")

with open(os.path.join(PUBLIC, "sitemap.xml"), "w", encoding="utf-8") as fh:
    fh.write("\n".join(lines) + "\n")

print(f"Wrote sitemap.xml with {len(urls)} URLs")