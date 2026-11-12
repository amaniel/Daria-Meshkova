document.documentElement.classList.add('js');
const root = document.documentElement;

// Год в футере
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Тема: светлая / тёмная =====
const media = window.matchMedia('(prefers-color-scheme: dark)');
const currentTheme = () => root.dataset.theme || (media.matches ? 'dark' : 'light');
function syncThemeColor() {
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
    m.setAttribute('content', currentTheme() === 'dark' ? '#1b1f18' : '#f4ede1');
    m.removeAttribute('media');
  });
}
document.querySelector('.theme-toggle').addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
  syncThemeColor();
});
if (root.dataset.theme) syncThemeColor();

// ===== Шапка и меню =====
const nav = document.querySelector('.nav');
const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 10);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const toggle = document.querySelector('.nav__toggle');
const menu = document.getElementById('menu');
const setMenu = open => {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  menu.classList.toggle('is-open', open);
};
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('click', e => { if (!nav.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// ===== Появление блоков =====
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ===== Плавающая кнопка записи (телефон): видна после первого экрана, прячется у контактов =====
const fab = document.querySelector('.fab');
const hero = document.querySelector('.hero');
const contacts = document.getElementById('contacts');
let heroGone = false, contactsVisible = false;
const updFab = () => fab.classList.toggle('is-visible', heroGone && !contactsVisible);
new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting; updFab(); }, { threshold: 0.15 }).observe(hero);
new IntersectionObserver(([e]) => { contactsVisible = e.isIntersecting; updFab(); }).observe(contacts);

// ===== Слайдер дипломов =====
const slider = document.querySelector('.slider');
const slides = [...slider.querySelectorAll('.slide')];
const bar = document.querySelector('.slider__progress span');
const [prevBtn, nextBtn] = document.querySelectorAll('.slider__controls .round-btn');

function updateSlider() {
  const max = slider.scrollWidth - slider.clientWidth;
  const ratio = max > 0 ? slider.scrollLeft / max : 1;
  const visible = Math.min(1, slider.clientWidth / slider.scrollWidth);
  bar.style.width = (visible * 100) + '%';
  bar.style.transform = `translateX(${ratio * (1 / visible - 1) * 100}%)`;
  prevBtn.disabled = slider.scrollLeft <= 2;
  nextBtn.disabled = slider.scrollLeft >= max - 2;
}
slider.addEventListener('scroll', updateSlider, { passive: true });
window.addEventListener('resize', updateSlider);
window.addEventListener('load', updateSlider);
updateSlider();

[prevBtn, nextBtn].forEach(btn => btn.addEventListener('click', () => {
  const step = slides[0].getBoundingClientRect().width + 22;
  slider.scrollBy({ left: step * Number(btn.dataset.dir), behavior: 'smooth' });
}));

// ===== Лайтбокс =====
const box = document.querySelector('.lightbox');
const boxImg = box.querySelector('img');
const boxCap = box.querySelector('figcaption');
const boxCount = box.querySelector('.lightbox__count');
let current = 0;

function show(i) {
  current = (i + slides.length) % slides.length;
  const s = slides[current];
  boxImg.src = s.dataset.full;
  boxImg.alt = s.dataset.caption;
  boxCap.textContent = s.dataset.caption;
  boxCount.textContent = `${current + 1} / ${slides.length}`;
  // подгружаем соседей заранее
  [current + 1, current - 1].forEach(j => { new Image().src = slides[(j + slides.length) % slides.length].dataset.full; });
}
slides.forEach((s, i) => s.addEventListener('click', () => { show(i); box.showModal(); }));
box.querySelector('.lightbox__close').addEventListener('click', () => box.close());
box.querySelectorAll('.lightbox__nav').forEach(b =>
  b.addEventListener('click', e => { e.stopPropagation(); show(current + Number(b.dataset.dir)); }));
box.addEventListener('click', e => { if (e.target === box || e.target.classList.contains('lightbox__fig')) box.close(); });
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') show(current + 1);
  if (e.key === 'ArrowLeft') show(current - 1);
});
let x0 = null;
box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
box.addEventListener('touchend', e => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0;
  if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  x0 = null;
});
