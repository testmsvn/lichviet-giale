/* Native fullscreen, with a full-window fallback for mobile browsers. */
(() => {
  const box = document.getElementById('itBox');
  const button = document.getElementById('itFullscreen');
  if (!box || !button) return;
  const fullscreenRoot = document.documentElement;
  let active = false;
  let nativeEntered = false;
  let previousOverflow = '';
  const notifyParent = value => {
    if (window.parent !== window) window.parent.postMessage({ type: 'phungtoc:tree-fullscreen', active: value }, location.origin);
  };
  const layout = () => requestAnimationFrame(() => {
    if (typeof ltApply === 'function' && typeof LT !== 'undefined' && LT.W) ltApply();
  });
  function close() {
    if (!active) return;
    active = false;
    box.classList.remove('tree-fullscreen');
    document.body.classList.remove('tree-fullscreen-active');
    button.textContent = '⛶ Toàn màn hình';
    button.setAttribute('aria-pressed', 'false');
    button.title = 'Mở cây tương tác toàn màn hình';
    document.body.style.overflow = previousOverflow;
    notifyParent(false);
    if (document.fullscreenElement === fullscreenRoot) document.exitFullscreen().catch(() => {});
    nativeEntered = false;
    layout();
    button.focus({ preventScroll: true });
  }
  button.addEventListener('click', () => {
    if (active) { close(); return; }
    active = true;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    box.classList.add('tree-fullscreen');
    document.body.classList.add('tree-fullscreen-active');
    button.textContent = '✕ Thoát toàn màn hình';
    button.title = 'Thoát toàn màn hình (Esc)';
    button.setAttribute('aria-pressed', 'true');
    notifyParent(true);
    // Call during the click gesture. If denied, the CSS/parent fallback stays active.
    if (document.fullscreenEnabled && fullscreenRoot.requestFullscreen) {
      fullscreenRoot.requestFullscreen().then(() => { nativeEntered = true; layout(); }).catch(() => {});
    }
    layout();
  });
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement === fullscreenRoot) nativeEntered = true;
    else if (nativeEntered) close();
    layout();
  });
  document.addEventListener('keydown', event => {
    if (active && event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); close(); }
  }, true);
  window.addEventListener('message', event => {
    if (event.origin === location.origin && event.source === window.parent && event.data?.type === 'phungtoc:exit-tree-fullscreen') close();
  });
  if (window.ResizeObserver) new ResizeObserver(layout).observe(document.getElementById('itStage'));
  new MutationObserver(() => { if (active && document.getElementById('p-tree').hidden) close(); }).observe(document.getElementById('p-tree'), { attributes:true, attributeFilter:['hidden'] });
  window.addEventListener('pagehide', () => notifyParent(false));
})();
