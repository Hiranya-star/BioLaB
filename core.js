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

let currentModKey = 'fermentation';
let timeScale = 1;
let simTime = 0;
let chartSeries1 = [];
let chartSeries2 = [];
let chartSampleTimer = 0;
let labLogs = [];
let soundEnabled = true;

// ================= SISTEM TANTANGAN PRAKTIKUM MANDIRI =================
let challengeScore = 0;
let activeChallenge = null;

const CHALLENGES = [
  {
    mod: 'fermentation',
    prompt: '🎯 Buatlah <b>Yoghurt</b>! Pilih substrat Susu, campurkan starter Lactobacillus bulgaricus (Tuang & Aduk ≥ 50%), atur ke mode Anaerob, dan jaga suhu inkubator 35–45°C.',
    check: s => s.substrate === 'susu' && s.microbe === 'lactobacillus' && s.pourAmount >= 50 && s.stirProgress >= 40 && !s.aerobic && s.temp >= 35 && s.temp <= 45
  },
  {
    mod: 'fermentation',
    prompt: '🎯 Buatlah <b>Tempe Kedelai</b>! Pilih substrat Kedelai, tuang & aduk jamur Rhizopus, aktifkan mode Aerob, dan jaga suhu optimal 28–34°C.',
    check: s => s.substrate === 'kedelai' && s.microbe === 'rhizopus' && s.pourAmount >= 50 && s.stirProgress >= 40 && s.aerobic && s.temp >= 28 && s.temp <= 34
  },
  {
    mod: 'enzyme',
    prompt: '🎯 Buktikan gas oksigen pada reaksi optimal enzim katalase! Atur suhu 35–40°C, pH Netral, dan masukkan bara api hingga menyala terang.',
    check: s => s.temp >= 35 && s.temp <= 40 && s.reagent === 'neutral' && s.emberTest === true
  },
  {
    mod: 'bacteria',
    prompt: '🎯 Uji resistensi <b>Archaebacteria Halofil</b> terhadap antibiotik Penisilin! Pilih Archaea Halofil dan pasang cakram Penisilin.',
    check: s => s.species === 'archaea_halo' && s.antibiotic === 'penicillin'
  },
  {
    mod: 'osmosis',
    prompt: '🎯 Buat sel daun <i>Rhoeo discolor</i> mengalami <b>Plasmolisis</b> (membran plasma lepas dari dinding sel)!',
    check: s => s.solution === 'hypertonic' && s.turgor < 0.65
  },
  {
    mod: 'neuron',
    prompt: '🎯 Picu perambatan impuls saraf super cepat dengan konduksi saltatori + stimulan kafein pada rangsangan ≥ 75 mV!',
    check: s => s.stimulus >= 75 && s.myelin === true && s.drug === 'caffeine'
  },
  {
    mod: 'protein_synth',
    prompt: '🎯 Simulasikan mutasi titik penyebab <b>Anemia Sel Sabit</b> (Missense Mutation: Glutamat berubah menjadi Valin)!',
    check: s => s.mutationType === 'missense'
  }
];

function startChallenge() {
  const modChallenges = CHALLENGES.filter(c => c.mod === currentModKey);
  const pool = modChallenges.length > 0 ? modChallenges : CHALLENGES;
  activeChallenge = pool[Math.floor(Math.random() * pool.length)];
  if (activeChallenge.mod !== currentModKey) {
    document.getElementById('category-select').value = ALL_MODULES[activeChallenge.mod].category;
    onCategoryChange();
    switchModule(activeChallenge.mod);
  }
  document.getElementById('challenge-text').innerHTML = activeChallenge.prompt;
  playClickSound();
}

function verifyChallenge() {
  if (!activeChallenge) {
    startChallenge();
    return;
  }
  const mod = ALL_MODULES[activeChallenge.mod];
  if (mod && activeChallenge.check(mod.state)) {
    challengeScore += 20;
    document.getElementById('challenge-score').textContent = `Skor: ${challengeScore}`;
    document.getElementById('challenge-text').innerHTML = `✅ <b>Tepat Sekali (+20 Poin)!</b> Konfigurasi praktikum sesuai prinsip biologi. Klik <b>Soal Baru</b> untuk tantangan berikutnya.`;
    activeChallenge = null;
    playClickSound();
  } else {
    document.getElementById('challenge-text').innerHTML = `⚠️ <b>Belum Tepat!</b> Periksa kembali pengaturan variabel sesuai petunjuk soal: <br>${activeChallenge.prompt}`;
  }
}

