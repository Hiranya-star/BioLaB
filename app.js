const ALL_SIM_MODULES = Object.assign(
  {},
  window.MODULES_BIOTECH_MICRO || {},
  window.MODULES_CELL_PHYSIO_GEN || {}
);

let currentView = 'home';
let currentSimKey = 'fermentation';
let simTimeScale = 1;
let simTime = 0;
let chartSeries1 = [];
let chartSeries2 = [];
let chartSampleTimer = 0;
let soundEnabled = true;

let notebookEntries = JSON.parse(localStorage.getItem('biolab_notebook') || '[]');
let savedAnnotations = JSON.parse(localStorage.getItem('biolab_annotations') || '[]');
let comparisonRows = [
  { topic: 'Enzim Katalase', variable: 'Suhu 37°C, pH Netral', result: 'Buih O₂ 8.5 cm (Bara Api Menyala)', score: 85, status: 'Optimal' },
  { topic: 'Enzim Katalase', variable: 'Suhu 75°C (Dipanaskan)', result: 'Buih O₂ 0.0 cm (Bara Api Padam)', score: 5, status: 'Denaturasi' }
];

// ================= AUDIO FEEDBACK =================
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playClickSound() {
  if (!soundEnabled) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain); gain.connect(audioCtx.destination);
  const now = audioCtx.currentTime;
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(780, now + 0.06);
  gain.gain.setValueAtTime(0.07, now);
  gain.gain.exponentialRampToValueAtTime(0.004, now + 0.06);
  osc.start(now); osc.stop(now + 0.06);
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  document.getElementById('btn-sound').textContent = soundEnabled ? '🔊 Efek Suara: ON' : '🔇 Efek Suara: OFF';
}

// ================= NAVIGASI HOMESCREEN & COLLAPSIBLE SIDEBAR =================
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('collapsed');
}

function toggleGuideModal(show) {
  const modal = document.getElementById('guide-modal');
  if (modal) modal.classList.toggle('open', show);
}

function toggleThemeMode() {
  const isLight = document.body.classList.toggle('light-mode');
  const btn = document.getElementById('btn-theme-toggle');
  if (btn) btn.textContent = isLight ? '🌙' : '☀️';
  localStorage.setItem('biolab_theme', isLight ? 'light' : 'dark');
}

if (localStorage.getItem('biolab_theme') === 'light') {
  document.body.classList.add('light-mode');
  const btn = document.getElementById('btn-theme-toggle');
  if (btn) btn.textContent = '🌙';
}

function toggleNavGroup(groupId) {
  const el = document.getElementById(groupId);
  const wasOpen = el.classList.contains('open');
  document.querySelectorAll('.nav-group-items').forEach(g => g.classList.remove('open'));
  if (!wasOpen) el.classList.add('open');
}

function navigateTo(viewKey) {
  currentView = viewKey;
  document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
  const target = document.getElementById('view-' + viewKey);
  if (target) target.classList.add('active');

  document.getElementById('nav-home').classList.toggle('active', viewKey === 'home');
  document.querySelectorAll('.nav-item').forEach(btn => {
    const active = btn.dataset.view === viewKey;
    btn.classList.toggle('active', active);
    if (active && btn.parentElement) {
      document.querySelectorAll('.nav-group-items').forEach(g => g.classList.remove('open'));
      btn.parentElement.classList.add('open');
    }
  });

  const titles = {
    home: '🏠 Beranda / Overview',
    microscope: '🔬 A. Virtual Laboratory / 1. Virtual Microscope',
    library: '🔬 A. Virtual Laboratory / 2. Specimen Library',
    viewer3d: '🔬 A. Virtual Laboratory / 3. 3D Biology Viewer',
    simulator: '🔬 A. Virtual Laboratory / 4. Experiment Simulator (14 Praktikum)',
    cellexplorer: '🧬 B. Interactive Explorer / 5. Cell Explorer',
    dnaexplorer: '🧬 B. Interactive Explorer / 6. DNA Explorer',
    biocase: '🧬 B. Interactive Explorer / 7. Bio Case Investigation',
    notebook: '📊 C. Research & Data Lab / 8. Digital Lab Notebook',
    comparison: '📊 C. Research & Data Lab / 9. Experiment Comparison',
    annotation: '📊 C. Research & Data Lab / 10. Microscope Image Annotation',
    livemonitor: '📊 C. Research & Data Lab / 11. Live Sensor Monitor',
    report: '📄 D. Scientific Report / 12. Scientific Report Builder'
  };
  document.getElementById('breadcrumb').textContent = titles[viewKey] || viewKey;

  if (viewKey === 'microscope') updateMicroscope();
  if (viewKey === 'library') renderLibrary('all');
  if (viewKey === 'viewer3d') select3DModel(document.getElementById('v3d-model').value);
  if (viewKey === 'simulator') onSimCategoryFilter(true);
  if (viewKey === 'cellexplorer') setCellExplorerType('plant');
  if (viewKey === 'dnaexplorer') renderDnaExplorer();
  if (viewKey === 'biocase') loadBioCase(0);
  if (viewKey === 'notebook') renderNotebook();
  if (viewKey === 'comparison') renderComparisonView();
  if (viewKey === 'annotation') drawAnnotationCanvas();
  if (viewKey === 'report') renderReportPreview();
  updateStatsBadge();
  playClickSound();
}

function openSimTopic(topicKey) {
  currentSimKey = topicKey;
  document.getElementById('sim-cat-filter').value = 'all';
  navigateTo('simulator');
  switchSimModule(topicKey);
}

function handleGlobalSearch(q) {
  const query = q.trim().toLowerCase();
  if (!query) return;
  if (query.includes('virus') || query.includes('fag')) openSimTopic('virus');
  else if (query.includes('bakteri') || query.includes('gram') || query.includes('archaea')) openSimTopic('bacteria');
  else if (query.includes('fermentasi') || query.includes('tempe') || query.includes('tapai')) openSimTopic('fermentation');
  else if (query.includes('katalase') || query.includes('enzim')) openSimTopic('enzyme');
  else if (query.includes('fotosintesis') || query.includes('hydrilla')) openSimTopic('photosynthesis');
  else if (query.includes('osmosis') || query.includes('plasmolisis')) openSimTopic('osmosis');
  else if (query.includes('jantung') || query.includes('ekg')) openSimTopic('heart');
  else if (query.includes('saraf') || query.includes('sinapsis')) openSimTopic('neuron');
  else if (query.includes('makanan') || query.includes('lugol')) openSimTopic('food_test');
  else if (query.includes('protein') || query.includes('mutasi')) openSimTopic('protein_synth');
  else if (query.includes('mendel') || query.includes('persilangan')) openSimTopic('mendel');
  else if (query.includes('ekosistem') || query.includes('piramida')) openSimTopic('ecosystem');
  else if (query.includes('mikroskop')) navigateTo('microscope');
  else if (query.includes('spesimen')) { navigateTo('library'); renderLibrary('all', null, query); }
  else if (query.includes('laporan') || query.includes('pdf')) navigateTo('report');
}

function updateStatsBadge() {
  document.getElementById('nb-badge').textContent = notebookEntries.length;
  document.getElementById('home-stat-notes').textContent = `${notebookEntries.length} Entri`;
}

// ================= HELPER & MESIN 14 MODUL EXPERIMENT SIMULATOR =================
const simHelpers = {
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
    if (chartSampleTimer < 0.14) return;
    chartSampleTimer = 0;
    chartSeries1.push(Math.max(0, Math.min(100, v1)));
    chartSeries2.push(Math.max(0, Math.min(100, v2)));
    if (chartSeries1.length > 60) chartSeries1.shift();
    if (chartSeries2.length > 60) chartSeries2.shift();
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
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 10.5px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText(caption, cx, cy + radius + 16);
  }
};

function onSimCategoryFilter(keepCurrent = false) {
  const cat = document.getElementById('sim-cat-filter').value;
  const sel = document.getElementById('sim-topic-select');
  const keys = Object.keys(ALL_SIM_MODULES).filter(k => cat === 'all' || ALL_SIM_MODULES[k].category === cat);
  sel.innerHTML = keys.map(k => `<option value="${k}">${ALL_SIM_MODULES[k].title}</option>`).join('');
  if (keepCurrent && keys.includes(currentSimKey)) {
    sel.value = currentSimKey;
    switchSimModule(currentSimKey);
  } else if (keys.length > 0) {
    switchSimModule(keys[0]);
  }
}

function switchSimModule(key) {
  if (!ALL_SIM_MODULES[key]) return;
  currentSimKey = key;
  document.getElementById('sim-topic-select').value = key;
  simTime = 0; chartSeries1 = []; chartSeries2 = [];
  const mod = ALL_SIM_MODULES[key];
  if (mod.init) mod.init(mod.state);
  refreshDynamicControls();
  playClickSound();
}

function refreshDynamicControls() {
  const mod = ALL_SIM_MODULES[currentSimKey];
  if (mod) document.getElementById('dynamic-controls').innerHTML = mod.renderControls(mod.state);
}

function setSimTimeScale(scale) {
  simTimeScale = scale;
  document.getElementById('btn-sim-play').classList.toggle('green-active', scale === 1);
  document.getElementById('btn-sim-slow').classList.toggle('amber-active', scale === 0.25);
  document.getElementById('btn-sim-pause').classList.toggle('danger-active', scale === 0);
  playClickSound();
}

function resetSimModule() {
  switchSimModule(currentSimKey);
}

// Ekspos fungsi global yang dipanggil oleh tombol di dalam modules_biotech_micro.js & modules_cell_physio_gen.js
window.setModProp = function (prop, value) {
  const mod = ALL_SIM_MODULES[currentSimKey];
  if (!mod) return;
  mod.state[prop] = value;
  refreshDynamicControls();
  playClickSound();
};

