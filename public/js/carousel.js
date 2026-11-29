// Albums carousel — wrap-around, swipe, arrows, dots, keyboard
const track = document.querySelector('.carousel-track');
const slides = document.querySelectorAll('.carousel-slide');
const dots = document.querySelectorAll('.carousel-dots .dot');
let index = 0; // 0 = Weddings, centered on load

function goTo(i) {
  // Wrap-around: -1 becomes last slide, 4 becomes first slide
  index = (i + slides.length) % slides.length;
  track.style.transform = `translateX(-${index * 100}%)`;
  dots.forEach((dot, d) => dot.classList.toggle('active', d === index));
}

document.querySelector('.carousel-btn.next')
  .addEventListener('click', () => goTo(index + 1));
document.querySelector('.carousel-btn.prev')
  .addEventListener('click', () => goTo(index - 1));

dots.forEach((dot, d) =>
  dot.addEventListener('click', () => goTo(d)));

// Keyboard arrows
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') goTo(index + 1);
  if (e.key === 'ArrowLeft') goTo(index - 1);
});

// Finger swipe (and mouse drag) — either direction
let startX = null;

track.addEventListener('touchstart', (e) => {
  startX = e.touches[0].clientX;
}, { passive: true });

track.addEventListener('touchend', (e) => {
  if (startX === null) return;
  const diff = startX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) goTo(index + (diff > 0 ? 1 : -1)); // swipe left = next
  startX = null;
});

track.addEventListener('mousedown', (e) => { startX = e.clientX; });
track.addEventListener('mouseup', (e) => {
  if (startX === null) return;
  const diff = startX - e.clientX;
  if (Math.abs(diff) > 50) goTo(index + (diff > 0 ? 1 : -1));
  startX = null;
});