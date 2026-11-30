# tools/build-galleries.py
# Builds a JSON photo list for EVERY gallery folder.
# Run it whenever you add/remove photos:  python tools/build-galleries.py

import os
import json
from PIL import Image

# Add a line here for each new gallery — that's the only change needed later
# (image folder, output JSON file, src prefix written into the JSON)
GALLERIES = [
    ("public/images",                    "public/data/home-photos.json",           "images/"),
    ("public/images/travels",            "public/data/travel-photos.json",         "images/travels/"),
    ("public/images/weddings/davis",     "public/data/weddings-davis.json",        "images/weddings/davis/"),
    ("public/images/weddings/eakles",    "public/data/weddings-eakles.json",       "images/weddings/eakles/"),
    ("public/images/weddings/england",   "public/data/weddings-england.json",      "images/weddings/england/"),
    ("public/images/weddings/phipps",    "public/data/weddings-phipps.json",       "images/weddings/phipps/"),
    ("public/images/engagements/davis",  "public/data/engagements-davis.json",     "images/engagements/davis/"),
    ("public/images/engagements/phipps", "public/data/engagements-phipps.json",    "images/engagements/phipps/"),
    ("public/images/portraits/adri-beach",    "public/data/portraits-adri-beach.json",    "images/portraits/adri-beach/"),
    ("public/images/portraits/adri-senior",   "public/data/portraits-adri-senior.json",   "images/portraits/adri-senior/"),
    ("public/images/portraits/brenden-senior","public/data/portraits-brenden-senior.json","images/portraits/brenden-senior/"),
    ("public/images/portraits/rachel-senior", "public/data/portraits-rachel-senior.json", "images/portraits/rachel-senior/"),
    ("public/images/families/carrie",    "public/data/families-carrie.json",       "images/families/carrie/"),
    ("public/images/families/mcmurtry",   "public/data/families-mcmurtry.json",     "images/families/mcmurtry/"),
]

def build_gallery(image_folder, output_file, src_prefix):
    photos = []
    for filename in sorted(os.listdir(image_folder)):
        if not filename.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
            continue
        path = os.path.join(image_folder, filename)
        with Image.open(path) as img:
            width, height = img.size
        photos.append({
            "src": f"{src_prefix}{filename}",
            "alt": os.path.splitext(filename)[0],
            "width": width,
            "height": height
        })

    # --- Story order: if tools/order/<gallery>.txt exists, sort by it ---
    # Gallery name comes from the JSON filename: weddings-davis.json -> weddings-davis.txt
    order_name = os.path.splitext(os.path.basename(output_file))[0] + ".txt"
    order_path = os.path.join("tools", "order", order_name)
    if os.path.exists(order_path):
        with open(order_path, encoding="utf-8") as f:
            order = [line.strip() for line in f if line.strip()]
        rank = {name: i for i, name in enumerate(order)}
        # Listed photos first in story order, unlisted photos after (alphabetical)
        photos.sort(key=lambda p: (0, rank[os.path.basename(p["src"])])
                    if os.path.basename(p["src"]) in rank
                    else (1, os.path.basename(p["src"])))
        print(f"  story order applied from {order_path}")

    os.makedirs(os.path.dirname(output_file), exist_ok=True)
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(photos, f, indent=2)

    print(f"{image_folder}: wrote {len(photos)} photos to {output_file}")
    
# Build every gallery in the list
for folder, output, prefix in GALLERIES:
    build_gallery(folder, output, prefix)