// ================= AUDIO & HUD =================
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
    document.getElementById('fb-desc').innerHTML = desc;
  },

  pushChart(v1, v2) {
    if (chartSampleTimer < 0.12) return;
    chartSampleTimer = 0;
    chartSeries1.push(Math.max(0, Math.min(100, v1)));
    chartSeries2.push(Math.max(0, Math.min(100, v2)));
    if (chartSeries1.length > 65) chartSeries1.shift();
    if (chartSeries2.length > 65) chartSeries2.shift();
  },

  drawGlassVessel(ctx, cx, cy, w, h, fillRatio, liquidColor) {
    const left = cx - w / 2, top = cy - h / 2, liqH = h * fillRatio, liqTop = top + h - liqH;
    if (fillRatio > 0) {
      ctx.save();
      ctx.beginPath(); ctx.roundRect(left + 3, liqTop, w - 6, liqH - 3, [0, 0, 18, 18]);
      ctx.fillStyle = liquidColor; ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx, liqTop, (w - 6) / 2, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)'; ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(left, top, w, h, [4, 4, 20, 20]); ctx.stroke();
    ctx.restore();
  },

  drawMicroscopeLens(ctx, cx, cy, radius, caption, drawContentFn) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.clip();
    const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
    bgGrad.addColorStop(0, '#1e293b'); bgGrad.addColorStop(0.75, '#0f172a'); bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad; ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    drawContentFn();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - radius + 12, cy); ctx.lineTo(cx + radius - 12, cy); ctx.moveTo(cx, cy - radius + 12); ctx.lineTo(cx, cy + radius - 12); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 11px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText(caption, cx, cy + radius + 18);
  }
};

function drawRealtimeChart() {
  const cw = chartCanvas.width, ch = chartCanvas.height;
  chartCtx.clearRect(0, 0, cw, ch);
  chartCtx.strokeStyle = 'rgba(148, 163, 184, 0.12)'; chartCtx.lineWidth = 1;
  for (let y = 20; y < ch; y += 24) { chartCtx.beginPath(); chartCtx.moveTo(0, y); chartCtx.lineTo(cw, y); chartCtx.stroke(); }
  const plotLine = (arr, color) => {
    if (arr.length < 2) return;
    chartCtx.strokeStyle = color; chartCtx.lineWidth = 2; chartCtx.beginPath();
    arr.forEach((val, idx) => {
      const px = (idx / 64) * cw, py = ch - 8 - (val / 100) * (ch - 16);
      if (idx === 0) chartCtx.moveTo(px, py); else chartCtx.lineTo(px, py);
    });
    chartCtx.stroke();
  };
  plotLine(chartSeries1, '#34d399'); plotLine(chartSeries2, '#fbbf24');
}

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
  simTime = 0; chartSeries1 = []; chartSeries2 = [];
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

window.triggerBacteriaEvent = function (prop, value, eventDesc) {
  const mod = ALL_MODULES['bacteria'];
  if (!mod) return;
  mod.state[prop] = value;
  mod.state.reactionPulse = 1.0;
  mod.state.lastEventText = eventDesc;
  refreshDynamicControls();
  playClickSound();
};

window.triggerProteinAction = function (mutType, dnaStr, titleStr) {
  const mod = ALL_MODULES['protein_synth'];
  if (!mod) return;
  mod.state.mutationType = mutType;
  mod.state.dnaStrand = dnaStr;
  mod.state.actionTitle = titleStr;
  mod.state.ribosomePos = 0;
  refreshDynamicControls();
  playClickSound();
};