window.triggerBacteriaEvent = function (prop, value, eventDesc) {
  const mod = ALL_SIM_MODULES['bacteria'];
  if (!mod) return;
  mod.state[prop] = value;
  mod.state.reactionPulse = 1.0;
  mod.state.lastEventText = eventDesc;
  refreshDynamicControls();
  playClickSound();
};

window.triggerProteinAction = function (mutType, dnaStr, titleStr) {
  const mod = ALL_SIM_MODULES['protein_synth'];
  if (!mod) return;
  mod.state.mutationType = mutType;
  mod.state.dnaStrand = dnaStr;
  mod.state.actionTitle = titleStr;
  mod.state.ribosomePos = 0;
  refreshDynamicControls();
  playClickSound();
};

window.triggerEcoAction = function (actionType, val) {
  const mod = ALL_SIM_MODULES['ecosystem'];
  if (!mod) return;
  const s = mod.state;
  if (actionType === 'mode_dyn') {
    s.viewMode = 'dynamics';
    s.lastEcoAction = 'Aksi: Beralih ke Simulasi Dinamika Populasi Predator-Mangsa';
    s.lastEcoExplain = 'Mengamati fluktuasi populasi rumput (produsen), kelinci (konsumen I), dan serigala (predator puncak) secara siklik.';
  } else if (actionType === 'mode_pyr') {
    s.viewMode = 'pyramid';
    s.lastEcoAction = 'Aksi: Menampilkan Piramida Energi (Aturan 10% Lindeman)';
    s.lastEcoExplain = 'Hanya sekitar 10% energi kimia yang berpindah dari satu tingkat trofik ke trofik di atasnya.';
  } else if (actionType === 'add_rabbits') {
    s.rabbits = Math.min(100, s.rabbits + 20);
    s.lastEcoAction = 'Aksi: Menambahkan +20 Ekor Kelinci (Ledakan Konsumen Primer)';
    s.lastEcoExplain = '<b>Dampak Ekologis:</b> Lonjakan kelinci menurunkan populasi <b>rumput</b> secara drastis, lalu memicu kenaikan populasi <b>serigala</b>.';
  } else if (actionType === 'add_wolves') {
    s.wolves = Math.min(80, s.wolves + 10);
    s.lastEcoAction = 'Aksi: Menambahkan +10 Ekor Serigala (Peningkatan Predator Puncak)';
    s.lastEcoExplain = '<b>Dampak Ekologis:</b> Peningkatan predator menekan populasi <b>kelinci</b> sehingga <b>rumput</b> kembali pulih.';
  } else if (actionType === 'hunt_wolves') {
    s.wolves = Math.max(0, s.wolves - 12);
    s.lastEcoAction = 'Aksi: Perburuan Predator Puncak (-12 Serigala / Trophic Cascade)';
    s.lastEcoExplain = '<b>Dampak Ekologis (Trophic Cascade):</b> Hilangnya predator puncak menyebabkan populasi <b>kelinci meledak</b> dan menghabiskan rumput.';
  } else if (actionType === 'toggle_ddt') {
    s.pesticide = !s.pesticide;
    s.lastEcoAction = s.pesticide ? 'Aksi: Penyemprotan Pestisida DDT (Biomagnifikasi)' : 'Aksi: Menghentikan Penggunaan Pestisida DDT';
    s.lastEcoExplain = s.pesticide
      ? '<b>Dampak Ekologis (Biomagnifikasi):</b> Racun DDT menumpuk paling pekat pada predator puncak (serigala).'
      : 'Pemulihan bertahap ekosistem setelah sumber pencemar pestisida dihentikan.';
  } else if (actionType === 'energy_slide') {
    s.producerEnergy = val;
    s.lastEcoAction = `Aksi: Mengubah Energi Produsen Menjadi ${val} kkal`;
    s.lastEcoExplain = `Konsumen I menerima <b>${val * 0.1} kkal</b>, Konsumen II <b>${val * 0.01} kkal</b>, dan Konsumen III <b>${val * 0.001} kkal</b>.`;
  }
  refreshDynamicControls();
  playClickSound();
};

window.chooseDichotomy = function (choice) {
  const mod = ALL_SIM_MODULES['taxonomy'];
  if (!mod) return;
  mod.state.userChoices.push(choice);
  refreshDynamicControls();
  playClickSound();
};

// ================= TANTANGAN PRAKTIKUM MANDIRI =================
let challengeScore = 0;
let activeChallenge = null;

const CHALLENGES = [
  { mod: 'fermentation', prompt: 'Buatlah <b>Yoghurt</b>! Pilih substrat Susu, campurkan Lactobacillus (Tuang & Aduk ≥ 50%), mode Anaerob, suhu 35–45°C.', check: s => s.substrate === 'susu' && s.microbe === 'lactobacillus' && s.pourAmount >= 50 && s.stirProgress >= 40 && !s.aerobic && s.temp >= 35 && s.temp <= 45 },
  { mod: 'enzyme', prompt: 'Buktikan gas oksigen pada reaksi optimal enzim katalase! Atur suhu 35–40°C, pH Netral, dan masukkan bara api.', check: s => s.temp >= 35 && s.temp <= 40 && s.reagent === 'neutral' && s.emberTest === true },
  { mod: 'bacteria', prompt: 'Uji resistensi <b>Archaebacteria Halofil</b> terhadap antibiotik Penisilin!', check: s => s.species === 'archaea_halo' && s.antibiotic === 'penicillin' },
  { mod: 'virus', prompt: 'Amati tahap <b>Penetrasi (Injeksi Asam Nukleat DNA)</b> pada Siklus Litik Bakteriofag T4!', check: s => s.cycle === 'lytic' && (s.manualStage === 1 || Math.floor(s.phaseProgress / 20) === 1) },
  { mod: 'osmosis', prompt: 'Buat sel daun <i>Rhoeo discolor</i> mengalami <b>Plasmolisis</b>!', check: s => s.solution === 'hypertonic' && s.turgor < 0.65 },
  { mod: 'neuron', prompt: 'Picu impuls saraf cepat dengan konduksi saltatori + stimulan kafein pada rangsangan ≥ 75 mV!', check: s => s.stimulus >= 75 && s.myelin === true && s.drug === 'caffeine' },
  { mod: 'protein_synth', prompt: 'Simulasikan mutasi titik penyebab <b>Anemia Sel Sabit</b> (Missense Mutation)!', check: s => s.mutationType === 'missense' }
];

function startChallenge() {
  const pool = CHALLENGES.filter(c => c.mod === currentSimKey);
  const list = pool.length > 0 ? pool : CHALLENGES;
  activeChallenge = list[Math.floor(Math.random() * list.length)];
  if (activeChallenge.mod !== currentSimKey) openSimTopic(activeChallenge.mod);
  document.getElementById('challenge-text').innerHTML = activeChallenge.prompt;
  playClickSound();
}

function verifyChallenge() {
  if (!activeChallenge) return startChallenge();
  const mod = ALL_SIM_MODULES[activeChallenge.mod];
  if (mod && activeChallenge.check(mod.state)) {
    challengeScore += 20;
    document.getElementById('challenge-score').textContent = `Skor: ${challengeScore}`;
    document.getElementById('challenge-text').innerHTML = `✅ <b>Tepat (+20 Poin)!</b> Klik Soal Baru untuk tantangan berikutnya.`;
    activeChallenge = null;
    playClickSound();
  } else {
    document.getElementById('challenge-text').innerHTML = `⚠️ <b>Belum Tepat!</b> Sesuaikan pengaturan dengan soal: ${activeChallenge.prompt}`;
  }
}

// ================= INTEGRASI SIMULATOR KE LAB NOTEBOOK & COMPARISON =================
function saveCurrentSimToNotebook() {
  const mod = ALL_SIM_MODULES[currentSimKey];
  const m1 = `${document.getElementById('m1-label').textContent}: ${document.getElementById('m1-val').textContent}`;
  const m2 = `${document.getElementById('m2-label').textContent}: ${document.getElementById('m2-val').textContent}`;
  const m3 = `${document.getElementById('m3-label').textContent}: ${document.getElementById('m3-val').textContent}`;
  const fb = document.getElementById('fb-desc').textContent;

  notebookEntries.unshift({
    id: Date.now(),
    date: new Date().toLocaleString('id-ID'),
    title: mod.title,
    problem: `Bagaimana pengaruh perlakuan variabel pada praktikum ${mod.title}?`,
    hypothesis: 'Perubahan variabel bebas memengaruhi laju reaksi dan respons biologis spesimen.',
    tools: `Virtual BioLab Simulator — ${mod.title}`,
    steps: `1. Menyiapkan instrumen virtual. 2. Mengatur variabel (${m1}; ${m2}). 3. Mengamati hasil (${m3}).`,
    result: `${m1} | ${m2} | ${m3}. Kesimpulan: ${fb}`
  });
  localStorage.setItem('biolab_notebook', JSON.stringify(notebookEntries));
  updateStatsBadge();
  alert('Data praktikum berhasil disimpan ke Digital Lab Notebook!');
}

function pushCurrentSimToComparison() {
  const mod = ALL_SIM_MODULES[currentSimKey];
  const m1 = `${document.getElementById('m1-val').textContent}`;
  const m3 = `${document.getElementById('m3-val').textContent}`;
  const st = `${document.getElementById('m4-val').textContent}`;
  const score = chartSeries1.length > 0 ? Math.round(chartSeries1[chartSeries1.length - 1]) : 50;
  comparisonRows.push({ topic: mod.title.slice(0, 26), variable: m1, result: m3, score, status: st });
  navigateTo('comparison');
}

