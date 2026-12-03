# tools/build-pages.py
# Generates every individual gallery page from ONE template.
# Run after changing the template:  python tools/build-pages.py

# (output HTML file, page title / heading, JSON file, back-link label, back-link href)
import os

PAGES = [
    ("public/weddings/davis.html",          "Adam & Lindsey",       "data/weddings-davis.json",             "Weddings",     "index.html",   "../images/weddings/davis/029_Davis_Wedding-136.jpg"),
    ("public/weddings/eakles.html",         "Anthony & Cara",       "data/weddings-eakles.json",            "Weddings",     "index.html",   "../images/weddings/eakles/004_Eakles-202.jpg"),
    ("public/weddings/england.html",        "Travis & Whitney",     "data/weddings-england.json",           "Weddings",     "index.html",   "../images/weddings/england/049_England_Wedding-157.jpg"),
    ("public/weddings/phipps.html",         "Brian & Laura",        "data/weddings-phipps.json",            "Weddings",     "index.html",   "../images/weddings/phipps/063_Phipps_Wedding-468.jpg"),
    ("public/engagements/davis.html",       "Adam & Lindsey",       "data/engagements-davis.json",          "Engagements",  "index.html",   "../images/engagements/davis/034_Davis_Engagement-9.jpg"),
    ("public/engagements/phipps.html",      "Brian & Laura",        "data/engagements-phipps.json",         "Engagements",  "index.html",   "../images/engagements/phipps/008_PhippsEngagement-29.jpg"),
    ("public/portraits/adri-beach.html",    "Adrianna - Beach",     "data/portraits-adri-beach.json",       "Portraits",    "index.html",   "../images/portraits/adri-beach/003_Adri_Beach_2021-36.jpg"),
    ("public/portraits/adri-senior.html",   "Adrianna - Senior",    "data/portraits-adri-senior.json",      "Portraits",    "index.html",   "../images/portraits/adri-senior/002_Adri_Pano-1.jpg"),
    ("public/portraits/brenden-senior.html","Brenden - Senior",     "data/portraits-brenden-senior.json",   "Portraits",    "index.html",   "../images/portraits/brenden-senior/007_B_Grad-26.jpg"),
    ("public/portraits/rachel-senior.html", "Rachel - Senior",      "data/portraits-rachel-senior.json",    "Portraits",    "index.html",   "../images/portraits/rachel-senior/012_RachPano1-1.jpg"),
    ("public/families/carrie.html",         "Carrie's Family",      "data/families-carrie.json",            "Families",     "index.html",   "../images/families/carrie/012_Carrie_Fall-3.jpg"),
    ("public/families/mcmurtry.html",       "The McMurtry Family",  "data/families-mcmurtry.json",          "Families",     "index.html",   "../images/families/mcmurtry/024_McMurtry-44.jpg"),
]

TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" href="/favicon.ico">
  <title>{title} — Brandon Gable Photography</title>
  <meta name="description" content="{title} — Brandon Gable Photography, Bowling Green, Kentucky.">
  <link rel="canonical" href="{canonical}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Brandon Gable Photography">
  <meta property="og:title" content="{title} — Brandon Gable Photography">
  <meta property="og:description" content="{title} — Brandon Gable Photography, Bowling Green, Kentucky.">
  <meta property="og:url" content="{canonical}">
  <meta property="og:image" content="{og_image}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="../css/style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Montserrat:wght@300;400;500&display=swap" rel="stylesheet">
</head>
<body>

  <header>
    <h1>Brandon Gable Photography</h1>
    <button class="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="site-nav">
      <span></span><span></span><span></span>
    </button>
    <nav id="site-nav">
      <a href="../index.html">Home</a>
      <a class="active" href="../albums/index.html#{back_slug}">Albums</a>
      <a href="../travels/index.html">Travels</a>
      <a href="../contact.html">Contact</a>
    </nav>
  </header>

  <main class="gallery-main">
    <div class="gallery-bar">
      <a class="back-btn" href="{back_href}#{slug}">&larr; {back_label}</a>
      <h1>{title}</h1>
    </div>

    <a class="floating-back" href="{back_href}#{slug}">&larr; {back_label}</a>

    <div class="power-image">
     <img src="{power}" alt="{title}">
    </div>

    <div class="gallery" data-json="{json}" data-base="../" data-power="{power}"></div>
  </main>

  <script src="../js/nav.js"></script>
  <script src="../js/masonry.js"></script>
</body>
</html>
"""

for output, title, json_file, back_label, back_href, power in PAGES:
    slug = os.path.splitext(os.path.basename(output))[0]  # davis.html -> davis
    back_slug = back_label.lower()
    canonical = "https://brandongablephotography.com/" + output.removeprefix("public/")
    og_image = "https://brandongablephotography.com/" + power.removeprefix("../")
    html = TEMPLATE.format(
        title=title,
        json=json_file,
        back_label=back_label,
        back_href=back_href,
        power=power,
        slug=slug,
        back_slug=back_slug,
        canonical=canonical,
        og_image=og_image
    )
    with open(output, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Wrote {output} — {title}")

print("Done. All gallery pages generated.")