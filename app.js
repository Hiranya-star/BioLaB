//app.js up


// ================= INISIALISASI GLOBAL =================
const LAB_MODULES = Object.assign({}, MODULES_BIOTECH_MICRO, MODULES_CELL_PHYSIO_GEN);
let currentView = 'home';
let currentSimKey = 'fermentation';
let simTimeScale = 1;
let simElapsed = 0;
let simChartHistory = [];
let challengeActive = null;
let challengePoints = 0;
let soundOn = true;

let labNotes = JSON.parse(localStorage.getItem('biolab_notes') || '[]');
let compRows = [];

// ================= NAVIGASI, SIDEBAR, TEMA & PANDUAN =================
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('collapsed');
}

function toggleNavGroup(id) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('open');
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

function toggleSound() {
  soundOn = !soundOn;
  document.getElementById('btn-sound').textContent = soundOn ? '🔊 Efek Suara: ON' : '🔇 Efek Suara: OFF';
}

function navigateTo(viewId) {
  currentView = viewId;
  document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
  const target = document.getElementById('view-' + viewId);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-item, .nav-home-btn').forEach(b => b.classList.remove('active'));
  if (viewId === 'home') document.getElementById('nav-home')?.classList.add('active');
  else document.querySelector(`.nav-item[data-view="${viewId}"]`)?.classList.add('active');

  const labels = {
    home: '🏠 Beranda / Overview',
    microscope: '🔬 A. Virtual Laboratory / Virtual Microscope',
    library: '📚 A. Virtual Laboratory / Specimen Library',
    viewer3d: '🧊 A. Virtual Laboratory / 3D Biology Viewer',
    simulator: '⚗️ A. Virtual Laboratory / Experiment Simulator (14 Lab)',
    growth: '📈 A. Virtual Laboratory / Microbial Growth Lab',
    cellexplorer: '🦠 B. Interactive Explorer / Cell Explorer',
    dnaexplorer: '🧬 B. Interactive Explorer / DNA Explorer',
    biocase: '🕵️ B. Interactive Explorer / Bio Case Investigation',
    notebook: '📓 C. Research & Data Lab / Digital Lab Notebook',
    comparison: '📊 C. Research & Data Lab / Experiment Comparison',
    annotation: '🖊️ C. Research & Data Lab / Microscope Annotation',
    livemonitor: '📡 C. Research & Data Lab / Live Sensor Monitor',
    report: '📄 D. Scientific Report / Report Builder & PDF'
  };
  document.getElementById('breadcrumb').textContent = labels[viewId] || viewId;

  if (viewId === 'microscope') updateMicroscope();
  if (viewId === 'library') renderLibrary('all');
  if (viewId === 'viewer3d') select3DModel(document.getElementById('v3d-model').value);
  if (viewId === 'growth') updateGrowthLabels();
  if (viewId === 'cellexplorer') drawCellExplorer();
  if (viewId === 'dnaexplorer') drawDnaExplorer();
  if (viewId === 'biocase') loadBioCase(document.getElementById('case-select').value || 0);
  if (viewId === 'notebook') renderNotebook();
  if (viewId === 'comparison') renderComparison();
  if (viewId === 'annotation') drawAnnotationCanvas();
  if (viewId === 'report') renderReportPreview();
}

function handleGlobalSearch(q) {
  q = q.toLowerCase().trim();
  if (!q) return;
  const foundKey = Object.keys(LAB_MODULES).find(k => LAB_MODULES[k].name.toLowerCase().includes(q));
  if (foundKey) {
    openSimTopic(foundKey);
    return;
  }
  if (q.includes('mikroskop') || q.includes('bawang')) navigateTo('microscope');
  else if (q.includes('dna') || q.includes('kodon')) navigateTo('dnaexplorer');
  else if (q.includes('kasus') || q.includes('case')) navigateTo('biocase');
  else if (q.includes('tumbuh') || q.includes('growth')) navigateTo('growth');
}

// ================= 1. VIRTUAL MICROSCOPE (STAINING & X-Y STAGE) =================
let microLabelsOn = true;
let microStageX = 0;
let microStageY = 0;

function toggleMicroLabels() {
  microLabelsOn = !microLabelsOn;
  document.getElementById('btn-micro-labels').textContent = microLabelsOn ? '🏷️ Identifikasi: ON' : '🏷️ Identifikasi: OFF';
  updateMicroscope();
}

function panMicroStage(dx, dy, reset = false) {
  if (reset) {
    microStageX = 0;
    microStageY = 0;
  } else {
    microStageX = Math.max(-120, Math.min(120, microStageX + dx));
    microStageY = Math.max(-120, Math.min(120, microStageY + dy));
  }
  updateMicroscope();
}

function updateMicroscope() {
  const canvas = document.getElementById('microCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const slide = document.getElementById('micro-slide').value;
  const mag = +document.getElementById('micro-mag').value;
  const focus = +document.getElementById('micro-focus').value;
  const light = +document.getElementById('micro-light').value;
  const stain = document.getElementById('micro-stain')?.value || 'none';

  document.getElementById('micro-mag-val').textContent = mag + 'x';
  document.getElementById('micro-focus-val').textContent = focus + '%';
  document.getElementById('micro-light-val').textContent = light + '%';

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const cx = canvas.width / 2, cy = canvas.height / 2;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 185, 0, Math.PI * 2);
  ctx.clip();

  const b = Math.round(light * 2.2);
  ctx.fillStyle = `rgb(${b}, ${Math.min(255, b + 12)}, ${Math.min(255, b + 20)})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const blurPx = Math.abs(95 - focus) * 0.12;
  ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
  const scale = mag / 400;

  ctx.save();
  ctx.translate(cx + microStageX, cy + microStageY);
  ctx.scale(scale, scale);

  if (slide === 'onion') {
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2.5;
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const x = c * 110 + (r % 2) * 35 - 55;
        const y = r * 55 - 27;
        ctx.fillStyle = 'rgba(254, 202, 202, 0.45)';
        ctx.fillRect(x, y, 108, 53);
        ctx.strokeRect(x, y, 108, 53);
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.arc(x + 25, y + 26, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (slide === 'cheek') {
    for (let i = -2; i <= 2; i++) {
      const x = i * 75, y = (i % 2) * 45 - 20;
      ctx.fillStyle = 'rgba(96, 165, 250, 0.45)';
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, 48, 34, i * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.arc(x + 5, y, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (slide === 'rhoeo') {
    ctx.fillStyle = 'rgba(126, 34, 206, 0.35)';
    ctx.fillRect(-250, -250, 500, 500);
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.ellipse(-12, 0, 12, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(12, 0, 12, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#052e16';
    ctx.fillRect(-3, -15, 6, 30);
  } else if (slide === 'bacteria') {
    ctx.fillStyle = '#7e22ce';
    for (let i = 0; i < 18; i++) {
      const bx = Math.cos(i * 1.7) * 110;
      const by = Math.sin(i * 2.3) * 110;
      ctx.fillRect(bx, by, 18, 6);
    }
  } else {
    ctx.fillStyle = 'rgba(14, 116, 144, 0.55)';
    ctx.strokeStyle = '#083344';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 85, 36, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(-10, -4, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.filter = 'none';

  const tintMap = {
    none: null,
    iodine: 'rgba(180, 83, 9, 0.24)',
    methylene: 'rgba(37, 99, 235, 0.26)',
    safranin: 'rgba(225, 29, 72, 0.24)'
  };
  if (tintMap[stain]) {
    ctx.fillStyle = tintMap[stain];
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const umScale = Math.round(10000 / mag);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 40, cy + 145);
  ctx.lineTo(cx + 40, cy + 145);
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Skala: ${umScale} µm • Stage (${microStageX}, ${microStageY})`, cx, cy + 138);

  if (microLabelsOn) {
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('← Struktur Inti & Dinding/Membran Teramati', cx + 35, cy - 10);
  }
  ctx.restore();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 188, 0, Math.PI * 2);
  ctx.stroke();

  const notes = {
    onion: 'Epidermis Allium cepa: Terlihat dinding sel selulosa tegas, bentuk segi enam memanjang, sitoplasma tipis, dan nukleus di tepi.',
    cheek: 'Epitel Pipi Manusia: Sel berbentuk tidak beraturan, tidak memiliki dinding sel maupun plastida, inti sel tampak jelas di tengah.',
    rhoeo: 'Daun Rhoeo discolor: Pigmen antosianin ungu pada vakuola kontras dengan sepasang sel penjaga stomata berwarna hijau berkloroplas.',
    bacteria: 'Kultur Bakteri: Teramati bentuk basil (batang) berukuran sangat kecil; memerlukan perbesaran 1000x untuk detail dinding.',
    paramecium: 'Paramecium caudatum: Silia di sekeliling membran sel bergetar untuk bergerak; terlihat makronukleus dan vakuola makanan.'
  };
  document.getElementById('micro-caption').textContent = `Preparat: ${document.getElementById('micro-slide').selectedOptions[0].text} • Perbesaran ${mag}x`;
  document.getElementById('micro-obs-note').innerHTML = `<b>Catatan Pengamatan:</b><br>${notes[slide]}`;
}

