const TOP_SECTIONS = new Set(['search', 'cloud', 'trash']);

let selected = 'search';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const normalize = v => String(v).trim().toLowerCase();

function positionGradient() {
  const gradient = $('.gradient_left_button');
  const left = $('.container_left');
  if (!gradient || !left) return;

  const active = $('.container_image[data-value].active', left);
  gradient.style.opacity = active ? '1' : '0';
  if (!active) return;

  const top = active.offsetTop + active.offsetHeight / 2 - gradient.offsetHeight / 2;
  gradient.style.transform = `translateY(${top}px)`;
}

function syncSearchExtra(isTop, v) {
  const container = $('.container_search');
  if (!container) return;

  let extra = $('.search-extra', container);

  if (isTop && v === 'cloud') {
    if (!extra) {
      extra = document.createElement('div');
      extra.className = 'search-extra';
      extra.textContent = 'cloud';
      container.appendChild(extra);
    }
  } else if (extra) {
    extra.remove();
  }
}

function syncUI(v) {
  const isTop = TOP_SECTIONS.has(v);

  $$('.container_image[data-value]').forEach(btn => {
    btn.classList.toggle('active', normalize(btn.dataset.value) === v);
  });

  $$('.content.search, .container_search').forEach(el => {
    el.hidden = !isTop;
  });

  $$('[data-section]').forEach(el => {
    if (!el.classList.contains('search')) el.hidden = el.dataset.section !== v;
  });

  syncSearchExtra(isTop, v);
}

function setActiveSection(value) {
  if (!value) return;

  const v = normalize(value);
  const prev = selected;

  syncUI(v);
  selected = v;

  requestAnimationFrame(positionGradient);

  if (v === 'cloud' && prev !== 'cloud' && typeof fetchAndDisplayFiles === 'function') {
    fetchAndDisplayFiles();
  }
}

document.addEventListener('click', e => {
  const btn = e.target.closest('.container_image[data-value]');
  if (btn) setActiveSection(btn.dataset.value);
});

window.addEventListener('resize', positionGradient);
document.fonts?.ready.then(positionGradient);

setActiveSection(selected);