// Albums peek carousel — infinite wrap, swipe, arrows, dots, keyboard
const track = document.querySelector('.carousel-track');
const dots = document.querySelectorAll('.carousel-dots .dot');
const realSlides = document.querySelectorAll('.carousel-slide');
const count = realSlides.length; // 4

// Clone last slide to the front, first slide to the back
track.prepend(realSlides[count - 1].cloneNode(true));
track.append(realSlides[0].cloneNode(true));

const slides = document.querySelectorAll('.carousel-slide'); // now 6
let index = 1; // 1 = Weddings (0 is the Families clone)
const GAP = 16;

function slideWidth() {
  return slides[0].offsetWidth + GAP;
}

function render(animate = true) {
  track.style.transition = animate ? 'transform 0.5s ease' : 'none';
  track.style.transform = `translateX(-${index * slideWidth()}px)`;

  // Which real album is centered? (0=Weddings ... 3=Families)
  const realIndex = (index - 1 + count) % count;
  dots.forEach((dot, d) => dot.classList.toggle('active', d === realIndex));
  slides.forEach((slide, s) => slide.classList.toggle('active', s === index));
}

function goTo(i) {
  index = i;
  render();
}

// After animating onto a clone, jump (no animation) to the real slide
track.addEventListener('transitionend', () => {
  if (index === 0) { index = count; render(false); }          // Families clone -> real Families
  if (index === count + 1) { index = 1; render(false); }      // Weddings clone -> real Weddings
});

document.querySelector('.carousel-btn.next')
  .addEventListener('click', () => goTo(index + 1));
document.querySelector('.carousel-btn.prev')
  .addEventListener('click', () => goTo(index - 1));

dots.forEach((dot, d) =>
  dot.addEventListener('click', () => goTo(d + 1))); // +1 for the clone offset

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') goTo(index + 1);
  if (e.key === 'ArrowLeft') goTo(index - 1);
});

// Finger swipe / mouse drag — either direction
let startX = null;

track.addEventListener('touchstart', (e) => {
  startX = e.touches[0].clientX;
}, { passive: true });

track.addEventListener('touchend', (e) => {
  if (startX === null) return;
  const diff = startX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) goTo(index + (diff > 0 ? 1 : -1));
  startX = null;
});

track.addEventListener('mousedown', (e) => { startX = e.clientX; });
track.addEventListener('mouseup', (e) => {
  if (startX === null) return;
  const diff = startX - e.clientX;
  if (Math.abs(diff) > 50) goTo(index + (diff > 0 ? 1 : -1));
  startX = null;
});

// Recenter on window resize (slide width is in vw, so it changes)
window.addEventListener('resize', () => render(false));

// Start centered on Weddings, no opening animation
render(false);