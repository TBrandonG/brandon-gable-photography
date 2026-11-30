# tools/dedupe-photos.py
# Finds exact duplicate photos WITHIN each folder under public/images.
# Dry-run (report only):   python tools/dedupe-photos.py
# Actually move dupes:     python tools/dedupe-photos.py --move

import os
import sys
import hashlib
import shutil
from collections import defaultdict

ROOT = "public/images"
MOVE = "--move" in sys.argv

def md5_of(path):
    h = hashlib.md5()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            h.update(chunk)
    return h.hexdigest()

total_dupes = 0

for folder, subdirs, files in os.walk(ROOT):
    if "_duplicates" in folder:
        continue
    photos = [f for f in files if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))]
    if not photos:
        continue

    by_hash = defaultdict(list)
    by_original = defaultdict(list)
    for filename in sorted(photos):
        path = os.path.join(folder, filename)
        by_hash[md5_of(path)].append(filename)
        # Original name = filename without the 001_ numbered prefix
        original = filename.split("_", 1)[1] if "_" in filename else filename
        by_original[original].append(filename)

    # Exact duplicates: same MD5, same folder
    for digest, names in by_hash.items():
        if len(names) > 1:
            keep, extras = names[0], names[1:]
            total_dupes += len(extras)
            print(f"\n{folder}: KEEP {keep}")
            for extra in extras:
                print(f"  DUPLICATE {extra}")
                if MOVE:
                    dest_dir = os.path.join("_duplicates", folder)
                    os.makedirs(dest_dir, exist_ok=True)
                    shutil.move(os.path.join(folder, extra),
                                os.path.join(dest_dir, extra))
                    print(f"    -> moved to {dest_dir}")

    # Same original name, different content — report only, your call
    for original, names in by_original.items():
        if len(names) > 1:
            hashes = {md5_of(os.path.join(folder, n)) for n in names}
            if len(hashes) > 1:
                print(f"\n{folder}: SAME NAME, DIFFERENT FILE — review manually: {original} -> {names}")

print(f"\n{'Moved' if MOVE else 'Found'} {total_dupes} exact duplicate(s).")
if not MOVE and total_dupes:
    print("Run again with --move to relocate them to _duplicates/.")