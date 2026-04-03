// ArtiCasa — Smooth Scroll (Lenis)

let lenis = null;

function initSmoothScroll() {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  return lenis;
}

function scrollTo(target) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.5 });
  }
}

function getLenis() {
  return lenis;
}
