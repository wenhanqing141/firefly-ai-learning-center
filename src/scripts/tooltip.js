// Measure on interaction so responsive layouts and newly rendered cards share one tooltip.
(() => {
  const tip = document.createElement('div');
  tip.id = 'portal-text-tooltip';
  tip.className = 'portal-text-tooltip';
  tip.setAttribute('role', 'tooltip');
  let anchor = null;
  let owner = null;
  let openTimer;
  let closeTimer;

  function clipped(element) {
    if (!(element instanceof HTMLElement) || !element.clientWidth) return false;
    const horizontal = element.scrollWidth > element.clientWidth;
    const vertical = element.scrollHeight > element.clientHeight;
    if (!horizontal && !vertical) return false;
    const style = getComputedStyle(element);
    return (horizontal && style.textOverflow === 'ellipsis') ||
      (vertical && parseInt(style.webkitLineClamp, 10) > 0);
  }

  function nearest(target) {
    for (let el = target; el instanceof Element; el = el.parentElement) {
      if (clipped(el)) return el;
    }
    return null;
  }

  function close() {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    if (owner) {
      const ids = (owner.getAttribute('aria-describedby') || '').split(/\s+/)
        .filter(id => id && id !== tip.id);
      if (ids.length) owner.setAttribute('aria-describedby', ids.join(' '));
      else owner.removeAttribute('aria-describedby');
    }
    tip.remove();
    anchor = owner = null;
  }

  function show(el, trigger = el) {
    if (el === anchor && el) {
      clearTimeout(closeTimer);
      return;
    }
    close();
    if (!el) return;
    anchor = el;
    openTimer = setTimeout(() => {
      if (!el.isConnected || !clipped(el)) return close();
      tip.textContent = el.innerText.trim();
      if (!tip.textContent) return close();
      (el.closest('dialog[open]') || document.fullscreenElement || document.body).append(tip);
      tip.scrollTop = 0;
      const bounds = el.getBoundingClientRect();
      const left = Math.min(bounds.left, document.documentElement.clientWidth - tip.offsetWidth - 12);
      const top = bounds.top - tip.offsetHeight - 6;
      tip.style.left = Math.max(12, left) + 'px';
      tip.style.top = Math.max(8, top >= 8 ? top :
        Math.min(bounds.bottom + 6, innerHeight - tip.offsetHeight - 8)) + 'px';
      owner = trigger;
      const existing = owner.getAttribute('aria-describedby');
      owner.setAttribute('aria-describedby', existing ? existing + ' ' + tip.id : tip.id);
    }, 280);
  }

  document.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return;
    if (tip.contains(event.target)) return clearTimeout(closeTimer);
    const el = nearest(event.target);
    if (el) show(el);
  });
  document.addEventListener('pointerout', event => {
    if (!anchor || anchor.contains(event.relatedTarget) || tip.contains(event.relatedTarget)) return;
    if (anchor.contains(event.target) || tip.contains(event.target)) {
      clearTimeout(openTimer);
      if (!tip.isConnected) return close();
      clearTimeout(closeTimer);
      closeTimer = setTimeout(close, 180);
    }
  });
  document.addEventListener('focusin', ({target}) => {
    if (!target.matches(':focus-visible')) return;
    const el = nearest(target) || [...target.querySelectorAll('*')].find(clipped);
    show(el, target);
  });
  document.addEventListener('focusout', close);
  document.addEventListener('pointerdown', event => { if (!tip.contains(event.target)) close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  document.addEventListener('scroll', event => {
    if (event.target === tip || !anchor) return;
    const previous = anchor;
    close();
    if (previous.matches(':hover')) show(previous);
  }, true);
  window.addEventListener('resize', close);
  document.addEventListener('close', close, true);
})();
