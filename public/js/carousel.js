// Peek carousel with cloned slides for seamless wrap-around.
// Supports: arrows, dots, keyboard, swipe/drag, tap-to-open, URL hash start (#england).
(function () {
  const track = document.querySelector('.carousel-track');
  if (!track) return;

  const realSlides = [...track.querySelectorAll('.carousel-slide')];
  const count = realSlides.length;
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');
  const dotsContainer = document.querySelector('.carousel-dots');

  // Clone TWO slides on each end so peeks are filled even during wrap
  const CLONES = 2;
  for (let i = 0; i < CLONES; i++) {
    const endClone = realSlides[i % count].cloneNode(true);
    endClone.classList.add('clone');
    track.appendChild(endClone);
  }
  for (let i = CLONES - 1; i >= 0; i--) {
    const startClone = realSlides[(count - CLONES + i) % count].cloneNode(true);
    startClone.classList.add('clone');
    track.insertBefore(startClone, track.firstChild);
  }

  const slides = [...track.querySelectorAll('.carousel-slide')];

  // Preload + decode cover images so slides appear instantly
  realSlides.forEach(s => {
    const img = s.querySelector('img');
    if (img) {
      const preload = new Image();
      preload.src = img.src;
      preload.decode().catch(() => {});
    }
  });

  // Build dots
  const dots = [];
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot';
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      dot.addEventListener('click', () => goTo(i + CLONES));
      dotsContainer.appendChild(dot);
      dots.push(dot);
    }
  }

  let index = CLONES; // first real slide
  let isAnimating = false;
  let unlockTimer = null;

  function slideWidth() {
    return slides[0].offsetWidth + 16; // slide width + gap
  }

  function render(animate) {
    track.style.transition = animate ? 'transform 0.4s ease' : 'none';
    track.style.transform = `translateX(${-index * slideWidth()}px)`;

    // Instant jumps (animate=false) must not fade — that fade is the flash
    if (!animate) track.classList.add('no-anim');

    const realIndex = (index - CLONES + count) % count;
    slides.forEach((s, i) => s.classList.toggle('active', i === index));
    dots.forEach((d, i) => d.classList.toggle('active', i === realIndex));

    if (!animate) {
      void track.offsetHeight; // apply instantly before re-enabling transitions
      track.classList.remove('no-anim');
    }
  }

  function goTo(newIndex) {
    if (isAnimating) return;
    isAnimating = true;
    index = newIndex;
    render(true);
    clearTimeout(unlockTimer);
    unlockTimer = setTimeout(() => { isAnimating = false; }, 450);
  }

  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }

  function jumpIfClone() {
    if (index < CLONES) {
      index += count;
      render(false);
      void track.offsetHeight;
    } else if (index >= CLONES + count) {
      index -= count;
      render(false);
      void track.offsetHeight;
    }
  }

  track.addEventListener('transitionend', (e) => {
    if (e.target !== track || e.propertyName !== 'transform') return;
    isAnimating = false;
    clearTimeout(unlockTimer);
    jumpIfClone();
  });

  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });

  // Swipe / tap handling.
  // Taps navigate manually (pointerup) so we never depend on the
  // browser generating a click event after touch — on some phones
  // that click never arrives for slides inside the transformed track.
  let startX = null;
  let startTime = 0;
  let downTarget = null;

  track.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
    startTime = Date.now();
    downTarget = e.target;
    // If a slide is still animating, snap it to rest so this
    // tap's down/up both land on the same (stationary) slide
    if (isAnimating) {
      isAnimating = false;
      clearTimeout(unlockTimer);
      jumpIfClone();
      render(false);
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    const dt = Date.now() - startTime;

    if (dx > 50) {
      prev();
    } else if (dx < -50) {
      next();
    } else if (Math.abs(dx) < 10 && dt < 500) {
      // It's a tap — open the tapped slide's page
      const link = downTarget?.closest('a.carousel-slide');
      if (link) {
        e.preventDefault();
        window.location.href = link.href;
      }
    }
    startX = null;
    downTarget = null;
  });

  window.addEventListener('pointercancel', () => {
    startX = null;
    downTarget = null;
  });

  window.addEventListener('resize', () => render(false));

  // Start from URL hash if present (e.g. index.html#england)
  const hash = location.hash.replace('#', '');
  if (hash) {
    const target = realSlides.findIndex(s => s.dataset.slide === hash);
    if (target >= 0) index = target + CLONES;
  }
  render(false);
})();