// ================= INTERAKSI POINTER PADA KANVAS PRAKTIKUM =================
const labCanvas = document.getElementById('labCanvas');
let labPointerDown = false;
function handleLabPointer(clientX, clientY) {
  const rect = labCanvas.getBoundingClientRect();
  const px = (clientX - rect.left) * (labCanvas.width / rect.width);
  const py = (clientY - rect.top) * (labCanvas.height / rect.height);
  const mod = ALL_SIM_MODULES[currentSimKey];
  if (mod && mod.onPointer) {
    mod.onPointer(mod.state, px, py, labCanvas.width, labCanvas.height);
    refreshDynamicControls();
  }
}
labCanvas.addEventListener('mousedown', e => { labPointerDown = true; handleLabPointer(e.clientX, e.clientY); });
window.addEventListener('mousemove', e => { if (labPointerDown && currentView === 'simulator') handleLabPointer(e.clientX, e.clientY); });
window.addEventListener('mouseup', () => { labPointerDown = false; });

function drawSimChart() {
  const cc = document.getElementById('chartCanvas');
  const cctx = cc.getContext('2d');
  const cw = cc.width, ch = cc.height;
  cctx.clearRect(0, 0, cw, ch);
  [chartSeries1, chartSeries2].forEach((arr, idx) => {
    if (arr.length < 2) return;
    cctx.strokeStyle = idx === 0 ? '#34d399' : '#fbbf24';
    cctx.lineWidth = 2; cctx.beginPath();
    arr.forEach((v, i) => {
      const px = (i / 59) * cw, py = ch - 6 - (v / 100) * (ch - 12);
      if (i === 0) cctx.moveTo(px, py); else cctx.lineTo(px, py);
    });
    cctx.stroke();
  });
}

// ================= 1. VIRTUAL MICROSCOPE =================
let microShowLabels = true;
function toggleMicroLabels() {
  microShowLabels = !microShowLabels;
  document.getElementById('btn-micro-labels').textContent = `🏷️ Identifikasi Bagian: ${microShowLabels ? 'ON' : 'OFF'}`;
  updateMicroscope();
}

