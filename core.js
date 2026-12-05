// ============================================================================
// FILE 5 DARI 5: core.js
// Mesin Utama Kanvas Realistis, Grafik PhET, Audio, Jurnal & MediaPipe Hands
// ============================================================================

const ALL_MODULES = Object.assign(
  {},
  window.MODULES_BIOTECH_MICRO || {},
  window.MODULES_CELL_PHYSIO_GEN || {}
);

const canvas = document.getElementById('labCanvas');
const ctx = canvas.getContext('2d');
const stage = document.getElementById('main-stage');

const chartCanvas = document.getElementById('chartCanvas');
const chartCtx = chartCanvas.getContext('2d');

let width = (canvas.width = stage.clientWidth);
let height = (canvas.height = stage.clientHeight);

window.addEventListener('resize', () => {
  width = canvas.width = stage.clientWidth;
  height = canvas.height = stage.clientHeight;
});

// ============================================================================
// 1. STATE GLOBAL SIMULASI & KONTROL WAKTU ALA PHET
// ============================================================================
let currentModKey = 'fermentation';
let timeScale = 1; // 1 = Normal, 0.25 = Slow-Mo, 0 = Pause
let simTime = 0;
let chartSeries1 = [];
let chartSeries2 = [];
let chartSampleTimer = 0;
let labLogs = [];
let soundEnabled = true;

// ============================================================================
// 2. WEB AUDIO API (EFEK SUARA SINTETIS LABORATORIUM)
// ============================================================================
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playClickSound() {
  if (!soundEnabled) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  const now = audioCtx.currentTime;
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(780, now + 0.06);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.005, now + 0.06);
  osc.start(now);
  osc.stop(now + 0.06);
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  document.getElementById('btn-sound').textContent = soundEnabled ? '🔊 Suara' : '🔇 Diam';
}

function setTimeScale(scale) {
  timeScale = scale;
  document.getElementById('btn-play').classList.toggle('green-active', scale === 1);
  document.getElementById('btn-slow').classList.toggle('amber-active', scale === 0.25);
  document.getElementById('btn-pause').classList.toggle('danger-active', scale === 0);
  playClickSound();
}

// ============================================================================
// 3. HELPER VISUAL REALISTIS (TABUNG KACA, MENISKUS, LENSA MIKROSKOP & GRAFIK)
// ============================================================================
const helpers = {
  setMeters(l1, v1, l2, v2, l3, v3, status) {
    document.getElementById('m1-label').textContent = l1;
    document.getElementById('m1-val').textContent = v1;
    document.getElementById('m2-label').textContent = l2;
    document.getElementById('m2-val').textContent = v2;
    document.getElementById('m3-label').textContent = l3;
    document.getElementById('m3-val').textContent = v3;
    document.getElementById('m4-val').textContent = status;
  },

  setFeedback(title, desc) {
    document.getElementById('fb-title').textContent = title;
    document.getElementById('fb-desc').textContent = desc;
  },

  pushChart(v1, v2) {
    if (chartSampleTimer < 0.12) return;
    chartSampleTimer = 0;
    chartSeries1.push(Math.max(0, Math.min(100, v1)));
    chartSeries2.push(Math.max(0, Math.min(100, v2)));
    if (chartSeries1.length > 65) chartSeries1.shift();
    if (chartSeries2.length > 65) chartSeries2.shift();
  },

  // Menggambar Beaker / Tabung Reaksi / Bioreaktor Kaca Realistis dengan Meniskus
  drawGlassVessel(ctx, cx, cy, w, h, fillRatio, liquidColor) {
    const left = cx - w / 2;
    const top = cy - h / 2;
    const liqH = h * fillRatio;
    const liqTop = top + h - liqH;

    // Cairan di dalam tabung + permukaan melengkung (meniskus)
    if (fillRatio > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(left + 3, liqTop, w - 6, liqH - 3, [0, 0, 18, 18]);
      ctx.fillStyle = liquidColor;
      ctx.fill();

      // Garis permukaan meniskus cairan
      ctx.beginPath();
      ctx.ellipse(cx, liqTop, (w - 6) / 2, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fill();
      ctx.restore();
    }

    // Dinding Kaca Transparan + Kilau Cahaya (Specular Highlight)
    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(left, top, w, h, [4, 4, 20, 20]);
    ctx.stroke();

    // Pantulan cahaya vertikal kaca
    const shineGrad = ctx.createLinearGradient(left, top, left + 22, top);
    shineGrad.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
    shineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = shineGrad;
    ctx.fillRect(left + 6, top + 8, 16, h - 22);

    // Garis skala mililiter (mL)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i <= 4; i++) {
      const sy = top + h - (h * 0.2 * i);
      ctx.beginPath();
      ctx.moveTo(left + w - 18, sy);
      ctx.lineTo(left + w - 6, sy);
      ctx.stroke();
    }
    ctx.restore();
  },

  // Menggambar Lensa Mikroskop Bundar Realistis dengan Efek Vignette Optik
  drawMicroscopeLens(ctx, cx, cy, radius, caption, drawContentFn) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    // Latar pencahayaan kondensor mikroskop
    const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
    bgGrad.addColorStop(0, '#1e293b');
    bgGrad.addColorStop(0.75, '#0f172a');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // Konten spesimen di dalam lensa
    drawContentFn();

    // Skala mikrometer okuler tipis
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - radius + 12, cy);
    ctx.lineTo(cx + radius - 12, cy);
    ctx.moveTo(cx, cy - radius + 12);
    ctx.lineTo(cx, cy + radius - 12);
    ctx.stroke();
    ctx.restore();

    // Bingkai logam lensa objektif
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px Segoe UI';
    ctx.textAlign = 'center';
    ctx.fillText(caption, cx, cy + radius + 18);
  }
};

