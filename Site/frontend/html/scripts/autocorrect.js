const container = document.querySelector('.container_under_head');
const container_left = document.querySelector('.container_left');
const png_unfolder = document.querySelector('.png_unfolder');
const container_image = document.querySelector('.container_image');
const unfolderBtn = document.querySelector('.png_unfolder');

function setSidebarState(isCollapsed) {
  if (!container_left) return;
  container_left.classList.toggle('collapsed', isCollapsed);
}

if (unfolderBtn) {
  unfolderBtn.addEventListener('click', () => {
    const isNowCollapsed = !container_left.classList.contains('collapsed');
    setSidebarState(isNowCollapsed);
  });
}

function handleResize() {
  const isSmallScreen = window.innerWidth < 800;
  if (isSmallScreen) {
    setSidebarState(true);
  }
}

window.addEventListener('resize', handleResize);
handleResize();

document.querySelectorAll('.container_for_files').forEach(el => {
  let timer;
  el.addEventListener('scroll', () => {
    el.classList.add('scrolling');
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('scrolling'), 800);
  });
});

(() => {
  const area = document.querySelector('.container_for_files');
  if (!area) { console.warn('[rubber-band] контейнер не найден'); return; }

  const cs = getComputedStyle(area);
  if (cs.position === 'static') area.style.position = 'relative';
  area.style.userSelect = 'none';
  area.style.webkitUserSelect = 'none';
  area.style.touchAction = 'none';
  area.style.overscrollBehavior = 'contain';

  const files = () => [...area.querySelectorAll('.file-item')];

  const box = document.createElement('div');
  box.className = 'selection-box';
  Object.assign(box.style, {
    position: 'absolute',
    borderRadius: '10px',
    backgroundColor: 'rgba(83, 83, 83, 0.15)',
    backgroundImage: 'radial-gradient(circle at var(--gx, 50%) 50%, #CE5456, #92749B)',
    backgroundOrigin: 'border-box',
    backgroundClip: 'border-box',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    padding: '1px',
    boxSizing: 'border-box',
    WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
    WebkitMaskComposite: 'xor',
    mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
    maskComposite: 'exclude',
    pointerEvents: 'none',
    zIndex: 10,
    display: 'none',
    top: 0, left: 0, width: 0, height: 0,
  });
  area.appendChild(box);

  new MutationObserver(() => {
    if (!area.contains(box)) area.appendChild(box);
  }).observe(area, { childList: true });

  let startClientX = 0, startClientY = 0;
  let dragging = false, didDrag = false, additive = false;
  let initialSelected = new Set();
  let pointerId = null, autoScrollRAF = null;
  let lastClientX = 0, lastClientY = 0;
  let frozenScrollTop = 0;
  let autoScrolling = false;

  area.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;

    startClientX = e.clientX;
    startClientY = e.clientY;

    dragging = true; didDrag = false;
    additive = e.ctrlKey || e.metaKey;
    pointerId = e.pointerId;
    lastClientX = e.clientX; lastClientY = e.clientY;

    frozenScrollTop = area.scrollTop;

    initialSelected = new Set(
      files().filter(f => f.classList.contains('selected')).map(f => f.dataset.id)
    );
    if (!additive) files().forEach(f => f.classList.remove('selected'));

    Object.assign(box.style, {
      display: 'block',
      left: '0px', top: '0px', width: '0px', height: '0px',
    });

    e.preventDefault();
    try { area.setPointerCapture(e.pointerId); } catch {}
  });

  area.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    lastClientX = e.clientX; lastClientY = e.clientY;

    if (!autoScrolling && area.scrollTop !== frozenScrollTop) {
      area.scrollTop = frozenScrollTop;
    }

    updateSelection();
    startAutoScroll();
  });

  function updateSelection() {
    const rect = area.getBoundingClientRect();

    const left = Math.min(startClientX, lastClientX);
    const top = Math.min(startClientY, lastClientY);
    const width = Math.abs(lastClientX - startClientX);
    const height = Math.abs(lastClientY - startClientY);

    if (width > 3 || height > 3) didDrag = true;

    Object.assign(box.style, {
      left: (left - rect.left + area.scrollLeft) + 'px',
      top: (top - rect.top + area.scrollTop) + 'px',
      width: width + 'px',
      height: height + 'px',
    });

    const selRect = { left, top, right: left + width, bottom: top + height };

    files().forEach(file => {
      const r = file.getBoundingClientRect();
      const intersects = !(
        r.right < selRect.left || r.left > selRect.right ||
        r.bottom < selRect.top || r.top > selRect.bottom
      );
      const id = file.dataset.id;
      if (intersects) file.classList.add('selected');
      else if (!(additive && initialSelected.has(id))) file.classList.remove('selected');
    });
  }

  function startAutoScroll() {
    if (autoScrollRAF) return;
    const step = () => {
      if (!dragging) { autoScrollRAF = null; return; }
      const rect = area.getBoundingClientRect();
      const edge = 30;
      let dy = 0;
      if (lastClientY < rect.top + edge) dy = -12;
      else if (lastClientY > rect.bottom - edge) dy = 12;
      if (dy) {
        autoScrolling = true;
        area.scrollTop += dy;
        frozenScrollTop = area.scrollTop;
        autoScrolling = false;
        updateSelection();
      }
      autoScrollRAF = requestAnimationFrame(step);
    };
    autoScrollRAF = requestAnimationFrame(step);
  }

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    box.style.display = 'none';
    if (autoScrollRAF) { cancelAnimationFrame(autoScrollRAF); autoScrollRAF = null; }
    try { if (pointerId != null) area.releasePointerCapture(pointerId); } catch {}
    pointerId = null;
    setTimeout(() => { didDrag = false; }, 0);
  };

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('blur', endDrag);

  area.addEventListener('click', (e) => {
    const file = e.target.closest('.file-item');
    if (!file) return;

    if (didDrag) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }

    if (e.ctrlKey || e.metaKey) {
      file.classList.toggle('selected');
    } else {
      files().forEach(f => f.classList.remove('selected'));
      file.classList.add('selected');
    }
  }, true);
})();