window.triggerEcoAction = function (actionType, val) {
  const mod = ALL_MODULES['ecosystem'];
  if (!mod) return;
  const s = mod.state;
  if (actionType === 'mode_dyn') {
    s.viewMode = 'dynamics';
    s.lastEcoAction = 'Aksi: Beralih ke Simulasi Dinamika Populasi Predator-Mangsa';
    s.lastEcoExplain = 'Mengamati fluktuasi populasi rumput (produsen), kelinci (konsumen I), dan serigala (predator puncak) secara siklik.';
  } else if (actionType === 'mode_pyr') {
    s.viewMode = 'pyramid';
    s.lastEcoAction = 'Aksi: Menampilkan Piramida Energi (Aturan 10% Lindeman)';
    s.lastEcoExplain = 'Hanya sekitar 10% energi kimia yang berpindah dari satu tingkat trofik ke trofik di atasnya, sedangkan ~90% hilang sebagai panas respirasi.';
  } else if (actionType === 'add_rabbits') {
    s.rabbits = Math.min(100, s.rabbits + 20);
    s.lastEcoAction = 'Aksi: Menambahkan +20 Ekor Kelinci (Ledakan Konsumen Primer)';
    s.lastEcoExplain = '<b>Dampak Ekologis:</b> Lonjakan populasi kelinci meningkatkan tekanan herbivori sehingga populasi <b>rumput menurun drastis</b>. Melimpahnya mangsa kemudian memicu pertumbuhan populasi <b>serigala</b>.';
  } else if (actionType === 'add_wolves') {
    s.wolves = Math.min(80, s.wolves + 10);
    s.lastEcoAction = 'Aksi: Menambahkan +10 Ekor Serigala rawrrr (Peningkatan Predator Puncak)';
    s.lastEcoExplain = '<b>Dampak Ekologis:</b> Peningkatan jumlah predator mempercepat pemangsaan sehingga populasi <b>kelinci menurun</b>, yang pada gilirannya memberi kesempatan bagi <b>rumput (produsen) untuk tumbuh subur kembali</b>.';
  } else if (actionType === 'hunt_wolves') {
    s.wolves = Math.max(0, s.wolves - 12);
    s.lastEcoAction = 'Aksi: Perburuan Predator Puncak (-12 Serigala / Trophic Cascade)';
    s.lastEcoExplain = '<b>Dampak Ekologis (Trophic Cascade):</b> Berkurangnya predator puncak menyebabkan populasi <b>kelinci meledak tak terkendali</b>, sehingga rumput habis dimakan (<i>overgrazing</i>) dan berisiko memicu kelaparan massal.';
  } else if (actionType === 'toggle_ddt') {
    s.pesticide = !s.pesticide;
    s.lastEcoAction = s.pesticide ? 'Aksi: Penyemprotan Pestisida DDT (Biomagnifikasi)' : 'Aksi: Menghentikan Penggunaan Pestisida DDT';
    s.lastEcoExplain = s.pesticide
      ? '<b>Dampak Ekologis (Biomagnifikasi):</b> Racun DDT yang tidak dapat diuraikan terakumulasi semakin pekat di jaringan lemak organisme pada tingkat trofik tertinggi, sehingga <b>serigala (predator puncak) mengalami keracunan paling parah</b>.'
      : 'Pemulihan bertahap ekosistem setelah sumber pencemar pestisida dihentikan.';
  } else if (actionType === 'energy_slide') {
    s.producerEnergy = val;
    s.lastEcoAction = `Aksi: Mengubah Energi Produsen Menjadi ${val} kkal`;
    s.lastEcoExplain = `Dengan energi awal produsen <b>${val} kkal</b>, Konsumen I menerima <b>${val * 0.1} kkal</b>, Konsumen II menerima <b>${val * 0.01} kkal</b>, dan Konsumen III hanya menerima <b>${val * 0.001} kkal</b>.`;
  }
  refreshDynamicControls();
  playClickSound();
};

window.chooseDichotomy = function (choice) {
  const mod = ALL_MODULES['taxonomy'];
  if (!mod) return;
  mod.state.userChoices.push(choice);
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
  let content = 'LAPORAN PRAKTIKUM VIRTUAL BIOLAB SMA\n';
  content += '=====================================\n\n';
  content += labLogs.map((row, i) => `${i + 1}. ${row}`).join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Laporan_Praktikum_BioLab_SMA.txt';
  a.click();
}