function saveMicroToNotebook() {
  const slideName = document.getElementById('micro-slide').selectedOptions[0].text;
  const mag = document.getElementById('micro-mag').value;
  const stain = document.getElementById('micro-stain').selectedOptions[0].text;
  const note = document.getElementById('micro-obs-note').innerText.replace('Catatan Pengamatan:', '').trim();
  labNotes.unshift({
    id: Date.now(),
    title: `Pengamatan Mikroskop: ${slideName} (${mag}x)`,
    problem: `Bagaimana struktur mikroskopis ${slideName} pada perbesaran ${mag}x dengan pewarnaan ${stain}?`,
    hypothesis: "Struktur sel dan organel utama dapat teramati jelas pada fokus optimum.",
    tools: `Mikroskop Digital, Preparat ${slideName}, Pewarna ${stain}`,
    steps: `1. Mengatur perbesaran ${mag}x; 2. Menyetel fokus dan diafragma; 3. Menggeser stage (${microStageX},${microStageY}).`,
    result: note,
    date: new Date().toLocaleDateString('id-ID')
  });
  saveNotesStorage();
  alert('Hasil pengamatan mikroskop disimpan ke Digital Lab Notebook!');
}

// ================= 2. SPECIMEN LIBRARY =================
function renderLibrary(cat) {
  const grid = document.getElementById('library-grid');
  if (!grid) return;
  const list = cat === 'all' ? SPECIMEN_DATA : SPECIMEN_DATA.filter(s => s.category === cat);
  grid.innerHTML = list.map(s => `
    <div class="spec-card">
      <div>
        <div class="pillar-badge" style="margin-bottom:4px;">${s.category} • ${s.size}</div>
        <h4>${s.name}</h4>
        <small>${s.latin}</small>
        <p style="margin-top:5px;">${s.desc}</p>
      </div>
      <button class="ui-btn green-active" onclick="openSpecimenAction('${s.actionType}', '${s.actionTarget}')">🔬 Amati Objek</button>
    </div>
  `).join('');
}

