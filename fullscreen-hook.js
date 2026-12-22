// Runs in the page's main world before player scripts.
// Some players request fullscreen on the bare <video> element, which puts only
// the video in the browser's top layer and hides our overlay (a sibling DOM
// node), since <video> cannot render child elements. Redirect fullscreen
// requests on a <video> to its player container so the overlay can live inside
// the fullscreen element alongside the video and controls.
(() => {
  const proto = Element.prototype;
  const names = ['requestFullscreen', 'webkitRequestFullscreen'];

  function containerFor(video) {
    return (video.closest && video.closest('.shaka-video-container, #video-container')) ||
      video.parentElement ||
      document.documentElement;
  }

  for (const name of names) {
    const original = proto[name];
    if (typeof original !== 'function') continue;
    const wrapped = function (...args) {
      if (this && this.tagName === 'VIDEO') {
        const container = containerFor(this);
        if (container && container !== this) {
          return original.apply(container, args);
        }
      }
      return original.apply(this, args);
    };
    try {
      Object.defineProperty(wrapped, 'name', { value: name });
    } catch (e) {}
    try {
      proto[name] = wrapped;
    } catch (e) {}
  }
})();