function drawRealtimeChart() {
  const cw = chartCanvas.width;
  const ch = chartCanvas.height;
  chartCtx.clearRect(0, 0, cw, ch);

  // Grid tipis grafik
  chartCtx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  chartCtx.lineWidth = 1;
  for (let y = 22; y < ch; y += 25) {
    chartCtx.beginPath();
    chartCtx.moveTo(0, y);
    chartCtx.lineTo(cw, y);
    chartCtx.stroke();
  }

  const plotLine = (arr, color) => {
    if (arr.length < 2) return;
    chartCtx.strokeStyle = color;
    chartCtx.lineWidth = 2;
    chartCtx.beginPath();
    arr.forEach((val, idx) => {
      const px = (idx / 64) * cw;
      const py = ch - 8 - (val / 100) * (ch - 18);
      if (idx === 0) chartCtx.moveTo(px, py);
      else chartCtx.lineTo(px, py);
    });
    chartCtx.stroke();
  };

  plotLine(chartSeries1, '#34d399');
  plotLine(chartSeries2, '#fbbf24');
}

// ============================================================================
// 4. NAVIGASI BAB, MODUL PRAKTIKUM & JURNAL DATA
// ============================================================================
function onCategoryChange() {
  const cat = document.getElementById('category-select').value;
  const container = document.getElementById('module-buttons');
  container.innerHTML = '';

  const keys = Object.keys(ALL_MODULES).filter(k => ALL_MODULES[k].category === cat);
  keys.forEach((key, idx) => {
    const mod = ALL_MODULES[key];
    const btn = document.createElement('button');
    btn.className = 'ui-btn' + (idx === 0 ? ' green-active' : '');
    btn.id = `btn-mod-${key}`;
    btn.textContent = mod.title;
    btn.onclick = () => switchModule(key);
    container.appendChild(btn);
  });

  if (keys.length > 0) switchModule(keys[0]);
}

function switchModule(key) {
  if (!ALL_MODULES[key]) return;
  currentModKey = key;
  simTime = 0;
  chartSeries1 = [];
  chartSeries2 = [];

  document.querySelectorAll('#module-buttons .ui-btn').forEach(b => b.classList.remove('green-active'));
  const activeBtn = document.getElementById(`btn-mod-${key}`);
  if (activeBtn) activeBtn.classList.add('green-active');

  const mod = ALL_MODULES[key];
  if (mod.init) mod.init(mod.state);
  refreshDynamicControls();
  playClickSound();
}

function refreshDynamicControls() {
  const mod = ALL_MODULES[currentModKey];
  document.getElementById('dynamic-controls').innerHTML = mod.renderControls(mod.state);
}

window.setModProp = function (prop, value) {
  const mod = ALL_MODULES[currentModKey];
  mod.state[prop] = value;
  refreshDynamicControls();
  playClickSound();
};

function resetSimulation() {
  switchModule(currentModKey);
}

function recordLog() {
  const mod = ALL_MODULES[currentModKey];
  const m1 = `${document.getElementById('m1-label').textContent}: ${document.getElementById('m1-val').textContent}`;
  const m2 = `${document.getElementById('m2-label').textContent}: ${document.getElementById('m2-val').textContent}`;
  const m3 = `${document.getElementById('m3-label').textContent}: ${document.getElementById('m3-val').textContent}`;
  labLogs.push(`[t=${simTime.toFixed(1)}s] ${mod.title} -> ${m1} | ${m2} | ${m3}`);
  document.getElementById('log-count').textContent = labLogs.length;
  playClickSound();
}

