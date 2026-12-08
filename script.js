// Presentation controls for the RELI 77 gallery walk.
document.documentElement.classList.add('js');

const slides = Array.from(document.querySelectorAll('.slide'));
const numEl = document.getElementById('slide-num');
const totalEl = document.getElementById('slide-total');
const bar = document.getElementById('progress-bar');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let current = 0;

totalEl.textContent = slides.length;

function setCurrent(i) {
  current = i;
  numEl.textContent = i + 1;
  bar.style.width = ((i + 1) / slides.length) * 100 + '%';
  slides.forEach((s, j) => s.classList.toggle('is-active', j === i));
}

function goTo(i) {
  const target = slides[Math.max(0, Math.min(slides.length - 1, i))];
  target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}

// The slide crossing the middle of the screen is the current one.
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) setCurrent(slides.indexOf(entry.target));
  });
}, { rootMargin: '-50% 0px -50% 0px' });
slides.forEach((s) => observer.observe(s));
setCurrent(0);

// Keyboard: arrows, space, Page Up/Down, Home/End, F for full screen.
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const onButton = e.target.closest('button, a');
  if (onButton && (e.key === ' ' || e.key === 'Enter')) return;

  const next = ['ArrowRight', 'ArrowDown', 'PageDown', ' '];
  const prev = ['ArrowLeft', 'ArrowUp', 'PageUp'];
  if (next.includes(e.key)) { e.preventDefault(); goTo(current + 1); }
  else if (prev.includes(e.key)) { e.preventDefault(); goTo(current - 1); }
  else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
  else if (e.key === 'End') { e.preventDefault(); goTo(slides.length - 1); }
  else if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); }
});

document.getElementById('next').addEventListener('click', () => goTo(current + 1));
document.getElementById('prev').addEventListener('click', () => goTo(current - 1));
document.getElementById('fullscreen').addEventListener('click', toggleFullscreen);

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.();
  }
}

// Three sacrifices: highlight one row of the comparison table.
const table = document.querySelector('.compare');
document.querySelectorAll('.row-buttons button').forEach((btn) => {
  btn.addEventListener('click', () => {
    const wasOn = btn.getAttribute('aria-pressed') === 'true';
    document.querySelectorAll('.row-buttons button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    table.querySelectorAll('tbody tr').forEach((tr) => tr.classList.remove('is-lit'));
    if (wasOn) {
      table.classList.remove('has-focus');
    } else {
      btn.setAttribute('aria-pressed', 'true');
      table.classList.add('has-focus');
      table.querySelector(`tbody tr[data-row="${btn.dataset.row}"]`).classList.add('is-lit');
    }
  });
});

// One person at a time: 100 customers, one gives up milk.
const crowd = document.getElementById('crowd');
for (let i = 0; i < 100; i++) crowd.appendChild(document.createElement('span'));
const fastBtn = document.getElementById('fast-btn');
const caption = document.getElementById('crowd-caption');
fastBtn.addEventListener('click', () => {
  const on = fastBtn.getAttribute('aria-pressed') !== 'true';
  fastBtn.setAttribute('aria-pressed', String(on));
  crowd.children[44].classList.toggle('fasting', on);
  fastBtn.textContent = on ? 'Reset' : 'One person gives up milk';
  caption.textContent = on
    ? 'One person stopped. 99 still buy, so the dairy still separates the calves.'
    : '100 customers are buying milk. The dairy keeps running.';
});