function filterLibrary(cat, btn) {
  document.querySelectorAll('#view-library .btn-row .ui-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderLibrary(cat);
}

function openSpecimenAction(type, target) {
  if (type === 'microscope') {
    navigateTo('microscope');
    document.getElementById('micro-slide').value = target;
    updateMicroscope();
  } else if (type === 'viewer3d') {
    navigateTo('viewer3d');
    document.getElementById('v3d-model').value = target;
    select3DModel(target);
  } else if (type === 'growth') {
    navigateTo('growth');
    document.getElementById('growth-type').value = target;
    resetGrowthSim();
  } else {
    openSimTopic(target);
  }
}

// ================= 3. 3D BIOLOGY VIEWER (MODEL REALISTIS) =================
const v3dState = {
  model: 'virus_t4',
  rotX: 0.3,
  rotY: 0.4,
  zoom: 1,
  explode: 0,
  selectedPart: -1,
  autoSpin: true,
  showLabels: true,
  dragging: false,
  lastX: 0,
  lastY: 0
};

function select3DModel(m) {
  v3dState.model = m;
  v3dState.selectedPart = -1;
  const info = MODELS_3D_INFO[m];
  if (info) {
    info.parts.forEach((p, idx) => {
      const btn = document.getElementById('v3d-part-' + idx);
      if (btn) btn.textContent = ['☝️ ', '✌️ ', '🤟 '][idx] + p.split(' ')[0];
    });
    document.getElementById('v3d-info').innerHTML = `<b>${info.title}</b><br>${info.desc}<br><br><b>Bagian Utama:</b><br>• ${info.parts.join('<br>• ')}`;
  }
}

function set3DProp(prop, val) {
  v3dState[prop] = val;
  if (prop === 'zoom') document.getElementById('v3d-zoom-val').textContent = Math.round(val * 100) + '%';
  if (prop === 'explode') document.getElementById('v3d-exp-val').textContent = Math.round(val * 100) + '%';
}

const v3dCanvas = document.getElementById('viewer3dCanvas');
if (v3dCanvas) {
  v3dCanvas.addEventListener('mousedown', e => { v3dState.dragging = true; v3dState.lastX = e.clientX; v3dState.lastY = e.clientY; });
  window.addEventListener('mouseup', () => v3dState.dragging = false);
  window.addEventListener('mousemove', e => {
    if (!v3dState.dragging) return;
    v3dState.rotY += (e.clientX - v3dState.lastX) * 0.01;
    v3dState.rotX += (e.clientY - v3dState.lastY) * 0.01;
    v3dState.lastX = e.clientX;
    v3dState.lastY = e.clientY;
  });
}

function draw3DViewer(dt) {
  if (!v3dCanvas) return;
  const ctx = v3dCanvas.getContext('2d');
  const w = v3dCanvas.width, h = v3dCanvas.height;
  ctx.clearRect(0, 0, w, h);

  if (v3dState.autoSpin && !v3dState.dragging) v3dState.rotY += dt * 0.7;

  const cx = w / 2, cy = h / 2;
  const exp = v3dState.explode * 45;
  const ry = v3dState.rotY;
  const rx = v3dState.rotX;
  const tilt = Math.sin(rx) * 14;
  const info = MODELS_3D_INFO[v3dState.model];
  const m = (v3dState.model || '').toLowerCase();

  const drawLabel = (idx, x, y) => {
    if (!v3dState.showLabels || !info || !info.parts[idx]) return;
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`• ${info.parts[idx]}`, x, y);
  };

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(v3dState.zoom, v3dState.zoom);

  // Grid alas 3D
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 120, 175, 36, 0, 0, Math.PI * 2);
  ctx.stroke();

  // ================= 1. BAKTERIOFAG T4 =================
  if (m.includes('t4')) {
    const headY = -75 - exp * 0.8 + tilt * 0.3;
    const selHead = v3dState.selectedPart === 0;
    ctx.save();
    ctx.translate(0, headY);
    const pts = [];
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 - Math.PI / 6;
      pts.push({ x: Math.cos(a) * 40, y: Math.sin(a) * 46 });
    }
    const lightShift = Math.sin(ry) * 14;
    ctx.fillStyle = selHead ? 'rgba(244,63,94,0.85)' : 'rgba(14,165,233,0.78)';
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = selHead ? 2.5 : 1.5;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -46); ctx.lineTo(lightShift, 0); ctx.lineTo(0, 46);
    pts.forEach(p => { ctx.moveTo(p.x, p.y); ctx.lineTo(lightShift, 0); });
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let d = -22; d <= 22; d += 4) {
      const dx = Math.sin(d * 0.25 + ry * 2) * 14;
      if (d === -22) ctx.moveTo(dx, d); else ctx.lineTo(dx, d);
    }
    ctx.stroke();
    ctx.restore();
    drawLabel(0, 58, headY);

    const sheathY = 10 + tilt * 0.1;
    const selSheath = v3dState.selectedPart === 1;
    ctx.save();
    ctx.translate(0, sheathY);
    ctx.fillStyle = selSheath ? '#f43f5e' : '#0ea5e9';
    ctx.fillRect(-18, -36, 36, 8);
    ctx.strokeStyle = '#ffffff';
    ctx.strokeRect(-18, -36, 36, 8);
    for (let r = 0; r < 9; r++) {
      ctx.fillStyle = selSheath ? '#f43f5e' : (r % 2 === 0 ? '#10b981' : '#34d399');
      ctx.beginPath();
      ctx.roundRect(-14, -26 + r * 9, 28, 7, 3);
      ctx.fill();
      ctx.strokeStyle = '#064e3b';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    ctx.restore();
    drawLabel(1, 58, sheathY + 12);

    const baseY = 70 + exp * 0.9;
    const selTail = v3dState.selectedPart === 2;
    ctx.save();
    ctx.translate(0, baseY);
    ctx.fillStyle = selTail ? '#f43f5e' : '#fbbf24';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = selTail ? '#f43f5e' : '#fde047';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let f = 0; f < 6; f++) {
      const ang = ry + (f * Math.PI) / 3;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      ctx.beginPath();
      ctx.moveTo(cosA * 22, sinA * 5);
      ctx.lineTo(cosA * 58, -28 + sinA * 10);
      ctx.lineTo(cosA * 92, 44 + sinA * 14);
      ctx.stroke();
    }
    ctx.restore();
    drawLabel(2, 58, baseY + 14);
  }

  // ================= 2. VIRUS BERSELUBUNG (HIV / CORONA / DLL) =================
  else if (m.includes('virus') || m.includes('corona') || m.includes('hiv')) {
    const rMain = 58 + exp * 0.25;
    const sel0 = v3dState.selectedPart === 0;
    const sel1 = v3dState.selectedPart === 1;
    const sel2 = v3dState.selectedPart === 2;
    for (let i = 0; i < 14; i++) {
      const theta = (i * Math.PI * 2) / 14 + ry * 0.8;
      const sx = Math.cos(theta) * (rMain + 20 + exp * 0.4);
      const sy = Math.sin(theta) * (rMain + 20 + exp * 0.4) * 0.85 + tilt * 0.2;
      const bx = Math.cos(theta) * rMain;
      const by = Math.sin(theta) * rMain * 0.85 + tilt * 0.2;
      ctx.strokeStyle = sel2 ? '#f43f5e' : '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.fillStyle = sel2 ? '#fb7185' : '#fde047';
      ctx.beginPath(); ctx.arc(sx, sy, 5.5, 0, Math.PI * 2); ctx.fill();
    }
    const grad = ctx.createRadialGradient(-18, -18, 10, 0, 0, rMain);
    grad.addColorStop(0, sel0 ? '#fda4af' : '#7dd3fc');
    grad.addColorStop(1, sel0 ? '#be123c' : '#0369a1');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(0, 0, rMain, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = sel0 ? 3 : 1.5; ctx.stroke();

    ctx.strokeStyle = sel1 ? '#f43f5e' : '#34d399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let a = -Math.PI * 2; a <= Math.PI * 2; a += 0.25) {
      const rr = (Math.abs(a) / (Math.PI * 2)) * 32;
      const px = Math.cos(a + ry) * rr, py = Math.sin(a + ry) * rr;
      if (a === -Math.PI * 2) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    drawLabel(0, 82, -32); drawLabel(1, 82, 8); drawLabel(2, 82, 48);
  }

  // ================= 3A. JAMUR ASCOMYCOTA (ASKOKARP & ASKUS) =================
  else if (m.includes('asco')) {
    const sel0 = v3dState.selectedPart === 0;
    const sel1 = v3dState.selectedPart === 1;
    const sel2 = v3dState.selectedPart === 2;

    // Hifa / Miselium bersekat di dasar
    ctx.strokeStyle = sel2 ? '#f43f5e' : '#e2e8f0';
    ctx.lineWidth = 2.2;
    [-0.9, -0.45, 0, 0.45, 0.9].forEach((b, i) => {
      ctx.beginPath();
      ctx.moveTo(b * 18, 66);
      ctx.quadraticCurveTo(b * 58, 92, b * (92 + Math.sin(ry + i) * 8), 108);
      ctx.stroke();
    });
    drawLabel(2, 98, 96);

    // Mangkuk / Cawan Askokarp (Apotesium)
    const cupGrad = ctx.createLinearGradient(-82, -20, 82, 70);
    cupGrad.addColorStop(0, sel0 ? '#fda4af' : '#f59e0b');
    cupGrad.addColorStop(1, sel0 ? '#be123c' : '#92400e');
    ctx.fillStyle = cupGrad;
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = sel0 ? 2.8 : 1.6;
    ctx.beginPath();
    ctx.moveTo(-78, -28 - exp * 0.25);
    ctx.bezierCurveTo(-84, 52, -32, 72, 0, 72);
    ctx.bezierCurveTo(32, 72, 84, 52, 78, -28 - exp * 0.25);
    ctx.quadraticCurveTo(0, -4, -78, -28 - exp * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawLabel(0, 92, 22);

    // Kantong Askus berisi 8 Askospora
    [-40, -14, 14, 40].forEach((ax, idx) => {
      const ay = -18 - exp * 0.55 + Math.sin(ry + idx) * 2;
      ctx.fillStyle = sel1 ? 'rgba(244,63,94,0.45)' : 'rgba(56,189,248,0.28)';
      ctx.strokeStyle = sel1 ? '#f43f5e' : '#7dd3fc';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(ax - 9, ay - 52, 18, 56, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      for (let s = 0; s < 8; s++) {
        ctx.beginPath();
        ctx.ellipse(ax, ay - 44 + s * 6, 4.2, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    drawLabel(1, 72, -52);
  }

  // ================= 3B. JAMUR BASIDIOMYCOTA (TUDUNG, LAMELA & BASIDIUM) =================
  else if (m.includes('basidio') || m.includes('fungi') || m.includes('jamur') || m.includes('mushroom')) {
    const selCap = v3dState.selectedPart === 0;
    const selStem = v3dState.selectedPart === 1;
    const selHypha = v3dState.selectedPart === 2;

    const baseY = 78 + exp * 0.5;
    ctx.strokeStyle = selHypha ? '#f43f5e' : '#e2e8f0';
    ctx.lineWidth = 2;
    [-1, -0.6, -0.25, 0.25, 0.6, 1].forEach((b, i) => {
      ctx.beginPath();
      ctx.moveTo(b * 12, baseY - 12);
      ctx.quadraticCurveTo(b * 55, baseY + 16, b * (95 + Math.sin(ry + i) * 8), baseY + 28);
      ctx.stroke();
    });
    drawLabel(2, 100, baseY + 18);

    ctx.fillStyle = selStem ? '#f43f5e' : '#fef3c7';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-16, -24);
    ctx.quadraticCurveTo(-18, 25, -24, baseY - 10);
    ctx.lineTo(24, baseY - 10);
    ctx.quadraticCurveTo(18, 25, 16, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = selStem ? '#fda4af' : '#fde68a';
    ctx.beginPath();
    ctx.ellipse(0, 12, 23, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawLabel(1, 56, 18);

    const capY = -28 - exp * 0.6 + tilt * 0.25;
    ctx.save();
    ctx.translate(0, capY);
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.ellipse(0, 6, 86, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 18; i++) {
      const a = (i * Math.PI * 2) / 18 + ry * 0.4;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(Math.cos(a) * 84, 6 + Math.sin(a) * 20);
      ctx.stroke();
    }
    const capGrad = ctx.createRadialGradient(-24, -40, 12, 0, -10, 92);
    capGrad.addColorStop(0, selCap ? '#fda4af' : '#fb923c');
    capGrad.addColorStop(1, selCap ? '#be123c' : '#991b1b');
    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.moveTo(-88, 6);
    ctx.bezierCurveTo(-88, -76, 88, -76, 88, 6);
    ctx.quadraticCurveTo(0, 22, -88, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fed7aa';
    ctx.lineWidth = selCap ? 2.6 : 1.4;
    ctx.stroke();
    ctx.restore();
    drawLabel(0, 96, capY - 24);
  }

  // ================= 3C. JAMUR ZYGOMYCOTA (RHIZOPUS STOLONIFER) =================
  else if (m.includes('zygo') || m.includes('rhizopus')) {
    const sel0 = v3dState.selectedPart === 0; // Sporangium & Kolumela
    const sel1 = v3dState.selectedPart === 1; // Sporangiofor & Stolon
    const sel2 = v3dState.selectedPart === 2; // Rizoid

    // Lapisan substrat (roti / media lembap) di bawah stolon
    ctx.fillStyle = 'rgba(120, 53, 15, 0.28)';
    ctx.strokeStyle = 'rgba(217, 119, 6, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-146, 62, 292, 62, 10);
    ctx.fill();
    ctx.stroke();

    // Stolon (hifa mendatar melengkung di permukaan substrat)
    ctx.strokeStyle = sel1 ? '#f43f5e' : '#f1f5f9';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-132, 60);
    ctx.quadraticCurveTo(-36, 48, 0, 58);
    ctx.quadraticCurveTo(46, 46, 132, 60);
    ctx.stroke();

    // Rizoid (hifa akar semu bercabang masuk ke substrat di tiap simpul)
    ctx.strokeStyle = sel2 ? '#f43f5e' : '#cbd5e1';
    ctx.lineWidth = 2.1;
    [-76, 4, 78].forEach(rxPos => {
      [-26, -13, 0, 13, 26].forEach(dx => {
        ctx.beginPath();
        ctx.moveTo(rxPos, 60);
        ctx.quadraticCurveTo(rxPos + dx * 0.65, 84, rxPos + dx * 1.45, 110 + (Math.abs(dx) % 10));
        ctx.stroke();
      });
    });
    drawLabel(2, 106, 104);

    // 3 Sporangiofor (tangkai tegak) + Apofisis + Sporangium bulat + Kolumela
    [[-76, -34, 24, false], [4, -64, 30, true], [78, -28, 22, false]].forEach(([sx, baseTop, rad, burst], idx) => {
      const topY = baseTop - exp * 0.42 + Math.sin(ry + idx) * 2.5;
      ctx.strokeStyle = sel1 ? '#f43f5e' : '#f8fafc';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx, 58);
      ctx.lineTo(sx, topY + rad * 0.72);
      ctx.stroke();

      // Apofisis (pangkal corong di bawah sporangium)
      ctx.fillStyle = sel1 ? '#fb7185' : '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(sx - 4, topY + rad * 0.9);
      ctx.lineTo(sx + 4, topY + rad * 0.9);
      ctx.lineTo(sx + rad * 0.42, topY + rad * 0.45);
      ctx.lineTo(sx - rad * 0.42, topY + rad * 0.45);
      ctx.closePath();
      ctx.fill();

      // Kantung Sporangium bulat gelap (tengah sedikit pecah melepas spora)
      const sg = ctx.createRadialGradient(sx - 6, topY - 7, 4, sx, topY, rad);
      sg.addColorStop(0, sel0 ? '#fda4af' : '#475569');
      sg.addColorStop(1, sel0 ? '#9f1239' : '#0f172a');
      ctx.fillStyle = sg;
      ctx.strokeStyle = sel0 ? '#fda4af' : '#cbd5e1';
      ctx.lineWidth = sel0 ? 2.4 : 1.4;
      ctx.beginPath();
      if (burst) {
        ctx.arc(sx, topY, rad, -Math.PI * 0.15, Math.PI * 1.15, false);
        ctx.closePath();
      } else {
        ctx.arc(sx, topY, rad, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();

      // Kolumela kubah di dalam sporangium
      ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.beginPath();
      ctx.arc(sx, topY + rad * 0.42, rad * 0.44, Math.PI, 0);
      ctx.fill();

      // Spora di dalam sporangium
      ctx.fillStyle = '#fde047';
      for (let s = 0; s < 10; s++) {
        const a = (s * Math.PI * 2) / 10 + ry * 0.5;
        const sr = rad * 0.62;
        ctx.beginPath();
        ctx.arc(sx + Math.cos(a) * sr, topY + Math.sin(a) * sr * 0.68 - 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Spora beterbangan dari sporangium tengah yang pecah
      if (burst) {
        for (let f = 0; f < 8; f++) {
          const fa = -Math.PI * 0.85 + f * 0.24;
          const dist = rad + 10 + ((ry * 22 + f * 9) % 28);
          ctx.fillStyle = 'rgba(253,224,71,0.85)';
          ctx.beginPath();
          ctx.arc(sx + Math.cos(fa) * dist, topY + Math.sin(fa) * dist * 0.75, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

    // Zigosporangium berduri (reproduksi seksual khas Zygomycota di sisi kanan)
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-124, 16); ctx.lineTo(-102, 16); ctx.stroke(); // Suspensor hifa
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI * 2) / 16;
      const r = k % 2 === 0 ? 15 : 11;
      const zx = -114 + Math.cos(a) * r, zy = 16 + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(zx, zy); else ctx.lineTo(zx, zy);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde68a'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Zigosporangium', -114, -6);

    drawLabel(0, 108, -32);
    drawLabel(1, 112, 34);
  }

  // ================= 4. SEL TUMBUHAN =================
  else if (m.includes('plant') || m.includes('tumbuhan')) {
    const sel0 = v3dState.selectedPart === 0;
    const sel1 = v3dState.selectedPart === 1;
    const sel2 = v3dState.selectedPart === 2;

    ctx.fillStyle = sel0 ? 'rgba(244,63,94,0.2)' : 'rgba(21,128,61,0.3)';
    ctx.strokeStyle = sel0 ? '#f43f5e' : '#16a34a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(-136 - exp * 0.2, -96 - exp * 0.15, 272 + exp * 0.4, 192 + exp * 0.3, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(134,239,172,0.12)';
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-124, -84, 248, 168, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(56,189,248,0.28)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-104, -50);
    ctx.bezierCurveTo(-110, 42, -88, 66, -15, 62);
    ctx.bezierCurveTo(28, 60, 26, -54, -22, -62);
    ctx.bezierCurveTo(-72, -68, -98, -60, -104, -50);
    ctx.fill();
    ctx.stroke();

    const nx = 68 + exp * 0.15, ny = -30;
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(nx, ny, 38, 0.2, Math.PI * 1.4); ctx.stroke();
    ctx.fillStyle = sel1 ? '#f43f5e' : '#9333ea';
    ctx.beginPath(); ctx.arc(nx, ny, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3b0764';
    ctx.beginPath(); ctx.arc(nx + 5, ny - 4, 10, 0, Math.PI * 2); ctx.fill();

    const chPos = [[-68, -72, 0.1], [28, 60, -0.1], [78, 42, 0.3], [-24, 72, 0]];
    chPos.forEach(([px, py, ang]) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.fillStyle = sel2 ? '#f43f5e' : '#15803d';
      ctx.strokeStyle = '#bbf7d0';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#86efac';
      ctx.fillRect(-10, -4, 5, 8); ctx.fillRect(-2, -5, 5, 10); ctx.fillRect(6, -4, 5, 8);
      ctx.restore();
    });

    ctx.fillStyle = '#ea580c';
    ctx.beginPath(); ctx.ellipse(84, -72, 15, 7, 0.4, 0, Math.PI * 2); ctx.fill();

    drawLabel(0, 146, -54); drawLabel(1, 146, 0); drawLabel(2, 146, 54);
  }

  // ================= 5. SEL HEWAN =================
  else if (m.includes('animal') || m.includes('hewan')) {
    const sel0 = v3dState.selectedPart === 0;
    const sel1 = v3dState.selectedPart === 1;
    const sel2 = v3dState.selectedPart === 2;

    const rX = 132 + exp * 0.25, rY = 98 + exp * 0.2;
    ctx.fillStyle = sel0 ? 'rgba(244,63,94,0.2)' : 'rgba(56,189,248,0.16)';
    ctx.strokeStyle = sel0 ? '#f43f5e' : '#38bdf8';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.2) {
      const wobble = 1 + Math.sin(a * 5 + ry) * 0.03;
      const px = Math.cos(a) * rX * wobble;
      const py = Math.sin(a) * rY * wobble;
      if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, 44 + i * 9, Math.PI * 0.75, Math.PI * 1.65);
      ctx.stroke();
    }
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(62, -26 + i * 10, 18 - i * 2, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
    }

    ctx.fillStyle = sel1 ? '#f43f5e' : '#9333ea';
    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3b0764';
    ctx.beginPath(); ctx.arc(7, -5, 11, 0, Math.PI * 2); ctx.fill();

    const mPos = [[-74, 24, -0.5], [70, 38, 0.4], [-58, -56, 0.25]];
    mPos.forEach(([px, py, ang]) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.fillStyle = sel2 ? '#f43f5e' : '#ea580c';
      ctx.beginPath(); ctx.ellipse(0, 0, 24, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-8, -5); ctx.lineTo(-2, 5); ctx.lineTo(6, -5); ctx.lineTo(14, 0); ctx.stroke();
      ctx.restore();
    });

    ctx.fillStyle = '#34d399';
    ctx.fillRect(36, -66, 16, 6);
    ctx.fillRect(41, -72, 6, 16);

    drawLabel(0, 146, -42); drawLabel(1, 146, 0); drawLabel(2, 146, 42);
  }

  // ================= 6. ORGAN JANTUNG =================
  else if (m.includes('heart') || m.includes('jantung')) {
    const beat = 1 + Math.sin(performance.now() * 0.0055) * 0.035;
    const sel0 = v3dState.selectedPart === 0;
    const sel1 = v3dState.selectedPart === 1;
    const sel2 = v3dState.selectedPart === 2;

    ctx.save();
    ctx.scale(beat, beat);

    ctx.strokeStyle = sel2 ? '#f43f5e' : '#2563eb';
    ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-36, -40); ctx.lineTo(-42, -96); ctx.stroke();

    ctx.strokeStyle = sel2 ? '#fb7185' : '#dc2626';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(6, -42);
    ctx.bezierCurveTo(6, -104, 54, -104, 58, -48);
    ctx.stroke();

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(-14, -44); ctx.lineTo(28, -74); ctx.stroke();

    const hGrad = ctx.createRadialGradient(-20, -10, 12, 0, 15, 95);
    hGrad.addColorStop(0, sel0 ? '#fda4af' : '#ef4444');
    hGrad.addColorStop(1, sel0 ? '#9f1239' : '#7f1d1d');
    ctx.fillStyle = hGrad;
    ctx.strokeStyle = '#fecaca';
    ctx.lineWidth = sel0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(-48, -32);
    ctx.bezierCurveTo(-84, -18, -76, 56, 8, 96);
    ctx.bezierCurveTo(86, 56, 82, -26, 40, -38);
    ctx.bezierCurveTo(18, -50, -18, -50, -48, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = sel1 ? '#fde047' : 'rgba(254,202,202,0.75)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.quadraticCurveTo(4, 18, 12, 74);
    ctx.moveTo(-44, -4);
    ctx.quadraticCurveTo(0, 6, 46, -12);
    ctx.stroke();

    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2, 4); ctx.lineTo(-28, 34);
    ctx.moveTo(4, 24); ctx.lineTo(36, 44);
    ctx.stroke();

    ctx.restore();
    drawLabel(0, 96, -38); drawLabel(1, 96, 12); drawLabel(2, 96, 58);
  }

  // ================= 7. ORGANEL MITOKONDRIA =================
  else if (m.includes('mito')) {
    const sel0 = v3dState.selectedPart === 0;
    const sel1 = v3dState.selectedPart === 1;
    const sel2 = v3dState.selectedPart === 2;

    ctx.save();
    ctx.rotate(Math.sin(ry * 0.5) * 0.14);

    const mGrad = ctx.createLinearGradient(-130, -65, 130, 65);
    mGrad.addColorStop(0, sel0 ? '#fda4af' : '#fb923c');
    mGrad.addColorStop(1, sel0 ? '#9f1239' : '#9a3412');
    ctx.fillStyle = mGrad;
    ctx.strokeStyle = '#ffedd5';
    ctx.lineWidth = sel0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.roundRect(-132, -64, 264, 128, 64);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = sel2 ? 'rgba(244,63,94,0.45)' : '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(-118, -50, 236, 100, 50);
    ctx.fill();

    ctx.strokeStyle = sel1 ? '#f43f5e' : '#c2410c';
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-110, 0);
    [
      [-95, -36], [-80, 34], [-64, -38], [-48, 36],
      [-30, -40], [-14, 38], [4, -40], [20, 38],
      [38, -38], [54, 34], [72, -36], [88, 32], [108, 0]
    ].forEach(([fx, fy]) => ctx.lineTo(fx, fy));
    ctx.stroke();

    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-40, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    [[10, -8], [46, 12], [-12, 14], [76, -8]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
    });

    ctx.restore();
    drawLabel(0, 142, -46); drawLabel(1, 142, 4); drawLabel(2, 142, 52);
  }

  // ================= 8. BAKTERI =================
  else if (m.includes('bacter') || m.includes('bakteri')) {
    const sel0 = v3dState.selectedPart === 0;
    const sel1 = v3dState.selectedPart === 1;
    const sel2 = v3dState.selectedPart === 2;
    ctx.strokeStyle = sel2 ? '#f43f5e' : '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= 95; x += 4) {
      const fy = Math.sin(x * 0.14 - ry * 5) * 14;
      if (x === 0) ctx.moveTo(85, 0); else ctx.lineTo(85 + x, fy);
    }
    ctx.stroke();
    ctx.fillStyle = sel0 ? '#f43f5e' : '#10b981';
    ctx.strokeStyle = '#d1fae5'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-88, -42, 176, 84, 42); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = sel1 ? '#f43f5e' : '#38bdf8'; ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = -48; x <= 48; x += 5) {
      const dy = Math.sin(x * 0.2 + ry * 2) * 15;
      if (x === -48) ctx.moveTo(x, dy); else ctx.lineTo(x, dy);
    }
    ctx.stroke();
    drawLabel(0, -130, -56); drawLabel(1, -130, 58); drawLabel(2, 100, 32);
  }

  // ================= 9. DOUBLE HELIX DNA =================
  else if (m.includes('dna')) {
    const sel0 = v3dState.selectedPart === 0;
    const sel1 = v3dState.selectedPart === 1;
    const pairColors = ['#38bdf8', '#34d399', '#fbbf24', '#f43f5e'];
    for (let i = 0; i < 12; i++) {
      const yy = -100 + i * 18;
      const phase = i * 0.55 + ry * 1.4;
      const x1 = Math.sin(phase) * (54 + exp * 0.35), x2 = -x1;
      ctx.strokeStyle = sel1 ? '#f43f5e' : pairColors[i % 4];
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(x1, yy); ctx.lineTo(x2, yy); ctx.stroke();
      ctx.fillStyle = sel0 ? '#f43f5e' : '#e2e8f0';
      ctx.beginPath(); ctx.arc(x1, yy, 6, 0, Math.PI * 2); ctx.arc(x2, yy, 6, 0, Math.PI * 2); ctx.fill();
    }
    drawLabel(0, 82, -40); drawLabel(1, 82, 0); drawLabel(2, 82, 40);
  }

  // ================= FALLBACK =================
  else {
    const colors = ['#38bdf8', '#34d399', '#fbbf24'];
    for (let i = 0; i < 3; i++) {
      const angle = ry + (i * Math.PI * 2) / 3;
      const ox = Math.cos(angle) * (25 + exp);
      const oy = (i - 1) * (42 + exp * 0.6) + tilt;
      ctx.fillStyle = v3dState.selectedPart === i ? '#f43f5e' : colors[i];
      ctx.beginPath();
      ctx.ellipse(ox, oy, 58 - i * 8, 36 - i * 4, Math.sin(ry) * 0.3, 0, Math.PI * 2);
      ctx.globalAlpha = 0.78; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = v3dState.selectedPart === i ? 3 : 1.2; ctx.stroke();
      drawLabel(i, ox + 65, oy);
    }
  }

  ctx.restore();
}

// ================= 4. EXPERIMENT SIMULATOR (14 MODUL) =================
function populateSimDropdown(cat = 'all') {
  const sel = document.getElementById('sim-topic-select');
  if (!sel) return;
  const keys = Object.keys(LAB_MODULES).filter(k => cat === 'all' || LAB_MODULES[k].category === cat);
  sel.innerHTML = keys.map(k => `<option value="${k}">${LAB_MODULES[k].name}</option>`).join('');
  if (keys.length && !keys.includes(currentSimKey)) currentSimKey = keys[0];
  sel.value = currentSimKey;
}

function onSimCategoryFilter() {
  const cat = document.getElementById('sim-cat-filter').value;
  populateSimDropdown(cat);
  switchSimModule(document.getElementById('sim-topic-select').value);
}

function openSimTopic(key) {
  navigateTo('simulator');
  document.getElementById('sim-cat-filter').value = 'all';
  populateSimDropdown('all');
  switchSimModule(key);
}

function switchSimModule(key) {
  if (!LAB_MODULES[key]) return;
  currentSimKey = key;
  simElapsed = 0;
  simChartHistory = [];
  const mod = LAB_MODULES[key];
  document.getElementById('m1-label').textContent = mod.m1;
  document.getElementById('m2-label').textContent = mod.m2;
  document.getElementById('m3-label').textContent = mod.m3;
  mod.init();
}

function resetSimModule() {
  switchSimModule(currentSimKey);
}

function setSimTimeScale(scale) {
  simTimeScale = scale;
}

function startChallenge() {
  const prompts = [
    { topic: 'fermentation', text: 'Atur suhu fermentasi ragi antara 30–35°C dengan starter ragi minimal 60%!', check: () => LAB_MODULES.fermentation.state.temp >= 30 && LAB_MODULES.fermentation.state.temp <= 35 && LAB_MODULES.fermentation.state.yeast >= 60 },
    { topic: 'enzyme_catalase', text: 'Buat enzim katalase mengalami denaturasi dengan menaikkan suhu di atas 60°C!', check: () => LAB_MODULES.enzyme_catalase.state.temp > 60 },
    { topic: 'osmosis', text: 'Kondisikan sel tumbuhan mengalami plasmolisis menggunakan larutan hipertonik!', check: () => LAB_MODULES.osmosis.state.tonic === 'hypertonic' }
  ];
  challengeActive = prompts[Math.floor(Math.random() * prompts.length)];
  openSimTopic(challengeActive.topic);
  document.getElementById('challenge-text').textContent = challengeActive.text;
}

function verifyChallenge() {
  if (!challengeActive) return;
  if (challengeActive.check()) {
    challengePoints += 100;
    document.getElementById('challenge-score').textContent = 'Skor: ' + challengePoints;
    document.getElementById('challenge-text').innerHTML = '<span style="color:#34d399;">✅ Benar! Variabel sesuai prinsip biologis (+100 poin).</span>';
  } else {
    document.getElementById('challenge-text').innerHTML = '<span style="color:#fda4af;">❌ Belum tepat, sesuaikan kembali variabel pada kontrol.</span>';
  }
}

function drawSimChart() {
  const c = document.getElementById('chartCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  if (simChartHistory.length < 2) return;
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.beginPath();
  simChartHistory.forEach((v, i) => {
    const x = (i / 120) * c.width;
    const y = c.height - 6 - (Math.min(100, Math.max(0, v)) / 100) * (c.height - 12);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function saveCurrentSimToNotebook() {
  const mod = LAB_MODULES[currentSimKey];
  if (!mod) return;
  labNotes.unshift({
    id: Date.now(),
    title: mod.name,
    problem: `Mengamati pengaruh ${mod.m1} dan ${mod.m2} terhadap ${mod.m3}.`,
    hypothesis: "Perubahan variabel bebas memengaruhi laju reaksi/respons biologis.",
    tools: "Virtual BioLab Simulator & Instrumen Sensor Digital",
    steps: "1. Menyetel parameter variabel; 2. Mengamati perubahan visual; 3. Mencatat hasil.",
    result: `${mod.m1}: ${document.getElementById('m1-val').textContent} | ${mod.m2}: ${document.getElementById('m2-val').textContent} | ${mod.m3}: ${document.getElementById('m3-val').textContent} (${document.getElementById('m4-val').textContent})`,
    date: new Date().toLocaleDateString('id-ID')
  });
  saveNotesStorage();
  alert('Data praktikum berhasil disimpan ke Digital Lab Notebook!');
}

function pushCurrentSimToComparison() {
  const mod = LAB_MODULES[currentSimKey];
  if (!mod) return;
  compRows.push({
    name: mod.name.split('. ')[1] || mod.name,
    variable: `${document.getElementById('m1-val').textContent}, ${document.getElementById('m2-val').textContent}`,
    resultText: document.getElementById('m3-val').textContent,
    numVal: parseFloat(document.getElementById('m3-val').textContent) || 50,
    status: document.getElementById('m4-val').textContent
  });
  navigateTo('comparison');
}

// ================= 4B. MICROBIAL GROWTH LAB =================
let growthRunning = false;
let growthTime = 0;
let growthHistory = [0.12];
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
    const btn = document.getElementById('btn-growth-play');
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
    const angle = i * 2.39996;
    const radius = Math.sqrt(i / count) * 112;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;

    if (type === 'bacteria') {
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 2.5, angle, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'virus') {
      ctx.strokeStyle = i % 3 === 0 ? '#f43f5e' : '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    } else {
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
  saveNotesStorage();
  alert("Data kurva pertumbuhan berhasil disimpan ke Digital Lab Notebook!");
}

// ================= 5. CELL EXPLORER (REALISTIS) =================
let cellExpType = 'plant';
let cellPathwayActive = false;
let cellPathwayTimer = null;

const ORGANELLES_DATA = {
  Nukleus: "Pusat pengendali seluruh aktivitas sel dan penyimpan materi genetik DNA.",
  Mitokondria: "Tempat berlangsungnya respirasi seluler aerob untuk menghasilkan energi ATP.",
  Ribosom: "Organel non-membran tempat sintesis protein (translasi mRNA).",
  Kloroplas: "Plastida berklorofil tempat fotosintesis pada sel tumbuhan.",
  Vakuola: "Menyimpan cadangan makanan, air, dan menjaga tekanan turgor sel tumbuhan.",
  Sentriol: "Berperan membentuk benang spindel saat pembelahan sel hewan."
};

function setCellExplorerType(type) {
  cellExpType = type;
  document.getElementById('btn-cell-plant').classList.toggle('green-active', type === 'plant');
  document.getElementById('btn-cell-animal').classList.toggle('green-active', type === 'animal');
  drawCellExplorer();
}

function drawCellExplorer() {
  const c = document.getElementById('cellExpCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  const cx = c.width / 2, cy = c.height / 2;

  if (cellExpType === 'plant') {
    ctx.fillStyle = 'rgba(21,128,61,0.22)';
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.roundRect(cx - 200, cy - 140, 400, 280, 22); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#86efac'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(cx - 188, cy - 128, 376, 256, 16); ctx.stroke();

    ctx.fillStyle = 'rgba(56,189,248,0.28)';
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(cx - 165, cy - 95, 180, 185, 28); ctx.fill(); ctx.stroke();

    [[cx + 120, cy - 82], [cx + 42, cy + 92], [cx - 110, cy - 110]].forEach(([px, py]) => {
      ctx.fillStyle = '#15803d'; ctx.strokeStyle = '#bbf7d0'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(px, py, 26, 12, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#86efac';
      ctx.fillRect(px - 10, py - 4, 5, 8); ctx.fillRect(px - 2, py - 5, 5, 10); ctx.fillRect(px + 6, py - 4, 5, 8);
    });
  } else {
    ctx.fillStyle = 'rgba(56,189,248,0.16)';
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(cx, cy, 200, 142, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(cx - 125, cy - 68, 20, 7);
    ctx.fillRect(cx - 119, cy - 75, 7, 20);

    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(cx + 112, cy - 45 + i * 10, 20 - i * 2, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(cx + 68, cy + 20, 48 + i * 9, Math.PI * 0.7, Math.PI * 1.55);
    ctx.stroke();
  }

  ctx.fillStyle = '#9333ea'; ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx + 68, cy + 20, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3b0764';
  ctx.beginPath(); ctx.arc(cx + 76, cy + 14, 12, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.translate(cx - 60, cy + 65);
  ctx.rotate(-0.35);
  ctx.fillStyle = '#ea580c';
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-10, -8); ctx.lineTo(0, 8); ctx.lineTo(10, -8); ctx.lineTo(20, 0); ctx.stroke();
  ctx.restore();

  const keys = cellExpType === 'plant'
    ? ['Nukleus', 'Mitokondria', 'Ribosom', 'Kloroplas', 'Vakuola']
    : ['Nukleus', 'Mitokondria', 'Ribosom', 'Sentriol'];

  document.getElementById('cell-organelle-buttons').innerHTML = keys.map(k =>
    `<button class="chip-btn" onclick="selectOrganelle('${k}')">${k}</button>`
  ).join('');
  selectOrganelle(keys[0]);
}

function selectOrganelle(name) {
  document.getElementById('cell-exp-info').innerHTML = `<b>${name}:</b><br>${ORGANELLES_DATA[name]}`;
}

function startCellQuiz() {
  const ans = prompt("Organel manakah yang berfungsi sebagai tempat respirasi seluler penghasil ATP?");
  if (!ans) return;
  alert(ans.toLowerCase().includes('mitokondria') ? "✅ Tepat! Mitokondria menghasilkan ATP." : "❌ Kurang tepat. Jawaban yang benar adalah Mitokondria.");
}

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

// ================= 6. DNA EXPLORER =================
let dnaMode = 'helix';
let dnaSeq = 'TAC-GGA-CTT-ATT';

function setDnaMode(m) {
  dnaMode = m;
  drawDnaExplorer();
}

function setDnaSeq(seq) {
  dnaSeq = seq;
  drawDnaExplorer();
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

  setDnaSeq(triplets);
  const dnaInfo = document.getElementById('dna-info');
  if (dnaInfo) {
    dnaInfo.innerHTML += `<br><span style="color:#38bdf8;"><b>Analisis Urutan Kustom:</b> Panjang ${trimmed.length} bp (${trimmed.length / 3} kodon) • Kadar GC: <b>${gcPercent}%</b></span>`;
  }
}

function drawDnaExplorer() {
  const c = document.getElementById('dnaCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);

  const raw = dnaSeq.replace(/-/g, '');
  const compMap = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const rnaMap = { A: 'U', T: 'A', G: 'C', C: 'G' };

  const comp = raw.split('').map(b => compMap[b] || 'A').join('');
  const mrna = raw.split('').map(b => rnaMap[b] || 'U').join('');

  for (let i = 0; i < raw.length; i++) {
    const x = 65 + i * 48;
    const wave = dnaMode === 'helix' ? Math.sin(i * 0.7) * 45 : 0;
    const y1 = 150 + wave;
    const y2 = 270 - wave;

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y1);
    ctx.lineTo(x, y2);
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(x, y1, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(raw[i], x, y1 + 4);

    const b2 = dnaMode === 'transcription' ? mrna[i] : comp[i];
    ctx.fillStyle = dnaMode === 'transcription' ? '#fbbf24' : '#34d399';
    ctx.beginPath();
    ctx.arc(x, y2, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.fillText(b2, x, y2 + 4);
  }

  const isMutated = dnaSeq.includes('CAT');
  document.getElementById('dna-info').innerHTML = `
    <b>DNA Template (3'→5'):</b> ${dnaSeq}<br>
    <b>DNA Komplemen (5'→3'):</b> ${comp.match(/.{1,3}/g).join('-')}<br>
    <b>Kodon mRNA:</b> ${mrna.match(/.{1,3}/g).join('-')}<br>
    <b>Hasil Polipeptida:</b> ${isMutated ? '<span style="color:#fda4af;">Met - Pro - Val (Mutasi Anemia Sel Sabit)</span>' : '<span style="color:#34d399;">Met - Pro - Glu (Hemoglobin Normal)</span>'}
  `;
}

function askDnaQuiz() {
  const box = document.getElementById('dna-quiz-box');
  box.style.display = 'block';
  box.innerHTML = `<b>Soal Cepat:</b> Jika untai DNA template memiliki basa <code>TAC</code>, apakah kodon mRNA hasil transkripsinya?<br>
    <div class="btn-row" style="margin-top:5px;">
      <button class="ui-btn" onclick="this.parentElement.innerHTML='✅ Benar! T→A, A→U, C→G sehingga menghasilkan kodon Start AUG.'">AUG</button>
      <button class="ui-btn" onclick="this.parentElement.innerHTML='❌ Salah, pada RNA tidak terdapat basa Timin (T).'">ATG</button>
    </div>`;
}

// ================= 7. DIGITAL LAB NOTEBOOK =================
function saveNotesStorage() {
  localStorage.setItem('biolab_notes', JSON.stringify(labNotes));
  document.getElementById('nb-badge').textContent = labNotes.length;
  document.getElementById('home-stat-notes').textContent = labNotes.length + ' Entri';
  renderNotebook();
}

function addNotebookEntry() {
  const title = document.getElementById('nb-title').value.trim();
  if (!title) return alert('Isi judul eksperimen terlebih dahulu.');
  labNotes.unshift({
    id: Date.now(),
    title,
    problem: document.getElementById('nb-problem').value,
    hypothesis: document.getElementById('nb-hypothesis').value,
    tools: document.getElementById('nb-tools').value,
    steps: document.getElementById('nb-steps').value,
    result: document.getElementById('nb-result').value,
    date: new Date().toLocaleDateString('id-ID')
  });
  saveNotesStorage();
  ['nb-title', 'nb-problem', 'nb-hypothesis', 'nb-tools', 'nb-steps', 'nb-result'].forEach(id => document.getElementById(id).value = '');
}

function deleteNotebookEntry(id) {
  labNotes = labNotes.filter(n => n.id !== id);
  saveNotesStorage();
}

function renderNotebook() {
  const list = document.getElementById('notebook-list');
  if (!list) return;
  if (!labNotes.length) {
    list.innerHTML = '<div class="info-card">Belum ada catatan tersimpan. Gunakan form di kiri atau tombol <b>📌 Simpan ke Lab Notebook</b> pada simulasi.</div>';
    return;
  }
  list.innerHTML = labNotes.map(n => `
    <div class="nb-item">
      <div style="display:flex; justify-content:space-between;">
        <h4>${n.title}</h4>
        <button class="icon-btn" onclick="deleteNotebookEntry(${n.id})">🗑️</button>
      </div>
      <small style="color:#94a3b8;">Tanggal: ${n.date}</small>
      <p style="margin-top:4px;"><b>Rumusan Masalah:</b> ${n.problem || '-'}</p>
      <p><b>Hasil & Kesimpulan:</b> ${n.result || '-'}</p>
    </div>
  `).join('');
}

// ================= 8. EXPERIMENT COMPARISON =================
function runComparisonDemo() {
  compRows = [
    { name: 'Fermentasi Ragi', variable: 'Suhu 32°C, pH 5.0', resultText: '92 mL/m', numVal: 92, status: 'Optimum' },
    { name: 'Fermentasi Ragi', variable: 'Suhu 60°C, pH 5.0', resultText: '8 mL/m', numVal: 8, status: 'Denaturasi' },
    { name: 'Katalase Hati', variable: 'Suhu 37°C, pH 7.0', resultText: '95%', numVal: 95, status: 'Bara Terang' }
  ];
  renderComparison();
}

function clearComparison() {
  compRows = [];
  renderComparison();
}

function renderComparison() {
  const tbody = document.querySelector('#comp-table tbody');
  if (!tbody) return;
  tbody.innerHTML = compRows.map(r => `
    <tr><td>${r.name}</td><td>${r.variable}</td><td><b>${r.resultText}</b></td><td>${r.status}</td></tr>
  `).join('');

  const c = document.getElementById('compChartCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);

  compRows.forEach((r, i) => {
    const bw = 65;
    const x = 40 + i * 110;
    const bh = Math.min(180, r.numVal * 1.6);
    ctx.fillStyle = i % 2 === 0 ? '#10b981' : '#38bdf8';
    ctx.fillRect(x, c.height - 30 - bh, bw, bh);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(r.resultText, x + bw / 2, c.height - 35 - bh);
    ctx.fillText(r.name.slice(0, 12), x + bw / 2, c.height - 12);
  });

  document.getElementById('comp-analysis').innerHTML = compRows.length
    ? `<b>Analisis Komparasi:</b> Terdata ${compRows.length} perlakuan eksperimen. Perbedaan variabel bebas menghasilkan selisih respons terukur yang jelas pada grafik batang.`
    : 'Belum ada data perbandingan. Klik <b>🔄 Muat Contoh Perbandingan</b> atau tekan tombol <b>📊 Bandingkan</b> dari Experiment Simulator.';
}

// ================= 9. MICROSCOPE ANNOTATION =================
let annoColor = '#fbbf24';
let annoMarkers = [];
let annoBgImg = null;

function setAnnoColor(col) { annoColor = col; }

function captureToAnnotation() {
  const src = document.getElementById('microCanvas');
  const img = new Image();
  img.onload = () => {
    annoBgImg = img;
    navigateTo('annotation');
  };
  img.src = src.toDataURL();
}

function uploadAnnotationImage(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => { annoBgImg = img; drawAnnotationCanvas(); };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

const annoCanvas = document.getElementById('annoCanvas');
if (annoCanvas) {
  annoCanvas.addEventListener('click', e => {
    const rect = annoCanvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (annoCanvas.width / rect.width);
    const y = (e.clientY - rect.top) * (annoCanvas.height / rect.height);
    annoMarkers.push({
      x, y,
      label: document.getElementById('anno-label-text').value || 'Struktur',
      desc: document.getElementById('anno-desc-text').value || '',
      color: annoColor
    });
    drawAnnotationCanvas();
  });
}

function clearAnnotations() {
  annoMarkers = [];
  drawAnnotationCanvas();
}

function drawAnnotationCanvas() {
  if (!annoCanvas) return;
  const ctx = annoCanvas.getContext('2d');
  ctx.clearRect(0, 0, annoCanvas.width, annoCanvas.height);

  if (annoBgImg) {
    ctx.drawImage(annoBgImg, 0, 0, annoCanvas.width, annoCanvas.height);
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, annoCanvas.width, annoCanvas.height);
    ctx.fillStyle = '#64748b';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Unggah foto preparat atau klik "📸 Kirim ke Anotasi" dari Virtual Microscope', annoCanvas.width / 2, annoCanvas.height / 2);
  }

  annoMarkers.forEach((m, idx) => {
    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.fillRect(m.x + 10, m.y - 14, m.label.length * 7 + 16, 22);
    ctx.fillStyle = m.color;
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${idx + 1}. ${m.label}`, m.x + 16, m.y + 1);
  });

  document.getElementById('anno-list').innerHTML = annoMarkers.map((m, i) =>
    `<div>• <b>${i + 1}. ${m.label}:</b> ${m.desc}</div>`
  ).join('');
}

function saveAnnotatedImage() {
  const link = document.createElement('a');
  link.download = 'Anotasi_Mikroskop_BioLab.png';
  link.href = annoCanvas.toDataURL();
  link.click();
}

// ================= 10. LIVE SENSOR MONITOR =================
let sensorRunning = true;
let sensorSeries = [30.2, 30.4, 30.3, 30.6, 30.8, 30.7, 30.9];

function toggleSensorStream() {
  sensorRunning = !sensorRunning;
  document.getElementById('btn-sensor-toggle').textContent = sensorRunning ? '▶️ Sensor Aktif' : '⏸️ Sensor Dijeda';
}

setInterval(() => {
  if (!sensorRunning) return;
  const t = (29.8 + Math.random() * 1.4).toFixed(1);
  const h = (76 + Math.random() * 5).toFixed(1);
  const l = Math.round(1380 + Math.random() * 110);
  const p = (6.6 + Math.random() * 0.4).toFixed(1);

  if (document.getElementById('sens-temp')) {
    document.getElementById('sens-temp').textContent = t + ' °C';
    document.getElementById('sens-hum').textContent = h + ' %';
    document.getElementById('sens-light').textContent = l + ' Lux';
    document.getElementById('sens-ph').textContent = p + ' pH';
  }

  sensorSeries.push(+t);
  if (sensorSeries.length > 40) sensorSeries.shift();

  const c = document.getElementById('sensorChartCanvas');
  if (c && currentView === 'livemonitor') {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    sensorSeries.forEach((v, i) => {
      const x = (i / 39) * c.width;
      const y = c.height - 25 - (v - 28) * 45;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
}, 1200);

function saveSensorSnapshot() {
  labNotes.unshift({
    id: Date.now(),
    title: 'Rekaman Live Sensor Inkubator',
    problem: 'Pemantauan parameter lingkungan inkubasi secara real-time.',
    hypothesis: 'Kondisi mikroklimat terjaga stabil selama pengamatan.',
    tools: 'Sensor Suhu, Kelembapan, Luxmeter, dan pH Meter Digital',
    steps: 'Merekam pembacaan sensor real-time.',
    result: `Suhu: ${document.getElementById('sens-temp').textContent}, Kelembapan: ${document.getElementById('sens-hum').textContent}, Cahaya: ${document.getElementById('sens-light').textContent}, pH: ${document.getElementById('sens-ph').textContent}`,
    date: new Date().toLocaleDateString('id-ID')
  });
  saveNotesStorage();
  alert('Data pembacaan sensor direkam ke Digital Lab Notebook!');
}

// ================= 11. SCIENTIFIC REPORT BUILDER & PDF (SPESIFIK) =================
function syncReportFromNotebook() {
  if (!labNotes.length) return alert('Digital Lab Notebook masih kosong.');
  const latest = labNotes[0];
  document.getElementById('rep-title').value = latest.title;
  document.getElementById('rep-bg').value = latest.problem || '';
  document.getElementById('rep-method').value = `${latest.tools || ''}. Langkah: ${latest.steps || ''}`;
  document.getElementById('rep-discuss').value = latest.result || '';
  renderReportPreview();
}

function renderReportPreview() {
  const box = document.getElementById('report-preview');
  if (!box) return;
  const author = document.getElementById('rep-author').value || '[Nama Peneliti / Kelas]';
  const title = document.getElementById('rep-title').value || 'LAPORAN PRAKTIKUM BIOLOGI VIRTUAL';
  const bg = document.getElementById('rep-bg').value || 'Praktikum dilaksanakan menggunakan platform Virtual BioLab SMA untuk menguji pengaruh variabel perlakuan terhadap sistem biologis.';
  const method = document.getElementById('rep-method').value || 'Pengaturan variabel bebas pada simulator, pengamatan visual/sensor real-time, dan pencatatan hasil.';
  const discuss = document.getElementById('rep-discuss').value || 'Hasil pengamatan menunjukkan hubungan langsung antara perubahan variabel bebas terhadap respons biologis terukur sesuai teori.';
  const conc = document.getElementById('rep-conc').value || 'Hipotesis terbukti; variabel lingkungan berpengaruh signifikan terhadap aktivitas biologis yang diamati.';
  const ref = document.getElementById('rep-ref').value || 'Campbell, N.A. et al. Biology. Pearson Education.';

  const latest = labNotes[0] || {};
  const rowsHtml = labNotes.slice(0, 6).map((n, i) => `
    <tr><td>${i + 1}</td><td>${n.title}</td><td>${n.problem || '-'}</td><td>${n.result || '-'}</td><td>${n.date}</td></tr>
  `).join('') || '<tr><td colspan="5">Belum ada data pengamatan terlampir.</td></tr>';

  box.innerHTML = `
    <h2>${title.toUpperCase()}</h2>
    <p><b>Peneliti / Kelompok:</b> ${author} &nbsp;|&nbsp; <b>Tanggal Praktikum:</b> ${new Date().toLocaleDateString('id-ID')}</p>
    <h4>I. Latar Belakang & Rumusan Masalah</h4>
    <p>${bg}</p>
    <h4>II. Hipotesis & Variabel Penelitian</h4>
    <p><b>Hipotesis:</b> ${latest.hypothesis || 'Terdapat pengaruh nyata antara perlakuan variabel bebas terhadap respons biologis yang diamati.'}</p>
    <ul>
      <li><b>Variabel Bebas:</b> Parameter perlakuan yang diubah pada simulator (suhu, pH, konsentrasi, atau jenis spesimen).</li>
      <li><b>Variabel Terikat:</b> Laju reaksi / perubahan fisiologis / struktur morfologi yang terukur.</li>
      <li><b>Variabel Kontrol:</b> Kondisi lingkungan standar lainnya yang dijaga tetap.</li>
    </ul>
    <h4>III. Alat, Bahan & Metode Praktikum</h4>
    <p>${method}</p>
    <h4>IV. Data Hasil Pengamatan Terukur</h4>
    <table>
      <thead><tr><th>No</th><th>Objek / Praktikum</th><th>Rumusan</th><th>Data Hasil Terukur</th><th>Tanggal</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <h4>V. Analisis Data & Pembahasan</h4>
    <p>${discuss}</p>
    <h4>VI. Kesimpulan</h4>
    <p>${conc}</p>
    <h4>VII. Daftar Pustaka</h4>
    <p>${ref}</p>
  `;
}

function exportReportPDF() {
  renderReportPreview();
  window.print();
}

// ================= WEBCAM GESTURE (MEDIAPIPE HANDS) =================
let camVisible = true;
function toggleWebcamWidget() {
  camVisible = !camVisible;
  document.getElementById('cam-widget').classList.toggle('hidden', !camVisible);
  document.getElementById('btn-cam-toggle').textContent = camVisible ? '📷 Kamera Gestur: Aktif' : '📷 Kamera Gestur: Sembunyi';
}

(function initWebcamHands() {
  const videoEl = document.getElementById('webcam');
  const overlayEl = document.getElementById('cam_overlay');
  if (!videoEl || !overlayEl || typeof Hands === 'undefined') return;
  const octx = overlayEl.getContext('2d');

  try {
    const hands = new Hands({ locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}` });
    hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.6, minTrackingConfidence: 0.6 });
    hands.onResults(res => {
      octx.clearRect(0, 0, overlayEl.width, overlayEl.height);
      if (res.multiHandLandmarks && res.multiHandLandmarks.length) {
        document.getElementById('cam-status').style.display = 'none';
        const lm = res.multiHandLandmarks[0];
        if (typeof drawConnectors === 'function') {
          drawConnectors(octx, lm, HAND_CONNECTIONS, { color: '#34d399', lineWidth: 2 });
        }
        const dx = lm[4].x - lm[8].x;
        const dy = lm[4].y - lm[8].y;
        const isPinching = Math.hypot(dx, dy) < 0.055;
        const tiltAngle = Math.abs(lm[5].y - lm[17].y);

        if (currentView === 'viewer3d') {
          v3dState.rotY = (0.5 - lm[9].x) * 4.5;
          v3dState.rotX = (lm[9].y - 0.5) * 3.0;
          if (isPinching) set3DProp('explode', Math.min(1, v3dState.explode + 0.03));
        } else if (currentView === 'simulator' && LAB_MODULES[currentSimKey]?.onHandInput) {
          LAB_MODULES[currentSimKey].onHandInput({ isPinching, tiltAngle });
        }
      }
    });

    if (typeof Camera !== 'undefined') {
      const camera = new Camera(videoEl, {
        onFrame: async () => { await hands.send({ image: videoEl }); },
        width: 150,
        height: 115
      });
      camera.start().catch(() => {});
    }
  } catch (err) {}
})();

// ================= MAIN ANIMATION LOOP =================
let lastFrameTime = performance.now();
function mainLoop(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  if (currentView === 'viewer3d') {
    draw3DViewer(dt);
  } else if (currentView === 'simulator') {
    const canvas = document.getElementById('labCanvas');
    const mod = LAB_MODULES[currentSimKey];
    if (canvas && mod) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      simElapsed += dt * simTimeScale;
      document.getElementById('sim-time-display').textContent = `⏱️ ${simElapsed.toFixed(1)}s`;
      const res = mod.update(dt * simTimeScale, ctx, canvas.width, canvas.height);
      if (res) {
        document.getElementById('m1-val').textContent = res.m1;
        document.getElementById('m2-val').textContent = res.m2;
        document.getElementById('m3-val').textContent = res.m3;
        document.getElementById('m4-val').textContent = res.m4;
        document.getElementById('fb-title').textContent = res.title;
        document.getElementById('fb-desc').textContent = res.desc;
        if (simTimeScale > 0) {
          simChartHistory.push(res.chartVal || 0);
          if (simChartHistory.length > 120) simChartHistory.shift();
          drawSimChart();
        }
      }
    }
  }
  requestAnimationFrame(mainLoop);
}

/* ================= BIOCASE INVESTIGATION (2 KOLOM, 10 KASUS) ================= */
let caseProgress = { answered: 0, correct: 0 };

function loadBioCase(index) {
  const idx = parseInt(index) || 0;
  const c = (typeof BIO_CASES !== 'undefined' && BIO_CASES[idx]) ? BIO_CASES[idx] : null;
  const host = document.getElementById('case-container');
  if (!c || !host) return;

  caseProgress = { answered: 0, correct: 0 };
  const totalQ = (c.questions || []).length;

  const dataHtml = (c.data || []).map(d => `<li style="margin-bottom:5px;font-size:0.84rem;color:#cbd5e1;">${d}</li>`).join('');
  const qHtml = (c.questions || []).map((q, qi) => `
    <div style="margin-bottom:14px;">
      <div style="font-weight:700;font-size:0.88rem;margin-bottom:7px;color:#f8fafc;">${qi + 1}. ${q.q}</div>
      ${q.opts.map((opt, oi) => `
        <button class="case-opt-btn" onclick="answerBioCase(${idx}, ${qi}, ${oi}, this)">${opt}</button>
      `).join('')}
      <div id="case-exp-${qi}" style="display:none;margin-top:6px;padding:8px 10px;border-radius:8px;background:rgba(16,185,129,0.12);border-left:3px solid #10b981;font-size:0.81rem;color:#d1fae5;"></div>
    </div>
  `).join('');

  host.innerHTML = `
    <div class="case-card">
      <div style="font-size:0.74rem;font-weight:700;color:#38bdf8;margin-bottom:4px;">${c.chapter || 'Studi Kasus Ilmiah'}</div>
      <h3 style="margin:0 0 8px;color:#34d399;">${c.title}</h3>
      <p style="font-size:0.87rem;line-height:1.55;margin-bottom:12px;color:#e2e8f0;">${c.scenario}</p>
      <div style="background:rgba(2,6,23,0.55);border:1px solid rgba(56,189,248,0.25);border-radius:8px;padding:10px;">
        <div style="font-size:0.78rem;font-weight:700;color:#fbbf24;margin-bottom:6px;">📊 Data Hasil Pengamatan / Lab:</div>
        <ul style="padding-left:18px;margin:0;">${dataHtml}</ul>
      </div>
    </div>
    <div class="case-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h4 style="margin:0;color:#38bdf8;">❓ Analisis & Pertanyaan</h4>
        <span id="case-score-badge" style="font-size:0.8rem;font-weight:700;color:#fbbf24;">Skor: 0 / ${totalQ}</span>
      </div>
      ${qHtml}
    </div>
  `;
}

function answerBioCase(caseIdx, qIdx, optIdx, btn) {
  const c = BIO_CASES[caseIdx];
  const q = c.questions[qIdx];
  const parent = btn.parentElement;
  if (parent.dataset.done) return;
  parent.dataset.done = '1';

  caseProgress.answered++;
  const buttons = parent.querySelectorAll('.case-opt-btn');
  if (optIdx === q.ans) {
    btn.classList.add('correct');
    caseProgress.correct++;
  } else {
    btn.classList.add('wrong');
    if (buttons[q.ans]) buttons[q.ans].classList.add('correct');
  }

  const exp = document.getElementById(`case-exp-${qIdx}`);
  if (exp) {
    exp.style.display = 'block';
    exp.innerHTML = `<b>Pembahasan:</b> ${q.exp}`;
  }
  const badge = document.getElementById('case-score-badge');
  if (badge) badge.textContent = `Skor: ${caseProgress.correct} / ${c.questions.length}`;
}

// ================= BOOTSTRAP =================
populateSimDropdown('all');
switchSimModule('fermentation');
saveNotesStorage();
resetGrowthSim();
loadBioCase(0);
requestAnimationFrame(mainLoop);
