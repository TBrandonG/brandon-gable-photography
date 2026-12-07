// public/js/masonry.js
// Fetches the photo list, shuffles it, builds <img> tags, lays out masonry,
// and provides a lightbox for viewing photos large.

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

let lastCols = null;
function layoutMasonry() {
  const gallery = document.querySelector('.gallery');
  if (!gallery) return;

  const items = Array.from(gallery.querySelectorAll('img'));

  const w = gallery.clientWidth || window.innerWidth;
  let cols = 3;
  if (w <= 600) cols = 1;
  else if (w <= 900) cols = 2;
  lastCols = cols;

  gallery.innerHTML = '';
  const columns = [];
  const heights = [];
  for (let i = 0; i < cols; i++) {
    const col = document.createElement('div');
    col.className = 'masonry-column';
    gallery.appendChild(col);
    columns.push(col);
    heights.push(0);
  }

  const gap = 16;
  const colWidth = gallery.clientWidth / cols;

  items.forEach(img => {
    let shortest = 0;
    for (let i = 1; i < cols; i++) {
      if (heights[i] < heights[shortest]) shortest = i;
    }
    columns[shortest].appendChild(img);

    let ratio = 0.75;
    if (img.naturalWidth > 0) {
      ratio = img.naturalHeight / img.naturalWidth;
    } else if (img.getAttribute('width') && img.getAttribute('height')) {
      ratio = parseInt(img.getAttribute('height')) / parseInt(img.getAttribute('width'));
    }
    heights[shortest] += colWidth * ratio + gap;
  });
}

// ---------- Lightbox ----------
let lightboxPhotos = []; // [{src, alt}] in display order
let lightboxIndex = 0;
let lightboxEl = null;

function buildLightbox() {
  lightboxEl = document.createElement('div');
  lightboxEl.className = 'lightbox';
  lightboxEl.innerHTML = `
    <button class="lightbox-btn lightbox-close" aria-label="Close">&times;</button>
    <button class="lightbox-btn lightbox-prev" aria-label="Previous photo">&#8249;</button>
    <img class="lightbox-img" alt="">
    <button class="lightbox-btn lightbox-next" aria-label="Next photo">&#8250;</button>
    <div class="lightbox-counter"></div>
  `;
  document.body.appendChild(lightboxEl);

  lightboxEl.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  lightboxEl.querySelector('.lightbox-prev').addEventListener('click', (e) => { e.stopPropagation(); stepLightbox(-1); });
  lightboxEl.querySelector('.lightbox-next').addEventListener('click', (e) => { e.stopPropagation(); stepLightbox(1); });

  // Click backdrop (not the photo) to close
  lightboxEl.addEventListener('click', (e) => {
    if (e.target === lightboxEl) closeLightbox();
  });

  // Swipe
  let startX = null;
  lightboxEl.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  lightboxEl.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (dx > 50) stepLightbox(-1);
    else if (dx < -50) stepLightbox(1);
    startX = null;
  });

  document.addEventListener('keydown', (e) => {
    if (!lightboxEl.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });
}

function openLightbox(index) {
  if (window.innerWidth <= 600) return;  // no lightbox on phones — images are already ~full size
  if (!lightboxEl) buildLightbox();
  lightboxIndex = index;
  showLightboxPhoto();
  lightboxEl.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightboxEl.classList.remove('open');
  document.body.style.overflow = '';
}

function stepLightbox(dir) {
  lightboxIndex = (lightboxIndex + dir + lightboxPhotos.length) % lightboxPhotos.length;
  showLightboxPhoto();
}

function showLightboxPhoto() {
  const photo = lightboxPhotos[lightboxIndex];
  const img = lightboxEl.querySelector('.lightbox-img');
  img.src = photo.src;
  img.alt = photo.alt;
  lightboxEl.querySelector('.lightbox-counter').textContent =
    `${lightboxIndex + 1} / ${lightboxPhotos.length}`;

  // Preload neighbors so next/prev feels instant
  [1, -1].forEach(dir => {
    const n = lightboxPhotos[(lightboxIndex + dir + lightboxPhotos.length) % lightboxPhotos.length];
    const preload = new Image();
    preload.src = n.src;
  });
}
// ---------- End Lightbox ----------

async function buildGallery() {
  const gallery = document.querySelector('.gallery');
  if (!gallery) return;

  const jsonFile = gallery.dataset.json;
  const base = gallery.dataset.base || '';

  const response = await fetch(base + jsonFile);
  const photos = await response.json();

  // Power image is shown large at the top — don't repeat it in the masonry
  const powerFile = gallery.dataset.power?.split('/').pop();
  const visiblePhotos = powerFile
    ? photos.filter(p => !p.src.endsWith(powerFile))
    : photos;

  if (gallery.dataset.shuffle === 'true') {
    shuffle(visiblePhotos);
  }

  // Lightbox list: power image first (if any), then masonry in display order
  const powerImg = document.querySelector('.power-image img');
  lightboxPhotos = [];
  if (powerImg) {
    lightboxPhotos.push({ src: powerImg.src, alt: powerImg.alt });
    powerImg.style.cursor = 'zoom-in';
    powerImg.addEventListener('click', () => openLightbox(0));
  }
  const offset = lightboxPhotos.length;
  visiblePhotos.forEach(photo => {
    lightboxPhotos.push({ src: base + photo.src, alt: photo.alt });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('loaded');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  visiblePhotos.forEach((photo, i) => {
    const img = document.createElement('img');
    img.src = base + photo.src;
    img.alt = photo.alt;
    img.width = photo.width;
    img.height = photo.height;
    img.loading = 'lazy';
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => openLightbox(i + offset));
    observer.observe(img);
    gallery.appendChild(img);
  });

  layoutMasonry();
  requestAnimationFrame(layoutMasonry);
  setTimeout(layoutMasonry, 350);
}

window.addEventListener('load', buildGallery);

let resizeTimer;
window.addEventListener('resize', () => {
  const gallery = document.querySelector('.gallery');
  if (!gallery) return;
  const w = gallery.clientWidth || window.innerWidth;
  const cols = w <= 600 ? 1 : (w <= 900 ? 2 : 3);
  if (cols === lastCols) return;
  lastCols = cols;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(layoutMasonry, 200);
});