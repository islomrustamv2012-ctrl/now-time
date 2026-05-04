/* ═══════════════════════════════════════════
   KOSMIK SOAT — main.js
   ═══════════════════════════════════════════ */

// ── ELEMENTI ──────────────────────────────────
const timeDisplay = document.getElementById('timeDisplay');
const dateLine    = document.getElementById('dateLine');
const dayName     = document.getElementById('dayName');
const timezone    = document.getElementById('timezone');
const millisFill  = document.getElementById('millisFill');
const secVal      = document.getElementById('secVal');
const minVal      = document.getElementById('minVal');
const hrVal       = document.getElementById('hrVal');
const secChip     = document.getElementById('secChip');
const minChip     = document.getElementById('minChip');
const hrChip      = document.getElementById('hrChip');

const DAYS = ['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
const MONTHS = ['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr'];

function pad(n) { return String(n).padStart(2, '0'); }

let prevSec = -1, prevMin = -1;

function updateClock() {
  const now = new Date();
  const h   = now.getHours();
  const m   = now.getMinutes();
  const s   = now.getSeconds();
  const ms  = now.getMilliseconds();

  // Asosiy vaqt
  timeDisplay.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;

  // Millisecond progress bar
  millisFill.style.width = (ms / 1000 * 100) + '%';

  // Sana
  dateLine.textContent = `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
  timezone.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone;
  dayName.textContent  = now.toLocaleTimeString('uz-UZ', { hour12: true }).split(' ')[1] || '';

  // Chips
  secVal.textContent = pad(s);
  minVal.textContent = pad(m);
  hrVal.textContent  = pad(h);

  // Tick animatsiya har soniyada
  if (s !== prevSec) {
    prevSec = s;
    timeDisplay.classList.add('tick');
    secChip.classList.add('pulse');
    setTimeout(() => { timeDisplay.classList.remove('tick'); secChip.classList.remove('pulse'); }, 300);
  }

  // Daqiqa o'zgarganda
  if (m !== prevMin) {
    prevMin = m;
    minChip.classList.add('pulse');
    setTimeout(() => minChip.classList.remove('pulse'), 400);
  }

  requestAnimationFrame(updateClock);
}

updateClock();

// ── YULDUZLAR CANVAS ─────────────────────────
const canvas = document.getElementById('stars');
const ctx    = canvas.getContext('2d');

let W, H, stars = [], shootingStars = [];

function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
  initStars();
}

function initStars() {
  stars = [];
  const count = Math.floor((W * H) / 3000);
  for (let i = 0; i < count; i++) {
    stars.push({
      x:     Math.random() * W,
      y:     Math.random() * H,
      r:     Math.random() * 1.4 + 0.2,
      alpha: Math.random(),
      speed: Math.random() * 0.005 + 0.001,
      dir:   Math.random() > 0.5 ? 1 : -1,
    });
  }
}

function spawnShootingStar() {
  shootingStars.push({
    x:     Math.random() * W * 0.7,
    y:     Math.random() * H * 0.4,
    vx:    Math.random() * 6 + 4,
    vy:    Math.random() * 3 + 2,
    len:   Math.random() * 120 + 60,
    alpha: 1,
  });
}

setInterval(spawnShootingStar, 2500);

function drawStars() {
  ctx.clearRect(0, 0, W, H);

  // Statik yulduzlar
  stars.forEach(s => {
    s.alpha += s.speed * s.dir;
    if (s.alpha >= 1 || s.alpha <= 0.1) s.dir *= -1;

    ctx.save();
    ctx.globalAlpha = s.alpha;
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = s.r * 6;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Uchuvchi yulduzlar
  shootingStars = shootingStars.filter(ss => ss.alpha > 0.01);
  shootingStars.forEach(ss => {
    ctx.save();
    ctx.globalAlpha = ss.alpha;
    const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.len, ss.y - ss.len * 0.4);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(1, 'transparent');
    ctx.strokeStyle = grad;
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.moveTo(ss.x, ss.y);
    ctx.lineTo(ss.x - ss.len, ss.y - ss.len * 0.4);
    ctx.stroke();
    ctx.restore();

    ss.x     += ss.vx;
    ss.y     += ss.vy;
    ss.alpha -= 0.018;
  });

  requestAnimationFrame(drawStars);
}

resize();
drawStars();
window.addEventListener('resize', resize);

// ── CUSTOM CURSOR + TRAIL ─────────────────────
const cursor     = document.getElementById('cursor');
const cursorRing = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

const COLORS = ['#ff006e','#8338ec','#3a86ff','#06ffd4','#ffd60a'];

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';

  // Trail dot
  const dot = document.createElement('div');
  dot.classList.add('trail-dot');
  dot.style.left       = mouseX + 'px';
  dot.style.top        = mouseY + 'px';
  dot.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
  dot.style.width = dot.style.height = (Math.random() * 5 + 3) + 'px';
  document.body.appendChild(dot);
  setTimeout(() => dot.remove(), 700);
});

// Cursor ring lag effect
function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

// Hover cursor expand
document.querySelectorAll('.chip, .clock-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursorRing.style.width  = '60px';
    cursorRing.style.height = '60px';
    cursorRing.style.borderColor = 'rgba(255,0,110,0.7)';
  });
  el.addEventListener('mouseleave', () => {
    cursorRing.style.width  = '36px';
    cursorRing.style.height = '36px';
    cursorRing.style.borderColor = 'rgba(6,255,212,0.5)';
  });
});

// ── 3D CARD TILT ─────────────────────────────
const card = document.getElementById('clockCard');

document.addEventListener('mousemove', e => {
  const rect  = card.getBoundingClientRect();
  const cx    = rect.left + rect.width  / 2;
  const cy    = rect.top  + rect.height / 2;
  const dx    = (e.clientX - cx) / (rect.width  / 2);
  const dy    = (e.clientY - cy) / (rect.height / 2);
  const rotX  = -dy * 10;
  const rotY  =  dx * 10;
  card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
});

document.addEventListener('mouseleave', () => {
  card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
});
