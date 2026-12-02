const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const tr = (_en: string, es: string) => es;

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

const flightCanvas = byId<HTMLCanvasElement>('flight-canvas');
const flightButton = byId<HTMLButtonElement>('flight-toggle');
const flightAltitude = byId<HTMLElement>('flight-altitude');
const flightSpeed = byId<HTMLElement>('flight-speed');
let flightActive = false;
let bank = 0, pitch = 0, velocity = 0, altitude = 1200;
const keys = new Set<string>();
const flightPointer = { x: 0, y: 0, active: false };
flightButton.addEventListener('click', () => {
  flightActive = !flightActive;
  flightButton.textContent = flightActive ? tr('Pause flight','Pausar vuelo') : tr('Start flight','Iniciar vuelo');
  flightButton.setAttribute('aria-pressed', String(flightActive));
});
window.addEventListener('keydown', (event) => {
  if (!flightActive || !['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) return;
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement) return;
  keys.add(event.key.toLowerCase()); event.preventDefault();
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());
flightCanvas.addEventListener('pointermove', (event) => {
  const rect = flightCanvas.getBoundingClientRect();
  flightPointer.x = ((event.clientX - rect.left) / rect.width - .5) * 2;
  flightPointer.y = ((event.clientY - rect.top) / rect.height - .5) * 2;
  flightPointer.active = true;
});
flightCanvas.addEventListener('pointerleave', () => { flightPointer.active = false; });
function drawFlight(time: number) {
  const { ctx, width, height } = sizeCanvas(flightCanvas);
  if (flightActive) {
    const steerX = (keys.has('a') || keys.has('arrowleft') ? -1 : 0) + (keys.has('d') || keys.has('arrowright') ? 1 : 0) + (flightPointer.active ? flightPointer.x : 0);
    const steerY = (keys.has('w') || keys.has('arrowup') ? -1 : 0) + (keys.has('s') || keys.has('arrowdown') ? 1 : 0) + (flightPointer.active ? flightPointer.y : 0);
    bank += ((steerX * .48) - bank) * .05;
    pitch += ((steerY * .25) - pitch) * .04;
    velocity = Math.min(240, velocity + .45);
    altitude = Math.max(100, altitude - pitch * 1.3);
  } else { bank *= .98; pitch *= .98; velocity *= .99; }
  flightAltitude.textContent = `ALT ${Math.round(altitude)} M`;
  flightSpeed.textContent = `VEL ${String(Math.round(velocity)).padStart(3, '0')} KTS`;
  ctx.clearRect(0, 0, width, height);
  ctx.save(); ctx.translate(width / 2, height / 2); ctx.rotate(-bank);
  const horizon = pitch * height * .75;
  ctx.fillStyle = '#2b5860'; ctx.fillRect(-width, -height * 2 + horizon, width * 2, height * 2);
  ctx.fillStyle = '#294238'; ctx.fillRect(-width, horizon, width * 2, height * 2);
  ctx.fillStyle = '#b9e998'; ctx.globalAlpha = .7; ctx.fillRect(-width, horizon, width * 2, 1); ctx.globalAlpha = 1;
  const speedOffset = flightActive ? (time * velocity * .00015) % 29 : 0;
  ctx.strokeStyle = '#a7c59377'; ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const y = horizon + 10 + i * i * 8 + speedOffset;
    ctx.beginPath(); ctx.moveTo(-width, y); ctx.lineTo(width, y); ctx.stroke();
  }
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath(); ctx.moveTo(i * 22, horizon); ctx.lineTo(i * 130, height); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#d3ff9eaa'; ctx.lineWidth = 1;
  for (let n = -2; n <= 2; n++) {
    const y = height / 2 + n * 28;
    ctx.beginPath(); ctx.moveTo(width / 2 - 58, y); ctx.lineTo(width / 2 - 39, y); ctx.moveTo(width / 2 + 39, y); ctx.lineTo(width / 2 + 58, y); ctx.stroke();
  }
  ctx.fillStyle = '#d6ffa5'; ctx.font = '10px DM Mono, monospace';
  ctx.fillText(flightActive ? 'CONTROL ACTIVO' : 'EN ESPERA', 16, height / 2 + 4);
}

const swarmCanvas = byId<HTMLCanvasElement>('swarm-canvas');
const swarmButton = byId<HTMLButtonElement>('swarm-toggle');
const swarmMode = byId<HTMLElement>('swarm-mode');
let attract = false;
const swarmPointer = { x: .5, y: .5, active: false };
const agents = Array.from({ length: 48 }, (_, i) => {
  const angle = i * Math.PI * (3 - Math.sqrt(5));
  const radius = .09 + (i / 48) * .35;
  return { x: .5 + Math.cos(angle) * radius, y: .5 + Math.sin(angle) * radius,
    vx: Math.sin(angle) * .001, vy: -Math.cos(angle) * .001, trail: [] as [number, number][] };
});
swarmButton.addEventListener('click', () => {
  attract = !attract;
  swarmButton.textContent = attract ? tr('Switch to orbit','Cambiar a órbita') : tr('Switch to attract','Cambiar a atracción');
  swarmButton.setAttribute('aria-pressed', String(attract));
  swarmMode.textContent = `MODO: ${attract ? 'ATRACCIÓN' : 'ÓRBITA'}`;
});
swarmCanvas.addEventListener('pointermove', (event) => {
  const rect = swarmCanvas.getBoundingClientRect();
  swarmPointer.x = (event.clientX - rect.left) / rect.width;
  swarmPointer.y = (event.clientY - rect.top) / rect.height;
  swarmPointer.active = true;
});
swarmCanvas.addEventListener('pointerleave', () => { swarmPointer.active = false; });
function drawSwarm(advance: boolean) {
  const { ctx, width, height } = sizeCanvas(swarmCanvas);
  ctx.clearRect(0, 0, width, height);
  const targetX = swarmPointer.active ? swarmPointer.x : .5;
  const targetY = swarmPointer.active ? swarmPointer.y : .5;
  const tx = targetX * width, ty = targetY * height;
  const glow = ctx.createRadialGradient(tx, ty, 0, tx, ty, 120);
  glow.addColorStop(0, '#7bdbd523'); glow.addColorStop(1, '#7bdbd500');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#74cfd088'; ctx.beginPath(); ctx.arc(tx, ty, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tx - 28, ty); ctx.lineTo(tx - 22, ty); ctx.moveTo(tx + 22, ty); ctx.lineTo(tx + 28, ty); ctx.stroke();
  for (const agent of agents) {
    if (advance) {
      const dx = targetX - agent.x, dy = targetY - agent.y;
      const distance = Math.max(.015, Math.hypot(dx, dy));
      const force = attract ? .000009 : .000008;
      agent.vx += (dx / distance) * force + (attract ? 0 : -dy * .0001);
      agent.vy += (dy / distance) * force + (attract ? 0 : dx * .0001);
      agent.vx *= attract ? .985 : .995; agent.vy *= attract ? .985 : .995;
      const speed = Math.hypot(agent.vx, agent.vy);
      if (speed > .005) { agent.vx *= .005 / speed; agent.vy *= .005 / speed; }
      agent.x += agent.vx; agent.y += agent.vy;
      if (agent.x < -.05 || agent.x > 1.05 || agent.y < -.05 || agent.y > 1.05) {
        agent.x = .5 + (Math.random() - .5) * .4; agent.y = .5 + (Math.random() - .5) * .4;
        agent.trail = [];
      }
      agent.trail.push([agent.x, agent.y]); if (agent.trail.length > 12) agent.trail.shift();
    }
    if (agent.trail.length > 1) {
      ctx.beginPath(); agent.trail.forEach(([x, y], i) => i ? ctx.lineTo(x * width, y * height) : ctx.moveTo(x * width, y * height));
      ctx.strokeStyle = '#8be7dc55'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.fillStyle = '#b9fff0'; ctx.beginPath(); ctx.arc(agent.x * width, agent.y * height, 2, 0, Math.PI * 2); ctx.fill();
  }
}

let animationFrame = 0;
function drawAll(time: number) {
  if (!document.hidden) {
    drawHero(time);
    drawFlight(time);
    drawSwarm(!reducedMotion.matches);
  }
  animationFrame = requestAnimationFrame(drawAll);
}
animationFrame = requestAnimationFrame(drawAll);
window.addEventListener('pagehide', () => cancelAnimationFrame(animationFrame));

type Drum = 'kick' | 'snare' | 'hat';
const pattern: Record<Drum, boolean[]> = {
  kick: [true, false, false, false, true, false, false, false],
  snare: [false, false, true, false, false, false, true, false],
  hat: [true, false, true, false, true, false, true, false]
};
const sequencer = byId<HTMLElement>('sequencer');
const audioButton = byId<HTMLButtonElement>('audio-toggle');
const tempoInput = byId<HTMLInputElement>('tempo');
const tempoLabel = byId<HTMLElement>('tempo-label');
let audioContext: AudioContext | null = null, timer: number | undefined, step = 0;
const stepButtons: HTMLButtonElement[][] = [];
(Object.keys(pattern) as Drum[]).forEach((drum, rowIndex) => {
  const row = sequencer.querySelector<HTMLElement>(`[data-sound="${drum}"] .seq-steps`)!;
  stepButtons[rowIndex] = [];
  pattern[drum].forEach((active, index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'seq-step';
    button.setAttribute('aria-label', `${{kick:'Bombo',snare:'Caja',hat:'Platillo'}[drum]} paso ${index + 1}`);
    button.setAttribute('aria-pressed', String(active));
    button.addEventListener('click', () => {
      pattern[drum][index] = !pattern[drum][index];
      button.setAttribute('aria-pressed', String(pattern[drum][index]));
    });
    row.append(button); stepButtons[rowIndex].push(button);
  });
});
function tone(frequency: number, endFrequency: number, duration: number, volume: number, type: OscillatorType = 'sine') {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(endFrequency, 1), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(.001, now + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(now); oscillator.stop(now + duration);
}
function noise(duration: number, volume: number, highpass: number) {
  if (!audioContext) return;
  const length = Math.floor(audioContext.sampleRate * duration);
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const source = audioContext.createBufferSource(), filter = audioContext.createBiquadFilter(), gain = audioContext.createGain();
  source.buffer = buffer; filter.type = 'highpass'; filter.frequency.value = highpass;
  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
  source.connect(filter).connect(gain).connect(audioContext.destination);
  source.start(); source.stop(audioContext.currentTime + duration);
}
function playStep() {
  stepButtons.forEach((row) => row.forEach((button, index) => button.classList.toggle('is-current', index === step)));
  if (pattern.kick[step]) tone(145, 46, .28, .45);
  if (pattern.snare[step]) { noise(.15, .21, 1200); tone(180, 110, .11, .12, 'triangle'); }
  if (pattern.hat[step]) noise(.055, .09, 6500);
  step = (step + 1) % 8;
}
function stopAudio() {
  window.clearInterval(timer); timer = undefined; step = 0;
  audioButton.textContent = tr('Play sequence','Reproducir secuencia'); audioButton.setAttribute('aria-pressed', 'false');
  stepButtons.forEach((row) => row.forEach((button) => button.classList.remove('is-current')));
}
function startAudio() {
  stopAudio();
  audioButton.textContent = tr('Stop sequence','Detener secuencia'); audioButton.setAttribute('aria-pressed', 'true');
  playStep();
  timer = window.setInterval(playStep, 60000 / Number(tempoInput.value) / 2);
}
audioButton.addEventListener('click', async () => {
  if (timer !== undefined) { stopAudio(); return; }
  audioContext ??= new AudioContext();
  await audioContext.resume();
  startAudio();
});
tempoInput.addEventListener('input', () => {
  tempoLabel.textContent = `${tempoInput.value} BPM`;
  if (timer !== undefined) startAudio();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stopAudio(); });
window.addEventListener('pagehide', () => { stopAudio(); void audioContext?.close(); });

const tracks = [...document.querySelectorAll<HTMLAudioElement>('.music-track audio')];
tracks.forEach(track => {
  const state = track.closest('.music-track')?.querySelector<HTMLElement>('.music-track-state');
  track.addEventListener('play', () => {
    tracks.filter(other => other !== track).forEach(other => other.pause());
    if (state) state.textContent = 'REPRODUCIENDO';
  });
  track.addEventListener('pause', () => { if (state) state.textContent = 'EN PAUSA'; });
  track.addEventListener('ended', () => { if (state) state.textContent = 'LISTA PARA ESCUCHAR'; });
});