function updateMicroscope() {
  const slide = document.getElementById('micro-slide').value;
  const mag = +document.getElementById('micro-mag').value;
  const focus = +document.getElementById('micro-focus').value;
  const light = +document.getElementById('micro-light').value;

  document.getElementById('micro-mag-val').textContent = mag + 'x';
  document.getElementById('micro-focus-val').textContent = focus + '%';
  document.getElementById('micro-light-val').textContent = light + '%';

  const c = document.getElementById('microCanvas');
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height, cx = w / 2, cy = h / 2;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#040812'; ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, 185, 0, Math.PI * 2); ctx.clip();
  const lum = Math.round(25 + (light / 100) * 215);
  ctx.fillStyle = `rgb(${lum}, ${lum}, ${Math.min(255, lum + 12)})`;
  ctx.fillRect(cx - 190, cy - 190, 380, 380);

  const blurPx = Math.abs(100 - focus) * 0.08;
  ctx.filter = blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : 'none';

  const scale = mag / 400;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);

  const notes = {
    onion: '<b>Hasil Pengamatan Allium cepa:</b> Terlihat dinding sel selulosa berbentuk segi empat memanjang yang tersusun rapat, sitoplasma bening, dan inti sel (nukleus) berwarna jingga kecokelatan setelah ditetesi Lugol.',
    cheek: '<b>Hasil Pengamatan Sel Epitel Pipi:</b> Sel berbentuk pipih tidak beraturan tanpa dinding sel, membran plasma tipis, dan nukleus bulat di tengah.',
    rhoeo: '<b>Hasil Pengamatan Daun Rhoeo discolor:</b> Sel epidermis mengandung pigmen antosianin ungu di vakuola serta celah stomata yang diapit dua sel penjaga.',
    bacteria: '<b>Hasil Pengamatan Kultur Bakteri:</b> Tampak sel bakteri berbentuk batang (basil) merah muda dan bulat bergerombol (stafilokokus) berwarna ungu.',
    paramecium: '<b>Hasil Pengamatan Paramecium caudatum:</b> Protista bersilia bergerak lincah dengan makronukleus besar dan vakuola kontraktil berbentuk bintang.'
  };

  if (slide === 'onion') {
    for (let r = -3; r <= 3; r++) for (let col = -2; col <= 2; col++) {
      const x = col * 110 + (r % 2) * 35 - 55, y = r * 48 - 24;
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 110, 48);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)'; ctx.fillRect(x + 2, y + 2, 106, 44);
      ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.arc(x + 55, y + 24, 7, 0, Math.PI * 2); ctx.fill();
    }
    if (microShowLabels) { ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('← Dinding Sel Selulosa', 10, -24); ctx.fillText('← Nukleus', 5, 24); }
  } else if (slide === 'cheek') {
    [[-50, -30], [45, -20], [-10, 45], [65, 55]].forEach(([px, py]) => {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.32)'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(px, py, 44, 30, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
    });
    if (microShowLabels) { ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('← Membran Plasma', 88, -20); ctx.fillText('← Nukleus', 48, -16); }
  } else if (slide === 'rhoeo') {
    for (let r = -2; r <= 2; r++) for (let col = -2; col <= 2; col++) {
      const x = col * 85 - 42, y = r * 62 - 31;
      ctx.fillStyle = 'rgba(147, 51, 234, 0.55)'; ctx.strokeStyle = '#166534'; ctx.lineWidth = 2.5;
      ctx.fillRect(x, y, 85, 62); ctx.strokeRect(x, y, 85, 62);
    }
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.ellipse(-10, 0, 10, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, 0, 10, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.ellipse(0, 0, 3, 14, 0, 0, Math.PI * 2); ctx.fill();
    if (microShowLabels) { ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px Segoe UI'; ctx.fillText('← Sel Penjaga & Stomata', 22, 4); }
  } else if (slide === 'bacteria') {
    for (let i = 0; i < 16; i++) {
      const bx = ((i * 53) % 220) - 110, by = ((i * 37) % 200) - 100;
      ctx.fillStyle = i % 2 === 0 ? '#be123c' : '#6b21a8';
      if (i % 2 === 0) { ctx.beginPath(); ctx.roundRect(bx, by, 22, 7, 3.5); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.arc(bx + 8, by + 3, 5, 0, Math.PI * 2); ctx.fill(); }
    }
  } else {
    ctx.fillStyle = 'rgba(14, 116, 144, 0.35)'; ctx.strokeStyle = '#0e7490'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, 95, 40, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#155e75'; ctx.beginPath(); ctx.ellipse(-12, 0, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
  ctx.filter = 'none';
  ctx.restore();

  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, 185, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 11px Courier New';
  ctx.fillText(`Skala: ${(200 / scale).toFixed(0)} µm`, cx - 170, cy + 175);

  document.getElementById('micro-caption').textContent = `Preparat: ${document.getElementById('micro-slide').selectedOptions[0].text} • Perbesaran ${mag}x`;
  document.getElementById('micro-obs-note').innerHTML = notes[slide];
}

function saveMicroToNotebook() {
  const slideName = document.getElementById('micro-slide').selectedOptions[0].text;
  const mag = document.getElementById('micro-mag').value;
  notebookEntries.unshift({
    id: Date.now(),
    date: new Date().toLocaleString('id-ID'),
    title: `Pengamatan Mikroskop: ${slideName} (${mag}x)`,
    problem: `Bagaimana struktur mikroskopis ${slideName}?`,
    hypothesis: 'Setiap jenis sel/mikroorganisme memiliki ciri organel dan bentuk khas.',
    tools: `Mikroskop Virtual (${mag}x), Preparat ${slideName}`,
    steps: '1. Memasang preparat digital. 2. Mengatur perbesaran, fokus, dan diafragma. 3. Mengidentifikasi struktur.',
    result: document.getElementById('micro-obs-note').textContent
  });
  localStorage.setItem('biolab_notebook', JSON.stringify(notebookEntries));
  updateStatsBadge();
  alert('Hasil pengamatan mikroskop berhasil disimpan ke Digital Lab Notebook!');
}

function captureToAnnotation() {
  const srcCanvas = document.getElementById('microCanvas');
  annoBgImage = new Image();
  annoBgImage.onload = () => { navigateTo('annotation'); drawAnnotationCanvas(); };
  annoBgImage.src = srcCanvas.toDataURL('image/png');
}

// ================= 2. SPECIMEN LIBRARY =================
function renderLibrary(category = 'all', btnEl = null, searchQuery = '') {
  if (btnEl) {
    btnEl.parentElement.querySelectorAll('.ui-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  }
  const grid = document.getElementById('library-grid');
  const filtered = window.BIO_DATA.specimens.filter(sp => {
    const matchCat = category === 'all' || sp.cat === category;
    const matchSearch = !searchQuery || (sp.name + sp.sci + sp.char).toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });
  grid.innerHTML = filtered.map(sp => `
    <div class="spec-card">
      <span class="pillar-badge">${sp.cat}</span>
      <h4>${sp.name}</h4>
      <i>${sp.sci} (${sp.tax})</i>
      <p><b>Karakteristik:</b> ${sp.char}</p>
      <p><b>Habitat:</b> ${sp.hab}</p>
      <p><b>Fungsi:</b> ${sp.func}</p>
    </div>
  `).join('');
}
function filterLibrary(cat, btn) { renderLibrary(cat, btn); }

// ================= 3. 3D BIOLOGY VIEWER (TERINTEGRASI ANATOMI 3D VIRUS, BAKTERI, 3 DIVISI FUNGI, SEL & ORGAN) =================
const v3dState = { model: 'virus_t4', rotX: 0.18, rotY: 0.28, zoom: 1.0, explode: 0, selectedPart: 0, autoSpin: true, showLabels: true };
let v3dDragging = false;

function select3DModel(val) {
  v3dState.model = val;
  update3DInfo();
}

function set3DProp(prop, val) {
  v3dState[prop] = val;
  if (prop === 'zoom') document.getElementById('v3d-zoom-val').textContent = Math.round(val * 100) + '%';
  if (prop === 'explode') document.getElementById('v3d-exp-val').textContent = Math.round(val * 100) + '%';
  if (prop === 'selectedPart') {
    [0, 1, 2].forEach(i => document.getElementById('v3d-part-' + i).classList.toggle('active', i === val));
    update3DInfo();
  }
}

function update3DInfo() {
  const specs = {
    virus_t4: ['Bakteriofag T4', ['Kepala Ikosahedral & DNA: Kapsid protein pelindung DNA untai ganda.', 'Selubung Ekor Kontraktil: Berkontraksi menyuntikkan asam nukleat virus.', 'Lempeng Dasar & Serabut Ekor: Mengenali reseptor dinding sel E. coli.']],
    virus_covid: ['Virus Bersampul (Coronavirus / HIV)', ['Glikoprotein Spike: Berikatan dengan reseptor sel inang.', 'Amplop Lipid & Kapsid: Lapisan pelindung virus.', 'Untai RNA & Enzim Polimerase: Materi genetik virus.']],
    bacteria_ecoli: ['Sel Bakteri Prokariotik (E. coli)', ['Kapsul, Peptidoglikan & Flagela: Pelindung sel dan alat gerak.', 'Membran Plasma & Ribosom 70S: Sintesis protein & respirasi.', 'Nukleoid DNA Sirkuler & Plasmid: Materi genetik tanpa membran inti.']],
    fungi_rhizopus: ['Jamur Zygomycota (Rhizopus oryzae)', ['Sporangium & Sporangiospora: Kotak penghasil spora aseksual.', 'Sporangiofor (Hifa Senositik): Hifa tidak bersekat berdinding kitin.', 'Rizoid & Stolon: Penyerap nutrisi dari substrat organik.']],
    fungi_ascomycota: ['Jamur Ascomycota (Penicillium)', ['Konidiospora: Rantai spora aseksual di ujung fialid.', 'Konidiofor Bercabang: Tangkai pembawa konidia berbentuk kuas.', 'Hifa Bersepta: Hifa dengan sekat melintang berpori.']],
    fungi_basidiomycota: ['Jamur Basidiomycota (Volvariella)', ['Tudung (Pileus) & Lamela: Tempat basidium membentuk basidiospora.', 'Tangkai (Stipe) & Annulus: Penopang tubuh buah basidiokarp.', 'Volva & Miselium: Cawan dasar dan jaringan hifa di substrat.']],
    plant_cell: ['Sel Tumbuhan', ['Dinding Sel Selulosa: Memberi bentuk kaku pada sel tumbuhan.', 'Vakuola Sentral: Menyimpan air dan menjaga tekanan turgor.', 'Kloroplas & Nukleus: Tempat fotosintesis dan pusat kendali genetik.']],
    animal_cell: ['Sel Hewan', ['Membran Plasma: Mengatur transpor zat keluar-masuk sel.', 'Nukleus & Nukleolus: Menyimpan kromosom DNA.', 'Mitokondria & Sentriol: Penghasil ATP dan pembelahan sel.']],
    heart_organ: ['Organ Jantung Manusia', ['Serambi Kanan & Bilik Kanan: Memompa darah kaya CO₂ ke paru-paru.', 'Serambi Kiri & Bilik Kiri: Memompa darah kaya O₂ ke seluruh tubuh.', 'Katup Trikuspidalis & Bikuspidalis: Mencegah aliran balik darah.']],
    mitochondria: ['Organel Mitokondria', ['Membran Luar: Pembatas organel yang permeabel terhadap molekul kecil.', 'Krista (Membran Dalam Berlekuk): Memperluas bidang transpor elektron.', 'Matriks Mitokondria: Tempat siklus Krebs dan DNA sirkuler mitokondria.']]
  };
  const cur = specs[v3dState.model];
  document.getElementById('v3d-info').innerHTML = `<b>${cur[0]}:</b><br>• ${cur[1][v3dState.selectedPart]}`;
}

const v3dCanvas = document.getElementById('viewer3dCanvas');
v3dCanvas.addEventListener('mousedown', () => v3dDragging = true);
window.addEventListener('mouseup', () => v3dDragging = false);
v3dCanvas.addEventListener('mousemove', e => {
  if (!v3dDragging) return;
  v3dState.rotY += e.movementX * 0.012;
  v3dState.rotX += e.movementY * 0.012;
});

function render3DViewer(dt) {
  if (v3dState.autoSpin && !v3dDragging) v3dState.rotY += dt * 0.65;
  const ctx = v3dCanvas.getContext('2d');
  const w = v3dCanvas.width, h = v3dCanvas.height, cx = w / 2, cy = h / 2;
  ctx.clearRect(0, 0, w, h);

  // Gunakan renderer anatomi 3D lengkap dari modul lama jika spesimen adalah virus/bakteri/jamur
  const microSpecs = ['virus_t4', 'virus_covid', 'bacteria_ecoli', 'fungi_rhizopus', 'fungi_ascomycota', 'fungi_basidiomycota'];
  if (microSpecs.includes(v3dState.model) && ALL_SIM_MODULES['micro_anatomy']) {
    const m = ALL_SIM_MODULES['micro_anatomy'];
    m.state.specimen = v3dState.model;
    m.state.rotX = v3dState.rotX;
    m.state.rotY = v3dState.rotY;
    m.state.zoom = v3dState.zoom;
    m.state.explode = v3dState.explode;
    m.state.selectedPart = v3dState.selectedPart;
    m.draw(ctx, w, h + 65, m.state);
    return;
  }

  const side = Math.sin(v3dState.rotY), tilt = Math.sin(v3dState.rotX), ex = v3dState.explode * 45;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(v3dState.zoom, v3dState.zoom);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.beginPath(); ctx.ellipse(0, 0, 175, 48 + Math.abs(tilt) * 20, side * 0.2, 0, Math.PI * 2); ctx.stroke();

  if (v3dState.model === 'plant_cell') {
    ctx.strokeStyle = '#10b981'; ctx.lineWidth = 7;
    ctx.strokeRect(-125 - ex * 0.4, -85 - ex * 0.3, 250 + ex * 0.8, 170 + ex * 0.6);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)'; ctx.beginPath(); ctx.roundRect(-55, -45, 115, 90, 18); ctx.fill();
    ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(-78 + side * 12, -32, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.ellipse(80 + side * 10, 35, 22, 11, 0.3, 0, Math.PI * 2); ctx.fill();
    if (v3dState.showLabels) {
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 11px Segoe UI';
      ctx.fillText('Dinding Selulosa', -120, -94); ctx.fillText('Vakuola Sentral', -38, 5); ctx.fillText('Kloroplas', 58, 58);
    }
  } else if (v3dState.model === 'animal_cell') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, 130 + ex * 0.4, 95 + ex * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(side * 16, tilt * 12, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.ellipse(72 - side * 14, -28, 22, 10, -0.4, 0, Math.PI * 2); ctx.fill();
    if (v3dState.showLabels) {
      ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 11px Segoe UI';
      ctx.fillText('Nukleus', -20, 48); ctx.fillText('Mitokondria', 52, -44);
    }
  } else if (v3dState.model === 'heart_organ') {
    ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.roundRect(-80 - ex * 0.3, -65, 76, 135, 22); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.roundRect(4 + ex * 0.3, -65, 76, 135, 22); ctx.fill();
    if (v3dState.showLabels) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('Jantung Kanan (CO₂)', -42 - ex * 0.3, 0); ctx.fillText('Jantung Kiri (O₂)', 42 + ex * 0.3, 0);
    }
  } else {
    ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 140, 62, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-70, -32); ctx.lineTo(-40, 28); ctx.lineTo(0, -32); ctx.lineTo(40, 28); ctx.lineTo(80, -28); ctx.lineTo(110, 0); ctx.stroke();
  }
  ctx.restore();
}

// ================= 5. CELL EXPLORER =================
let cellExpType = 'plant';
let cellQuizTarget = null;

function setCellExplorerType(type) {
  cellExpType = type; cellQuizTarget = null;
  document.getElementById('btn-cell-plant').classList.toggle('green-active', type === 'plant');
  document.getElementById('btn-cell-animal').classList.toggle('green-active', type === 'animal');
  const list = window.BIO_DATA.organelles[type];
  document.getElementById('cell-organelle-buttons').innerHTML = list.map(o => `<button class="ui-btn" onclick="selectOrganelle('${o.id}')">${o.name}</button>`).join('');
  selectOrganelle(list[0].id);
}

function selectOrganelle(id) {
  const list = window.BIO_DATA.organelles[cellExpType];
  const org = list.find(o => o.id === id) || list[0];
  if (cellQuizTarget) {
    if (org.id === cellQuizTarget.id) {
      document.getElementById('cell-exp-info').innerHTML = `✅ <b>Benar!</b> Itu adalah <b>${org.name}</b>. ${org.desc}`;
      cellQuizTarget = null;
    } else {
      document.getElementById('cell-exp-info').innerHTML = `❌ Belum tepat (kamu memilih ${org.name}). Petunjuk: <i>${cellQuizTarget.desc}</i>`;
    }
  } else {
    document.getElementById('cell-exp-info').innerHTML = `<b>${org.name}:</b> ${org.desc}`;
  }

  const c = document.getElementById('cellExpCanvas');
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  if (cellExpType === 'plant') {
    ctx.strokeStyle = '#10b981'; ctx.lineWidth = 8; ctx.strokeRect(140, 75, 400, 290);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)'; ctx.fillRect(280, 155, 175, 155);
    ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(230, 165, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.ellipse(455, 130, 32, 16, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.ellipse(225, 290, 30, 14, -0.3, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(340, 220, 195, 140, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(330, 210, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.ellipse(440, 165, 32, 15, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(235, 145, 22, 10); ctx.fillRect(242, 138, 10, 22);
    ctx.fillStyle = '#a855f7'; ctx.beginPath(); ctx.arc(255, 285, 18, 0, Math.PI * 2); ctx.fill();
  }
  list.forEach(o => {
    const isSel = o.id === org.id && !cellQuizTarget;
    ctx.fillStyle = isSel ? '#fbbf24' : '#ffffff';
    ctx.beginPath(); ctx.arc(o.x, o.y, isSel ? 9 : 6, 0, Math.PI * 2); ctx.fill();
    if (!cellQuizTarget) { ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 11px Segoe UI'; ctx.fillText(o.name, o.x + 12, o.y + 4); }
  });
}

function startCellQuiz() {
  const list = window.BIO_DATA.organelles[cellExpType];
  cellQuizTarget = list[Math.floor(Math.random() * list.length)];
  document.getElementById('cell-exp-info').innerHTML = `🎯 <b>Kuis Identifikasi Organel:</b> Klik tombol organel yang memiliki fungsi: <i>"${cellQuizTarget.desc}"</i>`;
}

// ================= 6. DNA EXPLORER =================
let dnaMode = 'helix';
let dnaSeq = 'TAC-GGA-CTT-ATT';
function setDnaMode(m) { dnaMode = m; renderDnaExplorer(); }
function setDnaSeq(seq) { dnaSeq = seq; renderDnaExplorer(); }

function renderDnaExplorer() {
  const info = {
    helix: '<b>Struktur Nukleotida & Heliks Ganda DNA:</b> Tersusun atas gugus fosfat, gula deoksiribosa, dan basa nitrogen (Purin: A, G; Pirimidin: T, C).',
    replication: '<b>Replikasi Semikonservatif DNA:</b> Enzim <i>Helikase</i> memutus ikatan hidrogen, lalu <i>DNA Polimerase</i> membentuk untai komplementer baru.',
    transcription: `<b>Transkripsi & Translasi (${dnaSeq}):</b> Untai DNA template ditranskripsi menjadi mRNA lalu diterjemahkan ribosom (${dnaSeq.includes('CAT') ? 'Mutasi Sabit: Glutamat → Valin' : 'Normal: Met - Pro - Glu - STOP'}).`
  };
  document.getElementById('dna-info').innerHTML = info[dnaMode];
}

function drawDnaCanvas(t) {
  const c = document.getElementById('dnaCanvas');
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height, cx = w / 2, cy = h / 2;
  ctx.clearRect(0, 0, w, h);
  const pairs = [['A', 'T'], ['G', 'C'], ['C', 'G'], ['T', 'A'], ['A', 'T'], ['G', 'C'], ['T', 'A'], ['C', 'G']];
  for (let i = 0; i < pairs.length; i++) {
    const x = 130 + i * 60, wave = Math.sin(t * 2 + i * 0.75) * 58, split = dnaMode === 'replication' ? 24 : 0;
    const y1 = cy - wave - split, y2 = cy + wave + split;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(x, y1, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(x, y2, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#020617'; ctx.font = 'bold 11px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText(pairs[i][0], x, y1 + 4); ctx.fillText(pairs[i][1], x, y2 + 4);
  }
  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12px Segoe UI'; ctx.textAlign = 'center';
  ctx.fillText(`Untai Template Aktif: 3'-${dnaSeq}-5'`, cx, h - 22);
}

function askDnaQuiz() {
  const box = document.getElementById('dna-quiz-box');
  box.style.display = 'block';
  box.innerHTML = `
    <b>Kuis Genetika:</b> Jika sepotong untai DNA memiliki urutan <code>3'-TAC-GGA-5'</code>, urutan kodon mRNA hasil transkripsinya adalah?<br>
    <div class="btn-row" style="margin-top:5px;">
      <button class="ui-btn" onclick="this.parentElement.nextElementSibling.textContent='✅ Tepat! T→A, A→U, C→G, G→C sehingga menghasilkan 5\'-AUG-CCU-3\'.'">5'-AUG-CCU-3'</button>
      <button class="ui-btn" onclick="this.parentElement.nextElementSibling.textContent='❌ Salah, RNA menggunakan Urasil (U) bukan Timin (T).'">5'-ATG-CCT-3'</button>
    </div>
    <div style="margin-top:4px; color:#34d399; font-weight:600;"></div>
  `;
}

// ================= 7. BIO CASE INVESTIGATION =================
function loadBioCase(idx) {
  const cs = window.BIO_DATA.cases[+idx];
  document.getElementById('case-container').innerHTML = `
    <div class="info-card">
      <h4 style="color:#fbbf24; margin-bottom:6px;">${cs.title}</h4>
      <p><b>Identifikasi Masalah:</b> ${cs.problem}</p>
      <p style="margin-top:6px;"><b>Data & Bukti Pendukung:</b> ${cs.data}</p>
      <p style="margin-top:6px;"><b>Pertanyaan Investigasi:</b><br>1. ${cs.questions[0]}<br>2. ${cs.questions[1]}</p>
    </div>
    <div class="control-panel">
      <h3>Penyusunan Solusi & Evaluasi</h3>
      <button class="ui-btn" style="text-align:left; margin-bottom:6px;" onclick="evaluateCase(${idx}, 0)">A. ${cs.choices[0]}</button>
      <button class="ui-btn" style="text-align:left;" onclick="evaluateCase(${idx}, 1)">B. ${cs.choices[1]}</button>
      <div class="info-card" id="case-eval-result" style="display:none; margin-top:8px;"></div>
    </div>
  `;
}

function evaluateCase(idx, choiceIdx) {
  const cs = window.BIO_DATA.cases[idx];
  const res = document.getElementById('case-eval-result');
  res.style.display = 'block';
  res.innerHTML = choiceIdx === cs.correctIdx ? `✅ <b>Analisis Ilmiah Tepat!</b><br>${cs.solution}` : `⚠️ <b>Evaluasi Ulang:</b> Tinjau kembali data laboratorium pada kasus di kiri.`;
}

// ================= 8. DIGITAL LAB NOTEBOOK =================
function addNotebookEntry() {
  const title = document.getElementById('nb-title').value.trim();
  if (!title) return alert('Isi judul eksperimen terlebih dahulu.');
  notebookEntries.unshift({
    id: Date.now(), date: new Date().toLocaleString('id-ID'), title,
    problem: document.getElementById('nb-problem').value,
    hypothesis: document.getElementById('nb-hypothesis').value,
    tools: document.getElementById('nb-tools').value,
    steps: document.getElementById('nb-steps').value,
    result: document.getElementById('nb-result').value
  });
  localStorage.setItem('biolab_notebook', JSON.stringify(notebookEntries));
  renderNotebook(); updateStatsBadge();
}

function renderNotebook() {
  const list = document.getElementById('notebook-list');
  if (notebookEntries.length === 0) {
    list.innerHTML = '<p style="color:#94a3b8; font-size:12px;">Belum ada catatan eksperimen. Simpan langsung dari Experiment Simulator atau Virtual Microscope.</p>';
    return;
  }
  list.innerHTML = notebookEntries.map(e => `
    <div class="nb-item">
      <div style="display:flex; justify-content:space-between;"><b style="color:#34d399;">${e.title}</b><small style="color:#94a3b8;">${e.date}</small></div>
      <p style="margin-top:3px;"><b>Rumusan Masalah:</b> ${e.problem || '-'}</p>
      <p><b>Hipotesis:</b> ${e.hypothesis || '-'}</p>
      <p><b>Hasil & Kesimpulan:</b> ${e.result || '-'}</p>
    </div>
  `).join('');
}

// ================= 9. EXPERIMENT COMPARISON =================
function clearComparison() { comparisonRows = []; renderComparisonView(); }
function runComparisonDemo() {
  comparisonRows = [
    { topic: 'Enzim Katalase', variable: 'Suhu 37°C, pH 7', result: 'Buih O₂ 8.5 cm (Bara Menyala)', score: 85, status: 'Optimal' },
    { topic: 'Enzim Katalase', variable: 'Suhu 75°C', result: 'Buih O₂ 0.0 cm (Padam)', score: 5, status: 'Denaturasi' },
    { topic: 'Kultur Bakteri', variable: 'Archaea + Penisilin', result: 'Zona Hambat 0 mm', score: 92, status: 'Kebal Penisilin' }
  ];
  renderComparisonView();
}

function renderComparisonView() {
  document.querySelector('#comp-table tbody').innerHTML = comparisonRows.map(r =>
    `<tr><td>${r.topic}</td><td>${r.variable}</td><td>${r.result}</td><td><b>${r.status}</b></td></tr>`
  ).join('');

  const c = document.getElementById('compChartCanvas');
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  const cols = ['#34d399', '#f43f5e', '#fbbf24', '#38bdf8'];
  comparisonRows.slice(-4).forEach((b, i) => {
    const bx = 65 + i * 145, bh = Math.max(8, b.score * 1.7);
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(bx, 195 - bh, 70, bh);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 10.5px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText(b.variable.slice(0, 16), bx + 35, 215);
    ctx.fillText(b.status, bx + 35, 188 - bh);
  });
  document.getElementById('comp-analysis').innerHTML = comparisonRows.length > 0
    ? `<b>Analisis Perbandingan (${comparisonRows.length} Perlakuan):</b> Kamu dapat menambahkan data langsung dari Experiment Simulator menggunakan tombol <b>📊 Bandingkan</b>.`
    : 'Belum ada data perbandingan. Klik "Muat Contoh Perbandingan" atau kirim data dari Experiment Simulator.';
}

// ================= 10. MICROSCOPE IMAGE ANNOTATION =================
let annoBgImage = null, annoMarkers = [], annoColor = '#fbbf24';
function setAnnoColor(col) { annoColor = col; }
function clearAnnotations() { annoMarkers = []; drawAnnotationCanvas(); }

function uploadAnnotationImage(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => { annoBgImage = new Image(); annoBgImage.onload = () => drawAnnotationCanvas(); annoBgImage.src = ev.target.result; };
  reader.readAsDataURL(file);
}

const annoCanvas = document.getElementById('annoCanvas');
annoCanvas.addEventListener('click', e => {
  const rect = annoCanvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (annoCanvas.width / rect.width);
  const y = (e.clientY - rect.top) * (annoCanvas.height / rect.height);
  annoMarkers.push({ x, y, label: document.getElementById('anno-label-text').value || 'Struktur', desc: document.getElementById('anno-desc-text').value || '', color: annoColor });
  drawAnnotationCanvas();
});

function drawAnnotationCanvas() {
  const ctx = annoCanvas.getContext('2d');
  ctx.clearRect(0, 0, annoCanvas.width, annoCanvas.height);
  if (annoBgImage) ctx.drawImage(annoBgImage, 0, 0, annoCanvas.width, annoCanvas.height);
  else {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, annoCanvas.width, annoCanvas.height);
    ctx.fillStyle = '#94a3b8'; ctx.font = '13px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillText('Unggah foto mikroskop atau klik "Kirim ke Anotasi" dari menu Virtual Microscope', annoCanvas.width / 2, annoCanvas.height / 2);
  }
  annoMarkers.forEach(m => {
    ctx.strokeStyle = m.color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(m.x, m.y, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(m.x + 10, m.y - 6); ctx.lineTo(m.x + 42, m.y - 24); ctx.stroke();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.85)'; ctx.fillRect(m.x + 42, m.y - 38, ctx.measureText(m.label).width + 16, 22);
    ctx.fillStyle = m.color; ctx.font = 'bold 11.5px Segoe UI'; ctx.textAlign = 'left'; ctx.fillText(m.label, m.x + 50, m.y - 23);
  });
  document.getElementById('anno-list').innerHTML = annoMarkers.map((m, i) => `<div>${i + 1}. <b>${m.label}:</b> ${m.desc}</div>`).join('');
}

function saveAnnotatedImage() {
  savedAnnotations.unshift({ date: new Date().toLocaleString('id-ID'), count: annoMarkers.length });
  localStorage.setItem('biolab_annotations', JSON.stringify(savedAnnotations));
  alert('Gambar hasil anotasi mikroskop tersimpan!');
}

// ================= 11. LIVE EXPERIMENT MONITORING =================
let sensorRunning = true, sensorHistory = [30.2, 30.3, 30.1, 30.4, 30.2];
function toggleSensorStream() { sensorRunning = !sensorRunning; document.getElementById('btn-sensor-toggle').textContent = sensorRunning ? '▶️ Sensor Aktif' : '⏸️ Sensor Dijeda'; }
setInterval(() => {
  if (!sensorRunning) return;
  const temp = (30 + Math.sin(Date.now() / 1500) * 0.6 + (Math.random() - 0.5) * 0.2).toFixed(1);
  const hum = (78 + Math.cos(Date.now() / 2000) * 2.5).toFixed(1);
  const lux = Math.round(1400 + Math.sin(Date.now() / 1200) * 65);
  const ph = (6.8 + Math.sin(Date.now() / 3000) * 0.1).toFixed(1);
  document.getElementById('sens-temp').textContent = `${temp} °C`;
  document.getElementById('sens-hum').textContent = `${hum} %`;
  document.getElementById('sens-light').textContent = `${lux} Lux`;
  document.getElementById('sens-ph').textContent = `${ph} pH`;
  sensorHistory.push(+temp); if (sensorHistory.length > 45) sensorHistory.shift();
  if (currentView === 'livemonitor') {
    const c = document.getElementById('sensorChartCanvas'), ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.5; ctx.beginPath();
    sensorHistory.forEach((v, i) => { const px = (i / 44) * c.width, py = c.height - 25 - ((v - 28) / 5) * (c.height - 50); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
    ctx.stroke();
  }
}, 900);

function saveSensorSnapshot() {
  notebookEntries.unshift({
    id: Date.now(), date: new Date().toLocaleString('id-ID'), title: 'Rekaman Sensor Live Monitoring',
    problem: 'Pemantauan kondisi lingkungan inkubasi eksperimen.', hypothesis: 'Stabilitas suhu mendukung reaksi biologis.',
    tools: 'Live Sensor Monitor', steps: 'Merekam pembacaan sensor real-time.',
    result: `Suhu: ${document.getElementById('sens-temp').textContent}, Kelembapan: ${document.getElementById('sens-hum').textContent}, Cahaya: ${document.getElementById('sens-light').textContent}`
  });
  localStorage.setItem('biolab_notebook', JSON.stringify(notebookEntries));
  updateStatsBadge();
  alert('Data sensor berhasil disimpan ke Digital Lab Notebook!');
}

// ================= 12. SCIENTIFIC REPORT BUILDER & PDF =================
function syncReportFromNotebook() {
  if (notebookEntries.length === 0) return alert('Belum ada data di Digital Lab Notebook.');
  const latest = notebookEntries[0];
  document.getElementById('rep-title').value = latest.title;
  document.getElementById('rep-bg').value = `Rumusan Masalah: ${latest.problem}\nHipotesis: ${latest.hypothesis}`;
  document.getElementById('rep-method').value = `Alat & Bahan: ${latest.tools}\nLangkah Kerja: ${latest.steps}`;
  document.getElementById('rep-discuss').value = latest.result;
  renderReportPreview();
}

function renderReportPreview() {
  const author = document.getElementById('rep-author').value || 'Nama Siswa / Kelompok Praktikum';
  const title = document.getElementById('rep-title').value || 'LAPORAN PRAKTIKUM BIOLOGI';
  const bg = document.getElementById('rep-bg').value || 'Latar belakang, rumusan masalah, dan dasar teori penelitian.';
  const method = document.getElementById('rep-method').value || 'Alat, bahan, variabel percobaan, dan langkah kerja.';
  const discuss = document.getElementById('rep-discuss').value || (notebookEntries[0] ? notebookEntries[0].result : 'Data hasil pengamatan dan pembahasan ilmiah.');
  const conc = document.getElementById('rep-conc').value || 'Kesimpulan berdasarkan hipotesis dan data hasil eksperimen.';
  const ref = document.getElementById('rep-ref').value;

  document.getElementById('report-preview').innerHTML = `
    <h2>${title}</h2>
    <p style="text-align:center; font-size:12px; color:#475569;">Disusun oleh: ${author} • Tanggal: ${new Date().toLocaleDateString('id-ID')}</p>
    <h4>I. Latar Belakang, Rumusan Masalah & Hipotesis</h4><p>${bg.replace(/\n/g, '<br>')}</p>
    <h4>II. Metode Penelitian</h4><p>${method.replace(/\n/g, '<br>')}</p>
    <h4>III. Hasil Pengamatan & Pembahasan</h4><p>${discuss.replace(/\n/g, '<br>')}</p>
    <h4>IV. Kesimpulan dan Saran</h4><p>${conc.replace(/\n/g, '<br>')}</p>
    <h4>V. Daftar Pustaka</h4><p>${ref}</p>
  `;
}
function exportReportPDF() { renderReportPreview(); window.print(); }

// ================= WEBCAM HAND TRACKING (TERHUBUNG KE SIMULATOR & 3D VIEWER) =================
let camVisible = true;
function toggleWebcamWidget() {
  camVisible = !camVisible;
  document.getElementById('cam-widget').style.display = camVisible ? 'block' : 'none';
  document.getElementById('btn-cam-toggle').textContent = `📷 Kamera Gestur: ${camVisible ? 'Aktif' : 'Tersembunyi'}`;
}

const videoEl = document.getElementById('webcam');
const camOverlay = document.getElementById('cam_overlay');
const camCtx = camOverlay.getContext('2d');
let handCursor = { x: -100, y: -100, active: false, isPinching: false };

if (typeof Hands !== 'undefined') {
  const hands = new Hands({ locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}` });
  hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.7, minTrackingConfidence: 0.7 });
  hands.onResults(res => {
    document.getElementById('cam-status').style.display = 'none';
    camCtx.clearRect(0, 0, camOverlay.width, camOverlay.height);
    if (res.multiHandLandmarks && res.multiHandLandmarks.length > 0) {
      const lm = res.multiHandLandmarks[0];
      drawConnectors(camCtx, lm, HAND_CONNECTIONS, { color: '#34d399', lineWidth: 2 });
      const thumb = lm[4], idx = lm[8], wrist = lm[0], midMcp = lm[9];
      const normX = 1 - (thumb.x + idx.x) / 2;
      const normY = (thumb.y + idx.y) / 2;
      const isPinching = Math.hypot(thumb.x - idx.x, thumb.y - idx.y) < 0.06;
      const tiltAngle = Math.abs(Math.atan2(midMcp.x - wrist.x, wrist.y - midMcp.y));
      let openFingers = 0;
      if (lm[8].y < lm[6].y) openFingers++;
      if (lm[12].y < lm[10].y) openFingers++;
      if (lm[16].y < lm[14].y) openFingers++;
      if (lm[20].y < lm[18].y) openFingers++;

      handCursor = { x: normX * labCanvas.width, y: normY * labCanvas.height, normX, normY, tiltAngle, isPinching, openFingers, active: true };

      if (currentView === 'viewer3d') {
        v3dState.rotY = (normX - 0.5) * Math.PI * 2.2;
        v3dState.rotX = (normY - 0.5) * Math.PI * 1.4;
        if (isPinching) { v3dState.zoom = Math.min(1.5, v3dState.zoom + 0.03); v3dState.explode = Math.min(1, v3dState.explode + 0.04); }
        else if (openFingers >= 1 && openFingers <= 3) set3DProp('selectedPart', openFingers - 1);
      } else if (currentView === 'simulator') {
        const mod = ALL_SIM_MODULES[currentSimKey];
        if (mod && mod.onHand) mod.onHand(mod.state, handCursor, labCanvas.width, labCanvas.height);
        if (isPinching && mod && mod.onPointer) mod.onPointer(mod.state, handCursor.x, handCursor.y, labCanvas.width, labCanvas.height);
      }
    } else {
      handCursor.active = false;
    }
  });
  new Camera(videoEl, { onFrame: async () => await hands.send({ image: videoEl }), width: 320, height: 240 })
    .start().catch(() => { document.getElementById('cam-status').textContent = 'Kamera Off'; });
}

// ================= MAIN ANIMATION LOOP =================
let lastT = performance.now();
function loop(now) {
  const rawDt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  const t = now / 1000;

  if (currentView === 'viewer3d') render3DViewer(rawDt);
  if (currentView === 'dnaexplorer') drawDnaCanvas(t);

  if (currentView === 'simulator') {
    const dt = rawDt * simTimeScale;
    simTime += dt;
    chartSampleTimer += dt;
    document.getElementById('sim-time-display').textContent = `⏱️ ${simTime.toFixed(1)}s`;

    const ctx = labCanvas.getContext('2d');
    const w = labCanvas.width, h = labCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Meja laboratorium halus
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    const mod = ALL_SIM_MODULES[currentSimKey];
    if (mod) {
      mod.update(mod.state, dt, simTime, simHelpers);
      mod.draw(ctx, w, h, mod.state, simHelpers);
    }
    drawSimChart();

    if (handCursor.active) {
      ctx.beginPath();
      ctx.arc(handCursor.x, handCursor.y, handCursor.isPinching ? 9 : 16, 0, Math.PI * 2);
      ctx.strokeStyle = handCursor.isPinching ? '#34d399' : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  requestAnimationFrame(loop);
}

onSimCategoryFilter(true);
updateStatsBadge();
requestAnimationFrame(loop);

// ================= 1. PENINGKATAN VIRTUAL MICROSCOPE (STAINING & X-Y STAGE) =================
let microStageX = 0;
let microStageY = 0;

function panMicroStage(dx, dy, reset = false) {
  if (reset) {
    microStageX = 0;
    microStageY = 0;
  } else {
    microStageX = Math.max(-120, Math.min(120, microStageX + dx));
    microStageY = Math.max(-120, Math.min(120, microStageY + dy));
  }
  if (typeof updateMicroscope === 'function') updateMicroscope();
}

// Bungkus fungsi updateMicroscope lama agar mendukung efek pewarnaan, geser X-Y, & skala mikrometer
if (typeof updateMicroscope === 'function') {
  const _origUpdateMicroscope = updateMicroscope;
  updateMicroscope = function() {
    _origUpdateMicroscope();
    const canvas = document.getElementById('microCanvas');
    const stainEl = document.getElementById('micro-stain');
    const magEl = document.getElementById('micro-mag');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const stain = stainEl ? stainEl.value : 'none';
    const mag = magEl ? +magEl.value : 400;

    // Lapisan filter pewarnaan preparat di dalam lingkaran lensa
    const tintMap = {
      none: null,
      iodine: 'rgba(180, 83, 9, 0.24)',
      methylene: 'rgba(37, 99, 235, 0.26)',
      safranin: 'rgba(225, 29, 72, 0.24)'
    };

    ctx.save();
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 185, 0, Math.PI * 2);
    ctx.clip();

    if (tintMap[stain]) {
      ctx.fillStyle = tintMap[stain];
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Skala Mikrometer Okuler & Koordinat Stage
    const umScale = Math.round(10000 / mag);
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 40, canvas.height / 2 + 145);
    ctx.lineTo(canvas.width / 2 + 40, canvas.height / 2 + 145);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Skala: ${umScale} µm • Stage (${microStageX}, ${microStageY})`, canvas.width / 2, canvas.height / 2 + 138);
    ctx.restore();
  };
}

// ================= 2. PENINGKATAN CELL & DNA EXPLORER =================
let cellPathwayActive = false;
let cellPathwayTimer = null;

function toggleCellPathwayAnim() {
  cellPathwayActive = !cellPathwayActive;
  const infoBox = document.getElementById('cell-exp-info');
  if (cellPathwayActive) {
    let step = 0;
    const steps = [
      "1️⃣ <b>Nukleus (Transkripsi):</b> DNA menyalin kode genetik menjadi mRNA lalu keluar melalui pori nukleus.",
      "2️⃣ <b>Ribosom & RE Kasar (Translasi):</b> mRNA diterjemahkan menjadi rantai polipeptida di dalam lumen Retikulum Endoplasma Kasar.",
      "3️⃣ <b>Vesikel Transpor → Badan Golgi:</b> Protein dikemas dalam vesikel menuju Badan Golgi untuk dimodifikasi dan disortir.",
      "4️⃣ <b>Vesikel Sekretori → Membran Plasma:</b> Protein matang dilepaskan keluar sel melalui proses eksositosis."
    ];
    if (infoBox) infoBox.innerHTML = steps[0];
    cellPathwayTimer = setInterval(() => {
      step = (step + 1) % steps.length;
      if (infoBox) infoBox.innerHTML = steps[step];
    }, 2800);
  } else {
    clearInterval(cellPathwayTimer);
    if (infoBox) infoBox.innerHTML = "Simulasi jalur sintesis protein dihentikan. Klik organel mana pun untuk eksplorasi struktur.";
  }
}

function applyCustomDna() {
  const input = document.getElementById('custom-dna-input');
  if (!input) return;
  const clean = input.value.toUpperCase().replace(/[^ATGC]/g, '');
  if (clean.length < 9) {
    alert("Masukkan minimal 9 huruf basa nitrogen valid (hanya huruf A, T, G, atau C).");
    return;
  }
  const trimmed = clean.slice(0, Math.floor(clean.length / 3) * 3);
  const triplets = trimmed.match(/.{1,3}/g).join('-');
  const gcCount = (trimmed.match(/[GC]/g) || []).length;
  const gcPercent = Math.round((gcCount / trimmed.length) * 100);

  if (typeof setDnaSeq === 'function') setDnaSeq(triplets);
  const dnaInfo = document.getElementById('dna-info');
  if (dnaInfo) {
    dnaInfo.innerHTML += `<br><span style="color:#38bdf8;"><b>Analisis Urutan Kustom:</b> Panjang ${trimmed.length} bp (${trimmed.length / 3} kodon) • Kadar GC: <b>${gcPercent}%</b> (Semakin tinggi GC%, semakin kuat ikatan hidrogen heliks ganda).</span>`;
  }
}

// ================= 3. PENINGKATAN BIO CASE INVESTIGATION (SOAL BERTINGKAT & SKOR) =================
let caseAnswersState = {};

if (typeof loadBioCase === 'function') {
  loadBioCase = function(idx) {
    const c = BIO_CASES[+idx];
    const container = document.getElementById('case-container');
    if (!c || !container) return;
    caseAnswersState = {};

    const questionsList = c.questions || [
      {
        q: "1. Berdasarkan data investigasi di atas, apa analisis penyebab utama kasus ini?",
        opts: [
          c.solution || "Perubahan faktor lingkungan memicu gangguan keseimbangan biologis",
          "Mutasi spontan pada seluruh populasi dalam waktu 1 jam",
          "Kekurangan cahaya matahari total selama proses pengamatan"
        ],
        ans: 0,
        exp: c.solution || "Analisis berdasarkan bukti pengamatan laboratorium."
      }
    ];

    let qHtml = questionsList.map((item, qIdx) => `
      <div class="guide-block" style="margin-top:8px;">
        <h4>${item.q}</h4>
        <div style="display:flex; flex-direction:column; gap:5px; margin-top:6px;">
          ${item.opts.map((opt, oIdx) => `
            <button class="ui-btn" style="text-align:left;" id="case-q-${qIdx}-o-${oIdx}" onclick="answerBioCaseQuestion(${idx}, ${qIdx}, ${oIdx})">
              ${String.fromCharCode(65 + oIdx)}. ${opt}
            </button>
          `).join('')}
        </div>
        <div id="case-exp-${qIdx}" style="font-size:11px; margin-top:5px; display:none;"></div>
      </div>
    `).join('');

    container.innerHTML = `
      <div class="pillar-card" style="width:100%;">
        <div class="pillar-badge">STUDI KASUS ILMIAH #${+idx + 1}</div>
        <h3>${c.title}</h3>
        <p style="margin-top:6px;"><b>Skenario Lapangan:</b> ${c.scenario}</p>
        <div class="info-card" style="margin-top:8px; border-left-color:#fbbf24;">
          <b>🔬 Temuan Data Laboratorium:</b><br>${c.data}
        </div>
        <div style="margin-top:10px;">
          <b style="color:#38bdf8; font-size:12px;">🧪 Pertanyaan Investigasi Bertingkat:</b>
          ${qHtml}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; flex-wrap:wrap; gap:8px;">
          <span id="case-score-label" style="font-size:12px; font-weight:700; color:#34d399;">Skor Investigasi: 0 / ${questionsList.length}</span>
          <button class="ui-btn green-active" onclick="saveBioCaseToNotebook(${idx})">📌 Simpan Hasil Investigasi ke Lab Notebook</button>
        </div>
      </div>
    `;
  };
}

function answerBioCaseQuestion(caseIdx, qIdx, optIdx) {
  const c = BIO_CASES[caseIdx];
  const questionsList = c.questions || [];
  const qObj = questionsList[qIdx];
  if (!qObj || caseAnswersState[qIdx] !== undefined) return;

  caseAnswersState[qIdx] = optIdx;
  const isCorrect = optIdx === qObj.ans;

  qObj.opts.forEach((_, i) => {
    const btn = document.getElementById(`case-q-${qIdx}-o-${i}`);
    if (!btn) return;
    if (i === qObj.ans) btn.classList.add('green-active');
    else if (i === optIdx && !isCorrect) btn.classList.add('danger-active');
  });

  const expBox = document.getElementById(`case-exp-${qIdx}`);
  if (expBox) {
    expBox.style.display = 'block';
    expBox.style.color = isCorrect ? '#34d399' : '#fda4af';
    expBox.innerHTML = `${isCorrect ? '✅ <b>Tepat!</b>' : '❌ <b>Kurang tepat.</b>'} ${qObj.exp}`;
  }

  let correctCount = 0;
  Object.keys(caseAnswersState).forEach(k => {
    if (caseAnswersState[k] === questionsList[k].ans) correctCount++;
  });
  const scoreLbl = document.getElementById('case-score-label');
  if (scoreLbl) scoreLbl.textContent = `Skor Investigasi: ${correctCount} / ${questionsList.length}`;
}

function saveBioCaseToNotebook(caseIdx) {
  const c = BIO_CASES[caseIdx];
  if (!c || typeof labNotes === 'undefined') return;
  labNotes.unshift({
    id: Date.now(),
    title: `Investigasi Kasus: ${c.title}`,
    problem: c.scenario,
    hypothesis: "Analisis keterkaitan data laboratorium dengan mekanisme biologis.",
    tools: "Data Observasi Lapangan & Uji Laboratorium",
    steps: "1. Telaah skenario kasus; 2. Analisis data uji lab; 3. Uji hipotesis melalui pertanyaan bertingkat.",
    result: `Temuan: ${c.data} | Skor Investigasi: ${document.getElementById('case-score-label')?.textContent || 'Selesai'}`,
    date: new Date().toLocaleDateString('id-ID')
  });
  localStorage.setItem('biolab_notes', JSON.stringify(labNotes));
  if (typeof renderNotebook === 'function') renderNotebook();
  alert("Hasil investigasi kasus berhasil disimpan ke Digital Lab Notebook!");
}

// ================= 4. MICROBIAL GROWTH LAB (PERTUMBUHAN VIRUS, BAKTERI & FUNGI) =================
let growthRunning = false;
let growthTime = 0; // jam
let growthHistory = [];
let growthAnimId = null;

function updateGrowthLabels() {
  const t = document.getElementById('growth-temp')?.value || 37;
  const n = document.getElementById('growth-nutr')?.value || 80;
  const d = document.getElementById('growth-drug')?.value || 0;
  if (document.getElementById('growth-temp-val')) document.getElementById('growth-temp-val').textContent = `${t} °C`;
  if (document.getElementById('growth-nutr-val')) document.getElementById('growth-nutr-val').textContent = `${n} %`;
  if (document.getElementById('growth-drug-val')) document.getElementById('growth-drug-val').textContent = `${d} %`;
  drawGrowthSimulation();
}

function resetGrowthSim() {
  growthRunning = false;
  growthTime = 0;
  growthHistory = [0.12];
  const btn = document.getElementById('btn-growth-play');
  if (btn) btn.textContent = '▶️ Jalankan Kultur';
  if (growthAnimId) cancelAnimationFrame(growthAnimId);
  updateGrowthLabels();
}

function toggleGrowthSim() {
  growthRunning = !growthRunning;
  const btn = document.getElementById('btn-growth-play');
  if (btn) btn.textContent = growthRunning ? '⏸️ Jeda Kultur' : '▶️ Lanjutkan Kultur';
  if (growthRunning) loopGrowthSim();
}

function loopGrowthSim() {
  if (!growthRunning) return;
  growthTime += 0.08;
  if (growthTime > 24) growthTime = 24;

  const type = document.getElementById('growth-type')?.value || 'bacteria';
  const temp = +(document.getElementById('growth-temp')?.value || 37);
  const nutr = +(document.getElementById('growth-nutr')?.value || 80) / 100;
  const drug = +(document.getElementById('growth-drug')?.value || 0) / 100;

  const optTemp = type === 'fungi' ? 28 : 37;
  const tempFactor = Math.max(0.1, 1 - Math.abs(temp - optTemp) / 32);
  const maxCap = Math.max(0.15, nutr * tempFactor * (1 - drug * 0.85));

  let pop = 0.12;
  let phase = 'Fase Lag';
  let rateText = 'Adaptasi Enzim';

  if (growthTime < 3) {
    pop = 0.12 + (growthTime / 3) * 0.06 * tempFactor;
    phase = 'Fase Lag';
    rateText = type === 'virus' ? 'Adsorpsi & Penetrasi' : 'Adaptasi Sel';
  } else if (growthTime < 12) {
    const progress = (growthTime - 3) / 9;
    pop = 0.18 + (maxCap - 0.18) * Math.pow(progress, 1.35);
    phase = 'Fase Log (Eksponensial)';
    rateText = drug > 0.5 ? 'Terhambat Obat' : 'Pembelahan Maksimum';
  } else if (growthTime < 18) {
    pop = maxCap * (1 - drug * 0.15);
    phase = 'Fase Stasioner';
    rateText = 'Tumbuh = Mati';
  } else {
    const decay = (growthTime - 18) / 6;
    pop = Math.max(0.08, maxCap * (1 - decay * (0.45 + drug * 0.45)));
    phase = 'Fase Kematian';
    rateText = 'Nutrisi Habis / Lisis';
  }

  growthHistory.push(pop);
  if (growthHistory.length > 260) growthHistory.shift();

  const expPow = (2 + pop * 6).toFixed(1);
  if (document.getElementById('gr-time')) document.getElementById('gr-time').textContent = `${growthTime.toFixed(1)} Jam`;
  if (document.getElementById('gr-pop')) document.getElementById('gr-pop').textContent = `10^${expPow}`;
  if (document.getElementById('gr-phase')) document.getElementById('gr-phase').textContent = phase;
  if (document.getElementById('gr-rate')) document.getElementById('gr-rate').textContent = rateText;

  drawGrowthSimulation();

  if (growthTime < 24 && growthRunning) {
    growthAnimId = requestAnimationFrame(loopGrowthSim);
  } else {
    growthRunning = false;
    if (btn) btn.textContent = '▶️ Jalankan Kultur';
  }
}

function drawGrowthSimulation() {
  const canvas = document.getElementById('growthCanvas');
  const curveCanvas = document.getElementById('growthCurveCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const type = document.getElementById('growth-type')?.value || 'bacteria';
  const pop = growthHistory[growthHistory.length - 1] || 0.12;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Gambar Cawan Petri / Wadah Kultur
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, cy, 132, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.stroke();

  const count = Math.floor(8 + pop * 95);
  for (let i = 0; i < count; i++) {
    const angle = i * 2.39996; // Golden angle distribusi koloni
    const radius = Math.sqrt(i / count) * 112;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;

    if (type === 'bacteria') {
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 2.5, angle, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'virus') {
      // Sel inang & partikel virion
      ctx.strokeStyle = i % 3 === 0 ? '#f43f5e' : '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    } else {
      // Miselium / hifa fungi bercabang
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x + 6, y + 3);
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x + 2, y + 5);
      ctx.stroke();
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(x + 6, y + 3, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const infoMap = {
    bacteria: "<b>Bakteri (Escherichia coli):</b> Bereproduksi melalui pembelahan biner setiap ±20 menit pada suhu optimum 37°C.",
    virus: "<b>Virus (Bakteriofag T4):</b> Hanya bertambah banyak di dalam sel inang hidup melalui tahapan adsorpsi, injeksi, sintesis, perakitan, dan lisis.",
    fungi: "<b>Fungi (Rhizopus / Khamir):</b> Tumbuh optimum pada suhu lembap ±28°C dengan memanjangkan benang hifa membentuk miselium serta spora."
  };
  const infoEl = document.getElementById('growth-info');
  if (infoEl) infoEl.innerHTML = infoMap[type];

  // Gambar Grafik Kurva 4 Fase
  if (curveCanvas) {
    const cctx = curveCanvas.getContext('2d');
    cctx.clearRect(0, 0, curveCanvas.width, curveCanvas.height);
    cctx.strokeStyle = '#1e293b';
    cctx.lineWidth = 1;
    for (let gx = 0; gx < curveCanvas.width; gx += 85) {
      cctx.beginPath();
      cctx.moveTo(gx, 0);
      cctx.lineTo(gx, curveCanvas.height);
      cctx.stroke();
    }

    if (growthHistory.length > 1) {
      cctx.strokeStyle = '#34d399';
      cctx.lineWidth = 2.5;
      cctx.beginPath();
      growthHistory.forEach((val, idx) => {
        const px = (idx / 260) * curveCanvas.width;
        const py = curveCanvas.height - 10 - val * (curveCanvas.height - 22);
        if (idx === 0) cctx.moveTo(px, py);
        else cctx.lineTo(px, py);
      });
      cctx.stroke();
    }
  }
}

function saveGrowthToNotebook() {
  if (typeof labNotes === 'undefined') return;
  const typeText = document.getElementById('growth-type')?.selectedOptions[0]?.text || 'Kultur Mikroba';
  const temp = document.getElementById('growth-temp')?.value || 37;
  const nutr = document.getElementById('growth-nutr')?.value || 80;
  const drug = document.getElementById('growth-drug')?.value || 0;
  const phase = document.getElementById('gr-phase')?.textContent || 'Fase Lag';
  const pop = document.getElementById('gr-pop')?.textContent || '10^2';

  labNotes.unshift({
    id: Date.now(),
    title: `Pengamatan Pertumbuhan: ${typeText}`,
    problem: `Bagaimana pengaruh suhu (${temp}°C), nutrisi (${nutr}%), dan antimikroba (${drug}%) terhadap kurva pertumbuhan mikroorganisme?`,
    hypothesis: "Pertumbuhan mencapai fase log maksimum pada suhu dan nutrisi optimum tanpa hambatan antimikroba.",
    tools: "Cawan Petri Kultur, Inkubator Digital, Spektrofotometer / Penghitung Koloni",
    steps: "1. Menyiapkan kultur pada medium; 2. Mengatur suhu, nutrisi, dan dosis antimikroba; 3. Mengamati fase Lag, Log, Stasioner, dan Kematian.",
    result: `Waktu: ${growthTime.toFixed(1)} jam | Populasi: ${pop} | Fase Terakhir: ${phase}`,
    date: new Date().toLocaleDateString('id-ID')
  });
  localStorage.setItem('biolab_notes', JSON.stringify(labNotes));
  if (typeof renderNotebook === 'function') renderNotebook();
  alert("Data kurva pertumbuhan berhasil disimpan ke Digital Lab Notebook!");
}

// Inisialisasi awal kanvas Growth Lab saat aplikasi dibuka
setTimeout(() => {
  if (document.getElementById('growthCanvas')) resetGrowthSim();
}, 300);
