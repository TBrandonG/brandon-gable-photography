# Brandon Gable Photography

Personal photography portfolio site, rebuilt from Squarespace onto GCP (Firebase Hosting) in Nov–Dec 2026.
Live at https://brandongablephotography.com

## How this site works (30-second version)

- Static HTML/CSS/JS in `public/` — that's the web root Firebase serves.
- Photos are **NOT in Git** (gitignored). They live in a Cloud Storage bucket:
  `gs://brandon-gable-photography-photos/images/`
- Two Python scripts generate the data/pages:
  - `tools/build-galleries.py` — scans `public/images/**`, writes photo lists (with dimensions) to `public/data/*.json`. Applies story order from `tools/order/*.txt` when present.
  - `tools/build-pages.py` — generates the 12 individual gallery pages from one template (title, back button, power image, etc. are in its `PAGES` list).
- `public/js/masonry.js` — builds masonry galleries from the JSON (shuffles Home/Travels only), plus the lightbox.
- `public/js/carousel.js` — peek carousel for Albums + category pages. **Taps navigate manually in `pointerup`** (some phones never fire click events inside the transformed track — do not "simplify" this back to plain link clicks).

## Deploying (you don't, anymore)

GitHub Actions deploys automatically (`.github/workflows/deploy.yml`):

- Push to **any branch** → deploys to a Firebase **preview channel** named after the branch (30-day expiry). Check the Actions tab for the channel URL.
- Push/merge to **`main`** → deploys to **production**.

CI authenticates to GCP via Workload Identity Federation (no key files). It downloads photos from the bucket, runs both Python builders, then deploys. Your desktop never deploys.

**Standard change flow:** branch → commit → push → check preview URL → merge to `main` → prod deploys itself.

## Adding new photos

1. Drop JPGs into the right folder under `public/images/` (e.g. `public/images/weddings/davis/`). Numbered prefixes (`001_`, `002_`…) keep sort order sane.
2. Upload them to the bucket (incremental — only new/changed files transfer):

   `gcloud storage rsync -r public\images gs://brandon-gable-photography-photos/images`

3. If a gallery has a story-order file in `tools/order/`, add the new filenames to it in the position you want them to appear (unlisted photos append at the end alphabetically).
4. Commit + push. CI regenerates JSON/pages and deploys. **Do not skip step 2** — CI pulls photos from the bucket, not from your laptop.

To swap Home/Travels photos: just add/remove files in `public/images/` (home) or `public/images/travels/`, rsync, push. Order is shuffled at runtime.

## Adding a new gallery (e.g. a new wedding)

1. Create folders: `public/images/weddings/<slug>/` (+ a `.gitkeep` inside so Git keeps the folder) and put the photos there.
2. Add a cover image at `public/images/weddings/<slug>-cover.jpg` (copy one photo from the gallery).
3. In `tools/build-galleries.py`, add an entry to `GALLERIES`: output JSON name (e.g. `weddings-<slug>`) + image folder.
4. In `tools/build-pages.py`, add an entry to `PAGES`: output path (`weddings/<slug>.html`), title, JSON name, back label/href, and **power image** path (the big photo at the top — pick one *different* from the cover; it's auto-excluded from the masonry below).
5. Add a slide to the category page (`public/weddings/index.html`): copy an existing `<a class="carousel-slide">` block, update href, image, title, and `data-slide="<slug>"` (this makes the back button return to the right slide).
6. Optional: create `tools/order/weddings-<slug>.txt` listing filenames in story order.
7. Rsync photos to the bucket, commit, push to a branch, verify on the preview URL, merge to `main`.

## Adding a new static page

Copy an existing page (e.g. `public/contact.html`), adjust relative paths (`../` per folder depth), set the current nav item to `<span class="active" aria-current="page">`, add the page to every other page's nav if it belongs there. Commit/push as usual. (Gallery pages are generated — edit `tools/build-pages.py`'s TEMPLATE instead of the generated HTML.)

## Local development

- Open the project in VS Code, use the **Live Server** extension to preview (`fetch()` of JSON fails on `file://`).
- After adding photos locally, run `python tools/build-galleries.py` (and `build-pages.py` if pages changed) to refresh JSON/HTML before previewing. CI does this automatically on push, but Live Server needs it done locally.
- Requires: Python + Pillow, Node (Firebase CLI), gcloud CLI.

## Key facts & resources

- **GCP project:** `brandon-gable-photography` (number 236727026021), Blaze plan, $5/mo budget alert set.
- **Hosting:** Firebase Hosting, site `brandon-gable-photography`. Custom domain brandongablephotography.com (registered at GoDaddy, expires Nov 5, 2027). `www` CNAMEs to the web.app domain.
- **Photo bucket:** `gs://brandon-gable-photography-photos` (us-central1).
- **CI identity:** service account `github-deployer@brandon-gable-photography.iam.gserviceaccount.com` (Firebase Hosting Admin + Storage Object Viewer on the bucket), via Workload Identity pool `github-pool` / provider `github-provider`, locked to repo `TBrandonG/brandon-gable-photography`.
- **Contact form:** Formspree endpoint `https://formspree.io/f/mzernbrw`, delivers to photobg@gmail.com. Instagram: @BrandonGablePhoto.
- **Theme:** ivory (`--bg #FAF7F2`), Cormorant Garamond headings + Montserrat body. Header heights: desktop 117px / mobile 81px via `--header-h` (gallery bar sticky offset depends on it — re-measure if header size changes).

## Troubleshooting

- **Deploy fails with 429 storage quota:** Firebase keeps a full copy per version. Console → Hosting → site → release storage settings → keep 2–3 releases; delete old versions.
- **Changes not showing on phone:** browser cache. HTML/JS/CSS have `no-cache` headers (firebase.json), but hard-refresh or use incognito to be sure.
- **CI deploy has no photos:** you forgot the bucket rsync (step 2 under Adding photos), or the bucket path changed.
- **Carousel tap does nothing on phone:** see the `pointerup` note under "How this site works" — that's deliberate, don't remove it.

## Roadmap (as of Dec 2026)

- Mobile hamburger nav + SEO basics (meta/OG tags, sitemap.xml, robots.txt)
- Larger desktop header revisit (~229px; 117px is temporary)
- Cloud Run lab (containerize site, Artifact Registry, `gcloud run deploy`)
- C# API lab (`GET /api/photos`)
- Client logins (Firebase Auth + Cloud Run) for private galleries
- Terraform after manual Cloud Run works