let pointerDown = false;
let handCursor = { x: -100, y: -100, normX: 0.5, normY: 0.5, tiltAngle: 0, isPinching: false, openFingers: 0, active: false };

function handleCanvasInteraction(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = clientX - rect.left, py = clientY - rect.top;
  const mod = ALL_MODULES[currentModKey];
  if (mod && mod.onPointer) {
    mod.onPointer(mod.state, px, py, width, height);
    refreshDynamicControls();
  }
}

canvas.addEventListener('mousedown', e => { pointerDown = true; handleCanvasInteraction(e.clientX, e.clientY); });
window.addEventListener('mousemove', e => { if (pointerDown) handleCanvasInteraction(e.clientX, e.clientY); });
window.addEventListener('mouseup', () => { pointerDown = false; });

canvas.addEventListener('touchstart', e => { pointerDown = true; handleCanvasInteraction(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
window.addEventListener('touchmove', e => { if (pointerDown) handleCanvasInteraction(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
window.addEventListener('touchend', () => { pointerDown = false; });

const videoElement = document.getElementById('webcam');
const camOverlay = document.getElementById('cam_overlay');
const camCtx = camOverlay.getContext('2d');
const camStatus = document.getElementById('cam-status');

if (typeof Hands !== 'undefined') {
  const hands = new Hands({ locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}` });
  hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.7, minTrackingConfidence: 0.7 });

  hands.onResults(results => {
    camStatus.style.display = 'none';
    camCtx.save();
    camCtx.clearRect(0, 0, camOverlay.width, camOverlay.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const lm = results.multiHandLandmarks[0];
      drawConnectors(camCtx, lm, HAND_CONNECTIONS, { color: '#34d399', lineWidth: 2 });
      drawLandmarks(camCtx, lm, { color: '#ffffff', lineWidth: 1, radius: 2 });

      const thumb = lm[4], index = lm[8], wrist = lm[0], midMcp = lm[9];
      const normX = 1 - (thumb.x + index.x) / 2;
      const normY = (thumb.y + index.y) / 2;
      const hx = normX * width, hy = normY * height;
      const isPinching = Math.hypot(thumb.x - index.x, thumb.y - index.y) < 0.06;
      const tiltAngle = Math.abs(Math.atan2(midMcp.x - wrist.x, wrist.y - midMcp.y));

      let openFingers = 0;
      if (lm[8].y < lm[6].y) openFingers++;
      if (lm[12].y < lm[10].y) openFingers++;
      if (lm[16].y < lm[14].y) openFingers++;
      if (lm[20].y < lm[18].y) openFingers++;

      handCursor = { x: hx, y: hy, normX, normY, tiltAngle, isPinching, openFingers, active: true };
      document.getElementById('hud-input').textContent = `🖐️ Kamera Aktif (${isPinching ? 'Cubit/Tuang' : openFingers + ' Jari'})`;

      const mod = ALL_MODULES[currentModKey];
      if (mod && mod.onHand) mod.onHand(mod.state, handCursor, width, height);
      if (isPinching && mod && mod.onPointer) mod.onPointer(mod.state, hx, hy, width, height);
    } else {
      handCursor.active = false;
      document.getElementById('hud-input').textContent = '🖐️ Kamera Siaga (Arahkan Tangan)';
    }
    camCtx.restore();
  });

  const cameraUtils = new Camera(videoElement, {
    onFrame: async () => { await hands.send({ image: videoElement }); },
    width: 640, height: 480
  });
  cameraUtils.start().catch(() => {
    camStatus.innerHTML = 'Kamera Tidak Tersedia<br>(Gunakan Mouse/Touch)';
  });
}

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

  ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
  ctx.fillRect(0, height * 0.69, width, height * 0.31);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, height * 0.69); ctx.lineTo(width, height * 0.69); ctx.stroke();

  const mod = ALL_MODULES[currentModKey];
  if (mod) {
    mod.update(mod.state, dt, simTime, helpers);
    mod.draw(ctx, width, height, mod.state, helpers);
  }

  drawRealtimeChart();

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
