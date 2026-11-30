# tools/build-pages.py
# Generates every individual gallery page from ONE template.
# Run after changing the template:  python tools/build-pages.py

# (output HTML file, page title / heading, JSON file, back-link label, back-link href)
PAGES = [
    ("public/weddings/davis.html",    "Adam & Lindsey",      "data/weddings-davis.json",        "Weddings",    "index.html"),
    ("public/weddings/eakles.html",   "Anthony & Cara",      "data/weddings-eakles.json",       "Weddings",    "index.html"),
    ("public/weddings/england.html",  "Travis & Whitney",    "data/weddings-england.json",      "Weddings",    "index.html"),
    ("public/weddings/phipps.html",   "Brian & Laura",       "data/weddings-phipps.json",       "Weddings",    "index.html"),
    ("public/engagements/davis.html", "Adam & Lindsey",      "data/engagements-davis.json",     "Engagements", "index.html"),
    ("public/engagements/phipps.html","Brian & Laura",       "data/engagements-phipps.json",    "Engagements", "index.html"),
    ("public/portraits/adri-beach.html",    "Adrianna - Beach",  "data/portraits-adri-beach.json",    "Portraits", "index.html"),
    ("public/portraits/adri-senior.html",   "Adrianna - Senior", "data/portraits-adri-senior.json",   "Portraits", "index.html"),
    ("public/portraits/brenden-senior.html","Brenden - Senior",  "data/portraits-brenden-senior.json","Portraits", "index.html"),
    ("public/portraits/rachel-senior.html", "Rachel - Senior",   "data/portraits-rachel-senior.json", "Portraits", "index.html"),
    ("public/families/carrie.html",   "Carrie's Family",     "data/families-carrie.json",       "Families",    "index.html"),
    ("public/families/mcmurtry.html", "The McMurtry Family", "data/families-mcmurtry.json",     "Families",    "index.html"),
]

TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title} — Brandon Gable Photography</title>
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>

  <header>
    <h1>Brandon Gable Photography</h1>
    <nav>
      <a href="../index.html">Home</a>
      <a class="active" href="../albums/index.html">Albums</a>
      <a href="../travels/index.html">Travels</a>
      <a href="../contact.html">Contact</a>
    </nav>
  </header>

  <main class="gallery-main">
    <div class="gallery-bar">
      <a class="back-btn" href="{back_href}">&larr; {back_label}</a>
      <h1>{title}</h1>
    </div>

    <div class="gallery" data-json="{json}" data-base="../"></div>
  </main>

  <script src="../js/masonry.js"></script>
</body>
</html>
"""

for output, title, json_file, back_label, back_href in PAGES:
    html = TEMPLATE.format(
        title=title,
        json=json_file,
        back_label=back_label,
        back_href=back_href
    )
    with open(output, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Wrote {output} — {title}")

print("Done. All gallery pages generated.")