function downloadLog() {
  if (labLogs.length === 0) recordLog();
  let content = 'LAPORAN PRAKTIKUM VIRTUAL BIOLAB SMA (ALA PHET)\n';
  content += '=================================================\n\n';
  content += labLogs.map((row, i) => `${i + 1}. ${row}`).join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Laporan_Praktikum_BioLab_SMA.txt';
  a.click();
}

// ============================================================================
// 5. INPUT MOUSE / TOUCH & MEDIAPIPE HANDS (HAND TRACKING)
// ============================================================================
let pointerDown = false;
let handCursor = { x: -100, y: -100, isPinching: false, active: false };

function handleCanvasInteraction(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = clientX - rect.left;
  const py = clientY - rect.top;
  const mod = ALL_MODULES[currentModKey];
  if (mod && mod.onPointer) {
    mod.onPointer(mod.state, px, py, width, height);
    refreshDynamicControls();
  }
}

canvas.addEventListener('mousedown', e => {
  pointerDown = true;
  handleCanvasInteraction(e.clientX, e.clientY);
});
window.addEventListener('mousemove', e => {
  if (pointerDown) handleCanvasInteraction(e.clientX, e.clientY);
});
window.addEventListener('mouseup', () => {
  pointerDown = false;
});

canvas.addEventListener('touchstart', e => {
  pointerDown = true;
  handleCanvasInteraction(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });
window.addEventListener('touchmove', e => {
  if (pointerDown) handleCanvasInteraction(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });
window.addEventListener('touchend', () => {
  pointerDown = false;
});

// Inisialisasi MediaPipe Hands
const videoElement = document.getElementById('webcam');
const camOverlay = document.getElementById('cam_overlay');
const camCtx = camOverlay.getContext('2d');
const camStatus = document.getElementById('cam-status');

if (typeof Hands !== 'undefined') {
  const hands = new Hands({
    locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
  });

  hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7
  });

  hands.onResults(results => {
    camStatus.style.display = 'none';
    camCtx.save();
    camCtx.clearRect(0, 0, camOverlay.width, camOverlay.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const lm = results.multiHandLandmarks[0];
      drawConnectors(camCtx, lm, HAND_CONNECTIONS, { color: '#34d399', lineWidth: 2 });
      drawLandmarks(camCtx, lm, { color: '#ffffff', lineWidth: 1, radius: 2 });

      const thumb = lm[4];
      const index = lm[8];
      const hx = (1 - (thumb.x + index.x) / 2) * width;
      const hy = ((thumb.y + index.y) / 2) * height;
      const isPinching = Math.hypot(thumb.x - index.x, thumb.y - index.y) < 0.058;

      handCursor = { x: hx, y: hy, isPinching, active: true };

      if (isPinching) {
        const mod = ALL_MODULES[currentModKey];
        if (mod && mod.onPointer) {
          mod.onPointer(mod.state, hx, hy, width, height);
          refreshDynamicControls();
        }
      }
    } else {
      handCursor.active = false;
    }
    camCtx.restore();
  });

  const cameraUtils = new Camera(videoElement, {
    onFrame: async () => {
      await hands.send({ image: videoElement });
    },
    width: 640,
    height: 480
  });
  cameraUtils.start().catch(() => {
    camStatus.innerHTML = 'Kamera Tidak Tersedia<br>(Gunakan Mouse/Touch)';
  });
}

// ============================================================================
// 6. MAIN RENDER LOOP 60 FPS
// ============================================================================
onCategoryChange();

let lastFrameTime = performance.now();
function mainLoop(now) {
  const rawDt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  const dt = rawDt * timeScale;
  simTime += dt;
  chartSampleTimer += dt;

  document.getElementById('hud-time').innerHTML = `⏱️ t: <b>${simTime.toFixed(1)} s</b>`;

  ctx.clearRect(0, 0, width, height);

  // Meja laboratorium halus di bagian bawah
  ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
  ctx.fillRect(0, height * 0.72, width, height * 0.28);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.72);
  ctx.lineTo(width, height * 0.72);
  ctx.stroke();

  const mod = ALL_MODULES[currentModKey];
  if (mod) {
    mod.update(mod.state, dt, simTime, helpers);
    mod.draw(ctx, width, height, mod.state, helpers);
  }

  drawRealtimeChart();

  // Gambar kursor tangan jika terdeteksi kamera
  if (handCursor.active) {
    ctx.beginPath();
    ctx.arc(handCursor.x, handCursor.y, handCursor.isPinching ? 10 : 18, 0, Math.PI * 2);
    ctx.strokeStyle = handCursor.isPinching ? '#34d399' : '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  requestAnimationFrame(mainLoop);
}

requestAnimationFrame(mainLoop);
