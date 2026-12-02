const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const progressBar = byId<HTMLElement>('progress-bar');
const updateProgress = () => {
  const distance = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = `${distance > 0 ? (window.scrollY / distance) * 100 : 0}%`;
};
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

const menuButton = byId<HTMLButtonElement>('menu-toggle');
const mobileNav = byId<HTMLElement>('mobile-nav');
const closeMenu = () => {
  mobileNav.hidden = true;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Abrir menú');
};
menuButton.addEventListener('click', () => {
  const opening = mobileNav.hidden;
  mobileNav.hidden = !opening;
  menuButton.setAttribute('aria-expanded', String(opening));
  menuButton.setAttribute('aria-label', opening ? 'Cerrar menú' : 'Abrir menú');
});
mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
window.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });

function sizeCanvas(canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is unavailable');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: rect.width, height: rect.height };
}

const heroCanvas = byId<HTMLCanvasElement>('hero-canvas');
const heroPointer = { x: 0, y: 0 };
heroCanvas.addEventListener('pointermove', (event) => {
  const rect = heroCanvas.getBoundingClientRect();
  heroPointer.x = (event.clientX - rect.left) / rect.width - .5;
  heroPointer.y = (event.clientY - rect.top) / rect.height - .5;
});
heroCanvas.addEventListener('pointerleave', () => { heroPointer.x = 0; heroPointer.y = 0; });
const heroStars = Array.from({ length: 90 }, (_, index) => ({
  x: ((index * 79.7) % 101) / 101,
  y: ((index * 43.3) % 97) / 97,
  r: index % 7 === 0 ? 1.5 : .7,
  a: .2 + (index % 9) / 18
}));
function drawHero(time: number) {
  const { ctx, width, height } = sizeCanvas(heroCanvas);
  ctx.clearRect(0, 0, width, height);
  const cx = width * (width < 760 ? .72 : .72) + heroPointer.x * 18;
  const cy = height * .51 + heroPointer.y * 15;
  const radius = Math.min(width * (width < 760 ? .49 : .30), height * .40);
  heroStars.forEach((star) => {
    const x = star.x * width + heroPointer.x * (star.r * 5);
    const y = star.y * height + heroPointer.y * (star.r * 5);
    ctx.fillStyle = `rgba(190,239,218,${star.a})`;
    ctx.beginPath(); ctx.arc(x, y, star.r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-.38 + (reducedMotion.matches ? 0 : Math.sin(time * .00012) * .08));
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * (1 + i * .052), radius * (.45 + i * .052), 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(175,245,141,${.30 - i * .028})`;
    ctx.lineWidth = i === 0 ? 1.5 : .8;
    ctx.stroke();
  }
  const angle = reducedMotion.matches ? -.9 : time * .00028 - .9;
  const dotX = Math.cos(angle) * radius, dotY = Math.sin(angle) * radius * .45;
  const glow = ctx.createRadialGradient(dotX, dotY, 0, dotX, dotY, 35);
  glow.addColorStop(0, '#d8ff9d'); glow.addColorStop(.2, '#b8f56399'); glow.addColorStop(1, '#b8f56300');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(dotX, dotY, 35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e3ffb4'; ctx.beginPath(); ctx.arc(dotX, dotY, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

let animationFrame = 0;
function draw(time: number) {
  if (!document.hidden) drawHero(time);
  animationFrame = requestAnimationFrame(draw);
}
animationFrame = requestAnimationFrame(draw);
window.addEventListener('pagehide', () => cancelAnimationFrame(animationFrame));

const heroSlides = [...document.querySelectorAll<HTMLElement>('.hero-background-slide')];
let slideTimer: number | undefined;
let activeSlide = 0;
function syncSlides() {
  heroSlides.forEach((slide, index) => slide.classList.toggle('is-active', index === activeSlide));
}
function updateSlideshow() {
  window.clearInterval(slideTimer);
  slideTimer = undefined;
  if (reducedMotion.matches || heroSlides.length < 2) {
    activeSlide = 0;
    syncSlides();
    return;
  }
  slideTimer = window.setInterval(() => {
    if (document.hidden) return;
    activeSlide = (activeSlide + 1) % heroSlides.length;
    syncSlides();
  }, 6500);
}
updateSlideshow();
reducedMotion.addEventListener('change', updateSlideshow);
window.addEventListener('pagehide', () => window.clearInterval(slideTimer));

const tracks = [...document.querySelectorAll<HTMLAudioElement>('.music-track audio')];
const musicWave = document.querySelector<HTMLElement>('.music-wave');
function syncMusicVisuals() {
  tracks.forEach(track => {
    const playing = !track.paused && !track.ended;
    track.closest('.music-track')?.classList.toggle('is-playing', playing);
    const state = track.closest('.music-track')?.querySelector<HTMLElement>('.music-track-state');
    if (state) state.textContent = playing ? 'REPRODUCIENDO' : track.paused && track.currentTime > 0 && !track.ended ? 'EN PAUSA' : 'LISTA PARA ESCUCHAR';
  });
  musicWave?.classList.toggle('is-playing', tracks.some(track => !track.paused && !track.ended));
}
tracks.forEach(track => {
  track.addEventListener('play', () => {
    tracks.filter(other => other !== track).forEach(other => other.pause());
    syncMusicVisuals();
  });
  track.addEventListener('pause', syncMusicVisuals);
  track.addEventListener('ended', syncMusicVisuals);
});
