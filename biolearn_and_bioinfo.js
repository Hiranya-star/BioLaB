/* ================= BIOLEARN, BIOINFO, HISTOLOGI, TAKSONOMI, EKOSISTEM & ANATOMI ================= */

const BIOLEARN_MODULES = [
  { ch: 'Bab 1', title: 'Metabolisme & Bioteknologi', desc: 'Fermentasi alkohol, asam laktat, dan peran enzim katalase.', target: 'simulator', topic: 'fermentation' },
  { ch: 'Bab 2', title: 'Virus & Replikasi Litik/Lisogenik', desc: 'Struktur bakteriofag T4, tahapan siklus litik, dan lisogenik lengkap dengan profag & induksi UV.', target: 'simulator', topic: 'virus' },
  { ch: 'Bab 2', title: 'Bakteri, Gram & Fungi', desc: 'Perbedaan dinding peptidoglikan Gram +/-, pewarnaan Gram, Archaea, serta antibiosis jamur.', target: 'simulator', topic: 'bacteria' },
  { ch: 'Bab 3', title: 'Struktur Sel & Transpor Membran', desc: 'Organel sel hewan-tumbuhan, osmosis, difusi, dan plasmolisis.', target: 'cellexplorer' },
  { ch: 'Bab 4', title: 'Sistem Organ & Fisiologi Manusia', desc: 'Jantung 4 ruang, nefron ginjal, paru-alveolus, saraf, dan sistem pencernaan.', target: 'anatomy3d' },
  { ch: 'Bab 5', title: 'Genetika, DNA & Ekosistem', desc: 'Heliks ganda, transkripsi-translasi, dinamika populasi & suksesi.', target: 'dnaexplorer' }
];

function openBioLearnTarget(target, topic = '') {
  if (target === 'simulator' && topic) {
    if (typeof window.openSimTopic === 'function') {
      window.openSimTopic(topic);
      return;
    }
    if (typeof navigateTo === 'function') navigateTo('simulator');
    setTimeout(() => {
      if (typeof window.selectLabModule === 'function') {
        window.selectLabModule(topic);
        return;
      }
      if (typeof window.loadLabModule === 'function') {
        window.loadLabModule(topic);
        return;
      }
      // Fallback: cari tombol / dropdown modul di halaman simulator
      const btn = document.querySelector(`#view-simulator [data-module="${topic}"], #view-simulator [onclick*="'${topic}'"], #module-select option[value="${topic}"]`);
      if (btn) {
        if (btn.tagName === 'OPTION' && btn.parentElement) {
          btn.parentElement.value = topic;
          btn.parentElement.dispatchEvent(new Event('change'));
        } else {
          btn.click();
        }
        return;
      }
      if (typeof LAB_MODULES !== 'undefined' && LAB_MODULES[topic]) {
        if (typeof window.currentModuleKey !== 'undefined') window.currentModuleKey = topic;
        if (typeof window.activeModule !== 'undefined') window.activeModule = topic;
        if (typeof LAB_MODULES[topic].init === 'function') LAB_MODULES[topic].init();
      }
    }, 60);
    return;
  }
  if (typeof navigateTo === 'function') navigateTo(target);
}

function initBioLearn(filterCh = 'Semua') {
  const filtersHost = document.getElementById('biolearn-filters');
  const grid = document.getElementById('biolearn-grid');
  if (!grid) return;

  const chapters = ['Semua', 'Bab 1', 'Bab 2', 'Bab 3', 'Bab 4', 'Bab 5'];
  if (filtersHost) {
    filtersHost.innerHTML = chapters.map(ch =>
      `<button class="filter-chip ${ch === filterCh ? 'active' : ''}" onclick="initBioLearn('${ch}')">${ch}</button>`
    ).join('');
  }

  const items = filterCh === 'Semua' ? BIOLEARN_MODULES : BIOLEARN_MODULES.filter(m => m.ch === filterCh);
  grid.innerHTML = items.map(m => `
    <div class="panel-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
      <div>
        <span style="font-size:0.72rem;font-weight:700;color:#38bdf8;letter-spacing:0.5px;">${m.ch.toUpperCase()}</span>
        <h3 style="margin:4px 0 6px;font-size:1.02rem;">${m.title}</h3>
        <p style="font-size:0.84rem;color:#cbd5e1;line-height:1.5;">${m.desc}</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="ui-btn green-active" onclick="openBioLearnTarget('${m.target}', '${m.topic || ''}')">🚀 ${m.topic === 'virus' ? 'Buka Simulasi Virus' : 'Buka Simulasi'}</button>
        ${m.topic === 'bacteria' ? `<button class="ui-btn" onclick="openBioLearnTarget('growth', '')">📈 Kurva Pertumbuhan</button>` : ''}
      </div>
    </div>
  `).join('');
}

/* ---------- BIOPROCESS ANIMATION (5 ILUSTRASI KANVAS DETAIL) ---------- */
let bpTimer = null, bpPlaying = true, bpStage = 0, bpSpeed = 1, bpTick = 0;
const BP_STAGES = {
  mitosis: [
    ['Profase', 'Kromatin memadat menjadi kromosom berbentuk X, sentriol menuju kutub, membran inti menghilang.'],
    ['Metafase', 'Kromosom berjajar rapi di bidang ekuator sel yang ditambatkan oleh benang spindel.'],
    ['Anafase', 'Kromatid saudara terpisah dan ditarik ke kutub berlawanan oleh benang spindel.'],
    ['Telofase & Sitokinesis', 'Dua nukleus baru terbentuk dan sitoplasma membelah menghasilkan 2 sel identik (2n).']
  ],
  meiosis: [
    ['Profase I (Pindah Silang)', 'Kromosom homolog berpasangan membentuk tetrad & terjadi pertukaran segmen (crossing over).'],
    ['Anafase I', 'Kromosom homolog terpisah menuju kutub berbeda (reduksi jumlah kromosom).'],
    ['Metafase II', 'Kromosom haploid berjajar di bidang ekuator kedua sel anakan.'],
    ['Telofase II', 'Terbentuk 4 sel gamet haploid (n) yang unik secara genetik.']
  ],
  photosynthesis: [
    ['Penangkapan Cahaya', 'Klorofil di membran tilakoid (grana) menyerap foton cahaya matahari.'],
    ['Fotolisis Air', 'Molekul H₂O dipecah menjadi ion H⁺, elektron, dan gas oksigen (O₂).'],
    ['Pembentukan ATP & NADPH', 'Aliran elektron menghasilkan energi kimia (ATP & NADPH) di membran tilakoid.'],
    ['Siklus Calvin (Stroma)', 'CO₂ difiksasi menjadi glukosa (C₆H₁₂O₆) menggunakan energi ATP & NADPH.']
  ],
  protein: [
    ['Inisiasi Transkripsi', 'Enzim RNA polimerase membuka heliks ganda DNA di dalam nukleus.'],
    ['Pemanjangan mRNA', 'Kodon mRNA terbentuk komplementer terhadap untai DNA cetakan (template).'],
    ['Translasi di Ribosom', 'tRNA membawa asam amino sesuai pasangan antikodon–kodon di ribosom.'],
    ['Rantai Polipeptida', 'Asam amino dirangkai ikatan peptida membentuk protein fungsional.']
  ],
  circulation: [
    ['Vena Kava → Serambi Kanan', 'Darah miskin O₂ dari seluruh tubuh masuk ke serambi kanan jantung.'],
    ['Bilik Kanan → Paru-paru', 'Darah dipompa lewat arteri pulmonalis untuk melepas CO₂ & mengikat O₂.'],
    ['Paru-paru → Serambi Kiri', 'Darah kaya O₂ kembali ke jantung lewat vena pulmonalis.'],
    ['Bilik Kiri → Aorta', 'Darah kaya O₂ dipompa dengan tekanan tinggi ke seluruh jaringan tubuh.']
  ]
};

function initBioProcess() {
  const sel = document.getElementById('bp-select');
  const spd = document.getElementById('bp-speed');
  const spdLbl = document.getElementById('bp-spd-lbl');
  const toggleBtn = document.getElementById('bp-toggle');
  const stepBtn = document.getElementById('bp-step');
  if (!sel) return;

  sel.onchange = () => { bpStage = 0; drawBioProcess(); };
  if (spd) spd.oninput = () => {
    bpSpeed = parseFloat(spd.value);
    if (spdLbl) spdLbl.textContent = bpSpeed.toFixed(1) + 'x';
  };
  if (toggleBtn) toggleBtn.onclick = () => { bpPlaying = !bpPlaying; };
  if (stepBtn) stepBtn.onclick = () => { bpStage = (bpStage + 1) % 4; drawBioProcess(); };

  if (bpTimer) clearInterval(bpTimer);
  bpTimer = setInterval(() => {
    if (!document.getElementById('view-bioprocess')?.classList.contains('active')) return;
    if (bpPlaying) {
      bpTick += bpSpeed;
      if (bpTick >= 28) { bpTick = 0; bpStage = (bpStage + 1) % 4; }
    }
    drawBioProcess();
  }, 90);
  drawBioProcess();
}

function drawBioProcess() {
  const cv = document.getElementById('bp-canvas');
  const sel = document.getElementById('bp-select');
  const info = document.getElementById('bp-info');
  if (!cv || !sel) return;
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height, key = sel.value;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, w, h);

  if (key === 'mitosis' || key === 'meiosis') {
    const count = key === 'meiosis' && bpStage === 3 ? 4 : (bpStage === 3 ? 2 : 1);
    for (let i = 0; i < count; i++) {
      const cx = count === 1 ? w / 2 : (w / (count + 1)) * (i + 1);
      const r = count === 4 ? 38 : (bpStage === 3 ? 52 : 76);

      ctx.beginPath();
      ctx.arc(cx, h / 2, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16,185,129,0.14)';
      ctx.fill();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      if (bpStage === 1 || bpStage === 2) {
        ctx.strokeStyle = 'rgba(148,163,184,0.45)';
        ctx.lineWidth = 1.2;
        [-22, 0, 22].forEach(dy => {
          ctx.beginPath();
          ctx.moveTo(cx - r + 6, h / 2);
          ctx.lineTo(cx, h / 2 + dy);
          ctx.lineTo(cx + r - 6, h / 2);
          ctx.stroke();
        });
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(cx - r + 2, h / 2 - 5, 6, 10);
        ctx.fillRect(cx + r - 8, h / 2 - 5, 6, 10);
      }

      const colors = ['#f43f5e', '#38bdf8', '#fbbf24'];
      colors.forEach((col, j) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        const dx = bpStage === 2 ? (j % 2 === 0 ? -34 : 34) : (bpStage === 1 ? 0 : (j - 1) * 16);
        const dy = bpStage === 1 ? (j - 1) * 24 : (j - 1) * 12;
        ctx.beginPath();
        ctx.moveTo(cx + dx - 7, h / 2 + dy - 9); ctx.lineTo(cx + dx + 7, h / 2 + dy + 9);
        ctx.moveTo(cx + dx + 7, h / 2 + dy - 9); ctx.lineTo(cx + dx - 7, h / 2 + dy + 9);
        ctx.stroke();
      });
    }
  } else if (key === 'photosynthesis') {
    ctx.beginPath(); ctx.ellipse(w / 2 + 12, h / 2 + 10, 142, 74, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(21,128,61,0.32)'; ctx.fill();
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3; ctx.stroke();

    for (let g = 0; g < 3; g++) {
      for (let s = 0; s < 5; s++) {
        ctx.fillStyle = bpStage <= 2 ? '#16a34a' : '#059669';
        ctx.strokeStyle = '#86efac'; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.roundRect(122 + g * 68, 108 + s * 9, 44, 7, 3); ctx.fill(); ctx.stroke();
      }
    }

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(62, 46, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(251,191,36,0.75)'; ctx.lineWidth = 2;
    for (let f = 0; f < 3; f++) {
      const fx = 84 + ((bpTick * 2 + f * 22) % 60);
      const fy = 62 + ((bpTick * 2 + f * 22) % 60) * 0.8;
      ctx.beginPath(); ctx.arc(fx, fy, 3.5, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(
      bpStage === 0 ? 'Penyerapan Foton di Tilakoid' :
      bpStage === 1 ? 'Fotolisis: 2H₂O → 4H⁺ + 4e⁻ + O₂↑' :
      bpStage === 2 ? 'Sintesis ATP & NADPH' :
      'Siklus Calvin (Stroma): CO₂ → C₆H₁₂O₆',
      w / 2, 224
    );
  } else if (key === 'protein') {
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(28, 134); ctx.lineTo(w - 28, 134); ctx.stroke();
    const rx = 86 + bpStage * 72;

    ctx.fillStyle = 'rgba(168,85,247,0.82)';
    ctx.beginPath(); ctx.ellipse(rx, 116, 44, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(126,34,206,0.85)';
    ctx.beginPath(); ctx.ellipse(rx, 148, 36, 14, 0, 0, Math.PI * 2); ctx.fill();

    const aaCols = ['#fbbf24', '#34d399', '#f43f5e', '#38bdf8'];
    for (let a = 0; a <= bpStage; a++) {
      ctx.fillStyle = aaCols[a % aaCols.length];
      ctx.beginPath(); ctx.arc(rx - a * 18, 76 - Math.sin(a) * 6, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1; ctx.stroke();
    }

    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Ribosom membaca kodon mRNA → merangkai asam amino', w / 2, 208);
  } else {
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(w / 2 - 42, h / 2, 58, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(w / 2 + 42, h / 2, 58, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();

    ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.roundRect(w / 2 - 46, 18, 92, 34, 14); ctx.fill();
    ctx.fillStyle = '#be123c'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.roundRect(w / 2 - 52, h - 52, 104, 34, 14); ctx.fill();

    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PARU-PARU', w / 2, 39);
    ctx.fillText('JANTUNG', w / 2, h / 2 + 4);
    ctx.fillText('SELURUH TUBUH', w / 2, h - 31);

    const ang = (bpTick / 28) * Math.PI * 2 + bpStage * 1.5;
    ctx.fillStyle = Math.cos(ang) >= 0 ? '#fca5a5' : '#93c5fd';
    ctx.beginPath(); ctx.arc(w / 2 + Math.cos(ang) * 76, h / 2 + Math.sin(ang) * 66, 7, 0, Math.PI * 2); ctx.fill();
  }

  const st = (BP_STAGES[key] || BP_STAGES.mitosis)[bpStage];
  if (info) info.innerHTML = `<h4 style="color:#34d399;margin-bottom:6px;">Tahap ${bpStage + 1}/4: ${st[0]}</h4><p style="font-size:0.86rem;line-height:1.5;">${st[1]}</p>`;
}

/* ---------- BIOCHALLENGE ---------- */
const CHALLENGES = [
  { diff: 'Easy', q: 'Organel tempat berlangsungnya respirasi seluler penghasil ATP adalah...', opts: ['Mitokondria', 'Ribosom', 'Lisosom'], ans: 0 },
  { diff: 'Easy', q: 'Basa nitrogen yang berpasangan dengan Adenin (A) pada DNA adalah...', opts: ['Sitosin', 'Timin', 'Guanin'], ans: 1 },
  { diff: 'Medium', q: 'Pada mitosis, kromosom berjajar di bidang ekuator terjadi pada fase...', opts: ['Profase', 'Metafase', 'Anafase'], ans: 1 },
  { diff: 'Medium', q: 'Jaringan otot jantung memiliki ciri khas berupa...', opts: ['Inti di tepi & lurik', 'Bercabang & diskus interkalaris', 'Polos & involunter'], ans: 1 },
  { diff: 'Hard', q: 'Pada grafik Lotka-Volterra, puncak populasi predator selalu...', opts: ['Mendahului puncak mangsa', 'Mengikuti puncak mangsa dengan jeda waktu', 'Selalu konstan'], ans: 1 },
  { diff: 'Hard', q: 'Jika %GC sebuah sekuens DNA adalah 60%, maka persentase basa Adenin (A) adalah...', opts: ['20%', '30%', '40%'], ans: 0 }
];
let chScore = 0;

function initBioChallenge() {
  const diffSel = document.getElementById('ch-diff');
  if (diffSel) diffSel.onchange = renderBioChallenge;
  renderBioChallenge();
}

function renderBioChallenge() {
  const list = document.getElementById('ch-list');
  const diff = document.getElementById('ch-diff')?.value || 'ALL';
  if (!list) return;
  const filtered = diff === 'ALL' ? CHALLENGES : CHALLENGES.filter(c => c.diff === diff);
  list.innerHTML = filtered.map((c, idx) => `
    <div class="panel-card" style="margin-bottom:10px;">
      <div style="font-size:0.75rem;color:#fbbf24;font-weight:700;">${c.diff}</div>
      <div style="margin:5px 0 8px;font-weight:600;">${idx + 1}. ${c.q}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${c.opts.map((o, oi) => `<button class="ui-btn" onclick="checkBioChallenge(this, ${oi === c.ans})">${o}</button>`).join('')}
      </div>
    </div>
  `).join('');
}

function checkBioChallenge(btn, isRight) {
  if (btn.parentElement.dataset.answered) return;
  btn.parentElement.dataset.answered = '1';
  if (isRight) {
    btn.classList.add('green-active');
    chScore += 10;
  } else {
    btn.style.background = '#e11d48';
    btn.style.color = '#fff';
  }
  const sc = document.getElementById('ch-score');
  if (sc) sc.textContent = chScore;
}

/* ---------- TAXONOMY EXPLORER (10 SPESIES + SEARCH + KLADOGRAM) ---------- */
const TAX_SPECIES = [
  { name: 'Homo sapiens (Manusia)', domain: 'Eukarya', kingdom: 'Animalia', phylum: 'Chordata', class: 'Mammalia', order: 'Primates', family: 'Hominidae', genus: 'Homo' },
  { name: 'Pan troglodytes (Simpanse)', domain: 'Eukarya', kingdom: 'Animalia', phylum: 'Chordata', class: 'Mammalia', order: 'Primates', family: 'Hominidae', genus: 'Pan' },
  { name: 'Panthera leo (Singa)', domain: 'Eukarya', kingdom: 'Animalia', phylum: 'Chordata', class: 'Mammalia', order: 'Carnivora', family: 'Felidae', genus: 'Panthera' },
  { name: 'Panthera tigris (Harimau)', domain: 'Eukarya', kingdom: 'Animalia', phylum: 'Chordata', class: 'Mammalia', order: 'Carnivora', family: 'Felidae', genus: 'Panthera' },
  { name: 'Felis catus (Kucing)', domain: 'Eukarya', kingdom: 'Animalia', phylum: 'Chordata', class: 'Mammalia', order: 'Carnivora', family: 'Felidae', genus: 'Felis' },
  { name: 'Gallus gallus (Ayam)', domain: 'Eukarya', kingdom: 'Animalia', phylum: 'Chordata', class: 'Aves', order: 'Galliformes', family: 'Phasianidae', genus: 'Gallus' },
  { name: 'Zea mays (Jagung)', domain: 'Eukarya', kingdom: 'Plantae', phylum: 'Tracheophyta', class: 'Liliopsida', order: 'Poales', family: 'Poaceae', genus: 'Zea' },
  { name: 'Oryza sativa (Padi)', domain: 'Eukarya', kingdom: 'Plantae', phylum: 'Tracheophyta', class: 'Liliopsida', order: 'Poales', family: 'Poaceae', genus: 'Oryza' },
  { name: 'Rhizopus oryzae (Jamur Tempe)', domain: 'Eukarya', kingdom: 'Fungi', phylum: 'Zygomycota', class: 'Zygomycetes', order: 'Mucorales', family: 'Mucoraceae', genus: 'Rhizopus' },
  { name: 'Escherichia coli', domain: 'Bacteria', kingdom: 'Monera', phylum: 'Proteobacteria', class: 'Gammaproteobacteria', order: 'Enterobacterales', family: 'Enterobacteriaceae', genus: 'Escherichia' }
];

function initTaxonomy() {
  filterTaxonomyList('');
}

function filterTaxonomyList(q = '') {
  const s1 = document.getElementById('tax-s1');
  const s2 = document.getElementById('tax-s2');
  if (!s1 || !s2) return;
  const term = q.trim().toLowerCase();
  const list = TAX_SPECIES.filter(s => !term || JSON.stringify(s).toLowerCase().includes(term));
  const useList = list.length ? list : TAX_SPECIES;
  s1.innerHTML = useList.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
  s2.innerHTML = useList.map((s, i) => `<option value="${s.name}" ${i === (useList.length > 1 ? 1 : 0) ? 'selected' : ''}>${s.name}</option>`).join('');
  s1.onchange = renderTaxonomyCompare;
  s2.onchange = renderTaxonomyCompare;
  renderTaxonomyCompare();
}

function renderTaxonomyCompare() {
  const out = document.getElementById('tax-out');
  const aName = document.getElementById('tax-s1')?.value;
  const bName = document.getElementById('tax-s2')?.value;
  const a = TAX_SPECIES.find(x => x.name === aName) || TAX_SPECIES[0];
  const b = TAX_SPECIES.find(x => x.name === bName) || TAX_SPECIES[1];
  if (!out) return;

  const ranks = ['domain', 'kingdom', 'phylum', 'class', 'order', 'family', 'genus'];
  let same = 0;
  const rows = ranks.map(r => {
    const match = a[r] === b[r];
    if (match) same++;
    return `<tr style="${match ? 'background:rgba(16,185,129,0.14);' : ''}"><td style="padding:6px;text-transform:capitalize;font-weight:700;">${r}</td><td style="padding:6px;">${a[r]}</td><td style="padding:6px;">${b[r]}</td><td style="padding:6px;">${match ? '✅ Sama' : '❌ Berbeda'}</td></tr>`;
  }).join('');
  const pct = Math.round((same / ranks.length) * 100);

  out.innerHTML = `
    <div style="margin-bottom:8px;font-size:0.9rem;">Tingkat Kemiripan Taksonomi: <strong style="color:#34d399;">${pct}% (${same}/7 tingkat sama)</strong></div>
    <table class="data-table" style="width:100%;margin-bottom:10px;">
      <thead><tr><th>Tingkat Takson</th><th>${a.name}</th><th>${b.name}</th><th>Status</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <pre style="background:#090d16;padding:10px;border-radius:8px;color:#38bdf8;font-size:0.8rem;">Kladogram Kesamaan (${pct}%):
   ┌── ${a.name}
───┤ (${same} takson identik)
   └── ${b.name}</pre>
  `;
}

/* ---------- BIOINFO ---------- */
function initBioinfo() {
  const inp = document.getElementById('dna-input');
  if (!inp) return;
  const run = () => {
    const seq = (inp.value || '').toUpperCase().replace(/[^ATGC]/g, '');
    const comp = { A: 'T', T: 'A', G: 'C', C: 'G' };
    const rna = { A: 'U', T: 'A', G: 'C', C: 'G' };
    const gc = seq.length ? Math.round(((seq.match(/[GC]/g) || []).length / seq.length) * 100) : 0;
    const mrna = seq.split('').map(b => rna[b]).join('');
    const out = document.getElementById('dna-result');
    if (out) {
      out.innerHTML = `
        <div><b>Panjang:</b> ${seq.length} bp | <b>Kadar GC:</b> <span style="color:#34d399;">${gc}%</span></div>
        <div><b>Komplemen DNA (5'→3'):</b> <code>${seq.split('').map(b => comp[b]).join('') || '-'}</code></div>
        <div><b>mRNA:</b> <code style="color:#38bdf8;">${mrna || '-'}</code></div>
      `;
    }
  };
  inp.oninput = run;
  run();
}

/* ---------- HUMAN ANATOMY EXPLORER (5 SISTEM REALISTIS + SOROT BAGIAN) ---------- */
const ANAT_DATA = {
  jantung: {
    title: 'Jantung & Sistem Peredaran Darah',
    parts: [
      ['Serambi Kanan', 'Menerima darah miskin O₂ dari seluruh tubuh melalui vena kava superior dan inferior.'],
      ['Bilik Kiri', 'Memiliki dinding otot miokardium paling tebal (~3× bilik kanan) untuk memompa darah bertekanan tinggi ke aorta.'],
      ['Katup Trikuspid & Bikuspid', 'Membuka dan menutup sinkron dengan denyut jantung guna mencegah aliran balik darah dari bilik ke serambi.'],
      ['Aorta & Arteri Pulmonalis', 'Aorta menyebarkan darah kaya O₂ ke seluruh tubuh; arteri pulmonalis membawa darah miskin O₂ ke paru-paru.']
    ]
  },
  ginjal: {
    title: 'Ginjal & Nefron (Sistem Ekskresi)',
    parts: [
      ['Glomerulus & Kapsula Bowman', 'Tahap 1 (Filtrasi): menyaring darah bertekanan menghasilkan urine primer (air, glukosa, asam amino, urea; tanpa protein besar/sel darah).'],
      ['Tubulus Proksimal', 'Tahap 2 (Reabsorpsi): menyerap kembali 100% glukosa, asam amino, serta sebagian besar air & ion penting ke pembuluh kapiler.'],
      ['Lengkung Henle', 'Memekatkan urine melalui reabsorpsi air di lengan turun dan pemompaan garam NaCl di lengan naik.'],
      ['Tubulus Distal & Kolektivus', 'Tahap 3 (Augmentasi): mensekresikan zat sisa (H⁺, K⁺, kreatinin, amonia) membentuk urine sesungguhnya menuju pelvis & ureter.'],
      ['Makro Ginjal (Korteks–Medula–Pelvis)', 'Korteks mengandung jutaan badan Malpighi; piramida medula menampung lengkung Henle; pelvis menampung urine sebelum keluar lewat ureter.']
    ]
  },
  paru: {
    title: 'Paru-paru & Alveolus (Sistem Pernapasan)',
    parts: [
      ['Trakea & Bronkus', 'Saluran udara berlapis silia penghalau debu dan diperkuat cincin tulang rawan hialin berbentuk huruf C agar tidak kempis.'],
      ['Lobus Paru & Bronkiolus', 'Paru kanan memiliki 3 lobus dan paru kiri 2 lobus (dengan lekuk jantung). Bronkiolus bercabang halus hingga ke alveolus.'],
      ['Alveolus (Difusi Gas)', 'Kantung udara berdinding sangat tipis (selapis epitel pipih) tempat difusi O₂ masuk ke kapiler darah dan CO₂ keluar.'],
      ['Otot Diafragma', 'Saat kontraksi diafragma mendatar (rongga dada membesar → inspirasi); saat relaksasi melengkung ke atas (ekspirasi).']
    ]
  },
  saraf: {
    title: 'Otak & Neuron Multipolar (Sistem Saraf)',
    parts: [
      ['Otak Besar (Serebrum)', 'Lapisan korteks berlipat (girus/sulkus) sebagai pusat kesadaran, memori, bahasa, penalaran, dan gerak sadar.'],
      ['Otak Kecil (Serebelum)', 'Mengatur keseimbangan tubuh, postur, dan koordinasi halus gerakan otot.'],
      ['Dendrit & Badan Sel (Soma)', 'Dendrit menerima rangsangan dari neuron lain; badan sel mengolah impuls serta mengandung nukleus.'],
      ['Akson, Mielin & Nodus Ranvier', 'Selubung mielin (sel Schwann) mengisolasi akson sehingga impuls listrik melompat cepat antar nodus Ranvier (konduksi saltatori).']
    ]
  },
  pencernaan: {
    title: 'Sistem Pencernaan Manusia & Penyerapan Vili',
    parts: [
      ['Esofagus (Gerak Peristaltik)', 'Otot polos dinding kerongkongan berkontraksi berirama mendorong bolus makanan menuju lambung.'],
      ['Lambung (HCl & Pepsin)', 'Otot dinding lambung mengaduk makanan secara mekanis; asam HCl membunuh kuman & mengaktifkan pepsinogen menjadi pepsin pemecah protein.'],
      ['Hati, Empedu & Pankreas', 'Hati menghasilkan empedu (disimpan di kantong empedu hijau) untuk mengemulsi lemak; pankreas menyekresi amilase, lipase, dan tripsin.'],
      ['Usus Halus & Vili', 'Duodenum, jejunum, dan ileum: jutaan vili & mikrovili memperluas permukaan penyerapan glukosa, asam amino (kapiler), dan asam lemak (lakteal).'],
      ['Usus Besar (Kolon)', 'Kolon asendens–transversum–desendens menyerap sisa air & mineral serta dibantu bakteri E. coli pembentuk vitamin K sebelum dibuang lewat rektum.']
    ]
  }
};

let anatTimer = null;
let anatSelectedPart = 0;
let anatPlaying = true;

function initAnatomy3D() {
  const sel = document.getElementById('anat-sel');
  if (!sel) return;
  const render = () => {
    const key = sel.value || 'jantung';
    const d = ANAT_DATA[key] || ANAT_DATA.jantung;
    anatSelectedPart = 0;
    const out = document.getElementById('anat-out');
    if (!out) return;
    out.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap;">
        <h4 style="color:#38bdf8;margin:0;">${d.title}</h4>
        <button class="ui-btn" onclick="anatPlaying=!anatPlaying; this.textContent=anatPlaying?'⏸ Jeda Animasi':'▶ Putar Animasi'">⏸ Jeda Animasi</button>
      </div>
      <canvas id="anat-canvas" width="560" height="270" style="width:100%;max-width:580px;background:#090d16;border:1px solid rgba(56,189,248,0.32);border-radius:10px;margin-bottom:10px;display:block;"></canvas>
      <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px;">
        ${d.parts.map((p, i) => `<button class="ui-btn ${i===0?'active':''}" onclick="showAnatPart('${key}', ${i}, this)">📍 ${p[0]}</button>`).join('')}
      </div>
      <div id="anat-part-desc" class="info-card" style="border-left:4px solid #34d399;"><b>${d.parts[0][0]}:</b> ${d.parts[0][1]}</div>
    `;
    if (anatTimer) clearInterval(anatTimer);
    drawAnatomyCanvas(key);
    anatTimer = setInterval(() => {
      if (!document.getElementById('anat-canvas')) { clearInterval(anatTimer); return; }
      drawAnatomyCanvas(key);
    }, 55);
  };
  sel.onchange = render;
  render();
}

function showAnatPart(key, idx, btn) {
  anatSelectedPart = idx;
  btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const p = ANAT_DATA[key].parts[idx];
  const box = document.getElementById('anat-part-desc');
  if (box) box.innerHTML = `<b>${p[0]}:</b> ${p[1]}`;
  drawAnatomyCanvas(key);
}

let anatTimeAcc = 0;
function drawAnatomyCanvas(key) {
  const cv = document.getElementById('anat-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  if (anatPlaying) anatTimeAcc += 0.055;
  const t = anatTimeAcc;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, w, h);

  const glowHighlight = (x, y, rx, ry) => {
    ctx.save();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  };

  if (key === 'jantung') {
    const cx = 172, cy = 148;
    const beatWave = Math.pow(Math.max(0, Math.sin(t * 2.8)), 6);
    const beat = 1 + beatWave * 0.075;

    ctx.save(); ctx.translate(cx, cy); ctx.scale(beat, beat);
    // Vena kava superior & inferior (biru)
    ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-40, -28); ctx.lineTo(-42, -96); ctx.moveTo(-40, 22); ctx.lineTo(-42, 86); ctx.stroke();
    // Arteri pulmonalis (ungu-biru)
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(-4, -30); ctx.lineTo(-4, -68); ctx.lineTo(-56, -74); ctx.moveTo(-4, -68); ctx.lineTo(54, -74); ctx.stroke();
    // Lengkung Aorta (merah + 3 cabang)
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(10, -26); ctx.bezierCurveTo(10, -96, 54, -96, 56, -24); ctx.stroke();
    ctx.lineWidth = 7;
    [22, 34, 46].forEach(bx => { ctx.beginPath(); ctx.moveTo(bx, -84); ctx.lineTo(bx + 2, -104); ctx.stroke(); });

    // Otot jantung asimetris (miokardium bilik kiri tebal)
    ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#fecaca'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-54, -28);
    ctx.bezierCurveTo(-78, 8, -62, 66, 18, 92);
    ctx.bezierCurveTo(78, 66, 76, -16, 40, -34);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // 4 ruang jantung (penampang)
    ctx.fillStyle = 'rgba(30,64,175,0.8)';
    ctx.beginPath(); ctx.roundRect(-48, -24, 38, 30, 8); ctx.fill(); // Serambi Kanan
    ctx.beginPath(); ctx.moveTo(-48, 12); ctx.lineTo(-6, 12); ctx.lineTo(-2, 66); ctx.quadraticCurveTo(-38, 56, -48, 12); ctx.fill(); // Bilik Kanan

    ctx.fillStyle = 'rgba(220,38,38,0.85)';
    ctx.beginPath(); ctx.roundRect(6, -24, 34, 28, 8); ctx.fill(); // Serambi Kiri
    ctx.beginPath(); ctx.moveTo(6, 12); ctx.lineTo(42, 12); ctx.quadraticCurveTo(44, 58, 14, 72); ctx.closePath(); ctx.fill(); // Bilik Kiri (dinding luar lebih tebal)

    // Katup trikuspid & bikuspid berkedip membuka
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3;
    const flap = beatWave * 7;
    ctx.beginPath(); ctx.moveTo(-42, 9); ctx.lineTo(-22, 10 + flap); ctx.moveTo(10, 9); ctx.lineTo(28, 10 + flap); ctx.stroke();

    // Partikel darah mengalir
    const p1 = (t * 0.7) % 1;
    ctx.fillStyle = '#93c5fd'; ctx.beginPath(); ctx.arc(-40, -82 + p1 * 90, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fca5a5'; ctx.beginPath(); ctx.arc(24, 48 - p1 * 115, 4, 0, Math.PI * 2); ctx.fill();

    if (anatSelectedPart === 0) glowHighlight(-29, -9, 25, 21);
    if (anatSelectedPart === 1) glowHighlight(26, 42, 26, 36);
    if (anatSelectedPart === 2) glowHighlight(-6, 10, 44, 14);
    if (anatSelectedPart === 3) glowHighlight(26, -66, 48, 28);
    ctx.restore();

    // Panel kanan: Gelombang EKG P-Q-R-S-T sinkron
    ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.strokeStyle = 'rgba(56,189,248,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(318, 24, 224, 218, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ELEKTROKARDIOGRAM (EKG)', 430, 48);
    ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let x = 0; x < 194; x += 2) {
      const ph = ((x / 65) + t * 0.45) % 1;
      let y = 128;
      if (ph > 0.12 && ph < 0.22) y -= Math.sin((ph - 0.12) * Math.PI * 10) * 10;
      else if (ph > 0.30 && ph < 0.34) y += 10;
      else if (ph >= 0.34 && ph < 0.39) y -= 44;
      else if (ph >= 0.39 && ph < 0.44) y += 16;
      else if (ph > 0.56 && ph < 0.72) y -= Math.sin((ph - 0.56) * Math.PI * 6.25) * 13;
      if (x === 0) ctx.moveTo(333 + x, y); else ctx.lineTo(333 + x, y);
    }
    ctx.stroke();

    ctx.textAlign = 'left'; ctx.font = '10px sans-serif';
    ctx.fillStyle = '#93c5fd'; ctx.fillText('■ Darah Miskin O₂ (Vena Kava → Paru)', 334, 198);
    ctx.fillStyle = '#fca5a5'; ctx.fillText('■ Darah Kaya O₂ (Paru → Aorta)', 334, 216);
  }
  else if (key === 'ginjal') {
    // Penampang Makro Ginjal (kiri)
    const kx = 112, ky = 136;
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(kx + 28, ky - 14); ctx.lineTo(kx + 84, ky - 22); ctx.stroke(); // Arteri renalis
    ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(kx + 28, ky + 6); ctx.lineTo(kx + 84, ky + 14); ctx.stroke(); // Vena renalis
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(kx + 28, ky + 20); ctx.quadraticCurveTo(kx + 66, ky + 56, kx + 52, 250); ctx.stroke(); // Ureter

    // Bentuk kacang ginjal (kapsul & korteks)
    ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = '#fdba74'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(kx + 26, ky - 26);
    ctx.bezierCurveTo(kx + 38, ky - 104, kx - 58, ky - 96, kx - 56, ky);
    ctx.bezierCurveTo(kx - 58, ky + 96, kx + 38, ky + 104, kx + 26, ky + 26);
    ctx.quadraticCurveTo(kx + 12, ky, kx + 26, ky - 26);
    ctx.fill(); ctx.stroke();

    // Piramida medula (5 buah)
    ctx.fillStyle = '#b45309';
    [-1.1, -0.55, 0, 0.55, 1.1].forEach(ang => {
      ctx.save(); ctx.translate(kx - 8, ky); ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(-42, -16); ctx.lineTo(-42, 16); ctx.lineTo(-4, 8); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
    // Pelvis renalis
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath(); ctx.ellipse(kx + 12, ky + 6, 18, 26, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('GINJAL (MAKRO)', kx - 4, 248);
    if (anatSelectedPart === 4) glowHighlight(kx - 8, ky, 58, 86);

    // Garis zoom ke panel kanan (Nefron)
    ctx.strokeStyle = 'rgba(148,163,184,0.45)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(kx - 16, ky - 62); ctx.lineTo(234, 28); ctx.moveTo(kx - 16, ky - 20); ctx.lineTo(234, 244); ctx.stroke();
    ctx.setLineDash([]);

    // Panel Kanan: Nefron Lengkap
    ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.strokeStyle = 'rgba(56,189,248,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(234, 18, 308, 232, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ZOOM NEFRON: FILTRASI → REABSORPSI → AUGMENTASI', 388, 36);

    // Arteriol aferen → Glomerulus → Arteriol eferen
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(246, 86); ctx.lineTo(276, 86); ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(286, 86, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(282, 82, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(290, 90, 7, 0, Math.PI * 2); ctx.stroke();
    // Kapsula Bowman
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(286, 86, 21, -Math.PI * 0.65, Math.PI * 0.72, false); ctx.stroke();

    // Tubulus Proksimal (berliku)
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(306, 80); ctx.lineTo(324, 66); ctx.lineTo(342, 92); ctx.lineTo(360, 70); ctx.lineTo(376, 98);
    // Lengkung Henle (turun & naik)
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineTo(376, 206); ctx.quadraticCurveTo(396, 224, 416, 206); ctx.lineTo(416, 98);
    // Tubulus Distal
    ctx.strokeStyle = '#818cf8';
    ctx.lineTo(436, 70); ctx.lineTo(458, 92); ctx.lineTo(482, 74); ctx.lineTo(502, 86);
    ctx.stroke();
    // Tubulus Kolektivus vertikal
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(504, 60); ctx.lineTo(504, 226); ctx.stroke();

    // Animasi titik filtrat bergerak sepanjang nefron
    const prog = (t * 0.24) % 1;
    let fx = 286, fy = 86, fc = '#fef08a';
    if (prog < 0.25) { const p = prog / 0.25; fx = 306 + p * 70; fy = 82 + Math.sin(p * 12) * 12; fc = '#bae6fd'; }
    else if (prog < 0.58) { const p = (prog - 0.25) / 0.33; fx = p < 0.5 ? 376 : 416; fy = p < 0.5 ? 98 + p * 2 * 110 : 208 - (p - 0.5) * 2 * 110; fc = '#38bdf8'; }
    else if (prog < 0.8) { const p = (prog - 0.58) / 0.22; fx = 416 + p * 86; fy = 84 + Math.cos(p * 10) * 10; fc = '#fde047'; }
    else { const p = (prog - 0.8) / 0.2; fx = 504; fy = 86 + p * 138; fc = '#f59e0b'; }
    ctx.fillStyle = fc; ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#cbd5e1'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('1. Filtrasi', 286, 124);
    ctx.fillText('2. Reabsorpsi', 344, 56);
    ctx.fillText('Lengkung Henle', 396, 234);
    ctx.fillText('3. Augmentasi', 458, 56);
    ctx.fillText('Urine ↓', 504, 241);

    if (anatSelectedPart === 0) glowHighlight(286, 86, 28, 28);
    if (anatSelectedPart === 1) glowHighlight(344, 82, 34, 24);
    if (anatSelectedPart === 2) glowHighlight(396, 158, 30, 62);
    if (anatSelectedPart === 3) glowHighlight(478, 124, 46, 66);
  }
  else if (key === 'paru') {
    const cx = 165;
    const breath = Math.sin(t * 1.45);
    const isIn = Math.cos(t * 1.45) >= 0;
    const exp = breath * 6.5;

    // Trakea bercincin tulang rawan huruf C
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cx - 8, 20, 16, 66);
    ctx.fillStyle = '#475569';
    for (let y = 26; y < 82; y += 9) ctx.fillRect(cx - 9, y, 18, 3.2);

    // Bronkus kanan & kiri
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, 82); ctx.lineTo(cx - 44, 114); ctx.moveTo(cx, 82); ctx.lineTo(cx + 42, 114); ctx.stroke();

    // Paru kanan (3 lobus - kiri layar)
    const lgL = ctx.createRadialGradient(cx - 56, 146, 10, cx - 56, 146, 72);
    lgL.addColorStop(0, '#fda4af'); lgL.addColorStop(1, '#be123c');
    ctx.fillStyle = lgL; ctx.strokeStyle = '#fecdd3'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx - 56 - exp * 0.4, 144, 42 + exp * 0.7, 64 + exp * 0.45, -0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(136,19,55,0.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx - 92, 134); ctx.lineTo(cx - 24, 128); ctx.moveTo(cx - 94, 162); ctx.lineTo(cx - 22, 152); ctx.stroke();

    // Paru kiri (2 lobus + lekuk jantung - kanan layar)
    const lgR = ctx.createRadialGradient(cx + 56, 146, 10, cx + 56, 146, 68);
    lgR.addColorStop(0, '#fda4af'); lgR.addColorStop(1, '#be123c');
    ctx.fillStyle = lgR; ctx.strokeStyle = '#fecdd3'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx + 54 + exp * 0.4, 144, 38 + exp * 0.7, 62 + exp * 0.45, 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(136,19,55,0.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx + 22, 138); ctx.lineTo(cx + 88, 160); ctx.stroke();

    // Cabang bronkiolus di dalam paru
    ctx.strokeStyle = 'rgba(255,241,242,0.75)'; ctx.lineWidth = 2;
    [[-44, -1], [42, 1]].forEach(([bx, dir]) => {
      ctx.beginPath();
      ctx.moveTo(cx + bx, 114); ctx.lineTo(cx + bx + dir * 24, 142);
      ctx.moveTo(cx + bx, 114); ctx.lineTo(cx + bx + dir * 16, 168);
      ctx.moveTo(cx + bx, 114); ctx.lineTo(cx + bx + dir * 26, 118);
      ctx.stroke();
    });

    // Otot diafragma
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 104, 218 - exp * 0.3);
    ctx.quadraticCurveTo(cx, 198 + exp * 2.2, cx + 104, 218 - exp * 0.3);
    ctx.stroke();
    ctx.fillStyle = isIn ? '#34d399' : '#fbbf24';
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(isIn ? 'INSPIRASI (O₂ Masuk ↓)' : 'EKSPIRASI (CO₂ Keluar ↑)', cx, 250);

    // Zoom panel kanan: Alveolus & Kapiler (Pertukaran Gas)
    ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.strokeStyle = 'rgba(56,189,248,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(306, 20, 234, 230, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText('ZOOM ALVEOLUS & DIFUSI GAS', 423, 39);

    // Kantung-kantung alveolus
    ctx.fillStyle = 'rgba(254,205,211,0.28)'; ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 2.2;
    [[423, 98, 28 + exp * 0.5], [386, 116, 22 + exp * 0.4], [460, 116, 22 + exp * 0.4], [404, 140, 20 + exp * 0.3], [442, 140, 20 + exp * 0.3]].forEach(([ax, ay, ar]) => {
      ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    // Pembuluh kapiler melingkari alveolus (biru → merah)
    const cg = ctx.createLinearGradient(330, 178, 514, 178);
    cg.addColorStop(0, '#2563eb'); cg.addColorStop(0.5, '#a855f7'); cg.addColorStop(1, '#dc2626');
    ctx.strokeStyle = cg; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(328, 178); ctx.quadraticCurveTo(423, 198, 518, 178); ctx.stroke();

    // Partikel difusi O2 (cyan turun ke kapiler) & CO2 (kuning naik ke alveolus)
    const dp = (t * 0.85) % 1;
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(444, 128 + dp * 50, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(400, 180 - dp * 52, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 9px sans-serif'; ctx.fillStyle = '#38bdf8'; ctx.fillText('O₂ ↓', 462, 158);
    ctx.fillStyle = '#fde047'; ctx.fillText('↑ CO₂', 376, 158);
    ctx.fillStyle = '#cbd5e1'; ctx.fillText('Kapiler Paru (Darah Kaya CO₂ → Kaya O₂)', 423, 224);

    if (anatSelectedPart === 0) glowHighlight(cx, 66, 36, 48);
    if (anatSelectedPart === 1) glowHighlight(cx, 144, 102, 66);
    if (anatSelectedPart === 2) glowHighlight(423, 122, 66, 54);
    if (anatSelectedPart === 3) glowHighlight(cx, 212, 108, 16);
  }
  else if (key === 'saraf') {
    // Sisi kiri: Penampang Otak (Serebrum, Serebelum, Batang Otak)
    ctx.fillStyle = '#7e22ce'; ctx.strokeStyle = '#d8b4fe'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(46, 134);
    ctx.bezierCurveTo(32, 62, 118, 36, 178, 66);
    ctx.bezierCurveTo(212, 92, 198, 146, 148, 148);
    ctx.lineTo(106, 156); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Lipatan girus serebrum
    ctx.strokeStyle = 'rgba(233,213,255,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(76, 90); ctx.quadraticCurveTo(108, 72, 136, 98); ctx.moveTo(102, 116); ctx.quadraticCurveTo(138, 104, 168, 122); ctx.stroke();
    // Serebelum bergaris
    ctx.fillStyle = '#6d28d9'; ctx.beginPath(); ctx.ellipse(76, 160, 26, 20, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Batang otak
    ctx.fillStyle = '#a78bfa'; ctx.beginPath(); ctx.roundRect(102, 148, 22, 62, 8); ctx.fill();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('OTAK MANUSIA', 118, 240);

    // Sisi kanan: Neuron Multipolar + Konduksi Saltatori
    ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.strokeStyle = 'rgba(56,189,248,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(228, 22, 314, 226, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.fillText('NEURON MULTIPOLAR (KONDUKSI SALTATORI)', 385, 44);

    // Dendrit bercabang
    ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.2;
    [[-34, -36], [-42, -10], [-36, 22], [-22, 38], [-12, -40]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.moveTo(286, 134); ctx.lineTo(286 + dx, 134 + dy); ctx.stroke();
    });
    // Badan sel (Soma) + inti
    ctx.fillStyle = '#9333ea'; ctx.beginPath(); ctx.arc(286, 134, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(286, 134, 7, 0, Math.PI * 2); ctx.fill();
    // Akson + Terminal sinapsis
    ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(306, 134); ctx.lineTo(506, 134); ctx.stroke();
    [-22, 0, 22].forEach(ty => { ctx.beginPath(); ctx.moveTo(506, 134); ctx.lineTo(526, 134 + ty); ctx.stroke(); });
    // 3 Selubung Mielin (Schwann) + Nodus Ranvier
    [322, 382, 442].forEach(mx => {
      ctx.fillStyle = '#0ea5e9'; ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(mx, 120, 48, 28, 9); ctx.fill(); ctx.stroke();
    });
    // Impuls listrik melompat di Nodus Ranvier
    const nodeXs = [312, 376, 436, 496];
    const ni = Math.floor((t * 1.9) % nodeXs.length);
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(nodeXs[ni], 134, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cbd5e1'; ctx.font = '9px sans-serif';
    ctx.fillText('Dendrit', 260, 190);
    ctx.fillText('Selubung Mielin & Nodus Ranvier', 406, 178);
    ctx.fillText('Sinapsis', 518, 180);

    if (anatSelectedPart === 0) glowHighlight(122, 98, 72, 54);
    if (anatSelectedPart === 1) glowHighlight(76, 160, 32, 24);
    if (anatSelectedPart === 2) glowHighlight(280, 134, 38, 42);
    if (anatSelectedPart === 3) glowHighlight(408, 134, 92, 28);
  }
  else {
    // PENCERNAAN LENGKAP (Esofagus, Hati, Empedu, Pankreas, Lambung J, Usus Halus & Besar + Zoom Vili)
    const cx = 166;
    // Siluet rongga tubuh halus
    ctx.fillStyle = 'rgba(30,41,59,0.45)';
    ctx.beginPath(); ctx.roundRect(68, 26, 196, 224, 52); ctx.fill();

    // Esofagus (kerongkongan)
    ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, 18); ctx.lineTo(cx, 88); ctx.stroke();

    // Hati (Hepar) di kiri layar (kanan anatomis)
    ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 80, 74); ctx.lineTo(cx + 8, 74);
    ctx.quadraticCurveTo(cx - 12, 114, cx - 72, 122); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Kantong Empedu hijau
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.ellipse(cx - 28, 116, 11, 7, -0.4, 0, Math.PI * 2); ctx.fill();

    // Pankreas di belakang/bawah lambung
    ctx.fillStyle = '#d97706';
    ctx.beginPath(); ctx.roundRect(cx - 8, 128, 62, 14, 7); ctx.fill();

    // Lambung bentuk J
    ctx.fillStyle = '#ea580c'; ctx.strokeStyle = '#ffedd5'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 4, 80);
    ctx.bezierCurveTo(cx + 64, 72, cx + 76, 134, cx + 18, 144);
    ctx.quadraticCurveTo(cx - 4, 146, cx - 6, 124);
    ctx.quadraticCurveTo(cx + 22, 120, cx + 4, 80);
    ctx.fill(); ctx.stroke();

    // Usus Besar (Kolon Asendens, Transversum, Desendens, Rektum)
    ctx.strokeStyle = '#a16207'; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 56, 212); ctx.lineTo(cx - 58, 152);
    ctx.lineTo(cx + 58, 152); ctx.lineTo(cx + 58, 216); ctx.lineTo(cx, 224); ctx.lineTo(cx, 246);
    ctx.stroke();

    // Usus Halus (lilitan di tengah)
    ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(cx - 32, 166); ctx.lineTo(cx + 34, 166);
    ctx.lineTo(cx - 30, 182); ctx.lineTo(cx + 32, 182);
    ctx.lineTo(cx - 28, 198); ctx.lineTo(cx + 28, 198);
    ctx.stroke();

    // Animasi bolus/kimus bergerak sepanjang saluran cerna
    const gp = (t * 0.16) % 1;
    let bx = cx, by = 18;
    if (gp < 0.25) { by = 18 + (gp / 0.25) * 70; }
    else if (gp < 0.45) { const p = (gp - 0.25) / 0.2; bx = cx + 22 + Math.sin(p * Math.PI * 2) * 14; by = 112 + p * 20; }
    else if (gp < 0.72) { const p = (gp - 0.45) / 0.27; bx = cx + Math.sin(p * Math.PI * 6) * 28; by = 166 + p * 32; }
    else { const p = (gp - 0.72) / 0.28; bx = p < 0.5 ? cx - 56 : cx + 56; by = p < 0.5 ? 210 - p * 116 : 152 + (p - 0.5) * 140; }
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(bx, by, 5.5, 0, Math.PI * 2); ctx.fill();

    // Panel kanan: Zoom Vili Usus Halus
    ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.strokeStyle = 'rgba(56,189,248,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(306, 22, 234, 226, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ZOOM VILUS USUS HALUS', 423, 44);
    for (let i = 0; i < 4; i++) {
      const vx = 342 + i * 54;
      ctx.fillStyle = 'rgba(253,164,175,0.35)'; ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(vx - 18, 178); ctx.quadraticCurveTo(vx, 74, vx + 18, 178); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Kapiler & lakteal di dalam vilus
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(vx - 4, 178); ctx.lineTo(vx - 4, 114); ctx.stroke();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(vx + 4, 178); ctx.lineTo(vx + 4, 118); ctx.stroke();
    }
    ctx.fillStyle = '#fca5a5'; ctx.font = '9px sans-serif';
    ctx.fillText('■ Kapiler: Glukosa & Asam Amino', 423, 206);
    ctx.fillStyle = '#fde047';
    ctx.fillText('■ Lakteal: Asam Lemak & Gliserol', 423, 222);

    if (anatSelectedPart === 0) glowHighlight(cx, 54, 16, 42);
    if (anatSelectedPart === 1) glowHighlight(cx + 28, 114, 42, 36);
    if (anatSelectedPart === 2) glowHighlight(cx - 28, 108, 66, 38);
    if (anatSelectedPart === 3) glowHighlight(cx, 184, 42, 26);
    if (anatSelectedPart === 4) glowHighlight(cx, 192, 68, 52);
  }
}

/* ---------- ECOSYSTEM SIMULATOR (LOTKA-VOLTERRA + VISUALISASI HIDUP) ---------- */
let ecoTimer = null;
function initEcosystem() {
  const btn = document.getElementById('eco-btn');
  ['eco-birth', 'eco-predrate', 'eco-plant'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.oninput = () => {
      const bLbl = document.getElementById('eco-birth-lbl');
      const pLbl = document.getElementById('eco-predrate-lbl');
      const plLbl = document.getElementById('eco-plant-lbl');
      if (bLbl) bLbl.textContent = document.getElementById('eco-birth')?.value || '';
      if (pLbl) pLbl.textContent = document.getElementById('eco-predrate')?.value || '';
      if (plLbl) plLbl.textContent = (document.getElementById('eco-plant')?.value || '') + '%';
    };
  });
  if (btn) btn.onclick = runEcosystemSim;
  runEcosystemSim();
}

function runEcosystemSim() {
  const cv = document.getElementById('eco-canvas');
  const wcv = document.getElementById('eco-world-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let prey = parseFloat(document.getElementById('eco-prey')?.value) || 80;
  let pred = parseFloat(document.getElementById('eco-pred')?.value) || 25;
  const birth = parseFloat(document.getElementById('eco-birth')?.value) || 1.0;
  const predRate = parseFloat(document.getElementById('eco-predrate')?.value) || 0.02;
  const plantCap = (parseFloat(document.getElementById('eco-plant')?.value) || 100) / 100;

  const preyHist = [], predHist = [];
  const dt = 0.08;
  for (let i = 0; i < 180; i++) {
    const dp = (birth * plantCap * prey - predRate * prey * pred) * dt;
    const dq = (0.01 * prey * pred - 0.6 * pred) * dt;
    prey = Math.max(2, Math.min(260, prey + dp));
    pred = Math.max(1, Math.min(180, pred + dq));
    preyHist.push(prey);
    predHist.push(pred);
  }

  ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, cv.width, cv.height);
  const plot = (arr, col, maxVal) => {
    ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
    arr.forEach((v, i) => {
      const x = (i / (arr.length - 1)) * cv.width;
      const y = cv.height - (v / maxVal) * (cv.height - 20) - 10;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  };
  plot(preyHist, '#34d399', 260);
  plot(predHist, '#f43f5e', 260);
  ctx.fillStyle = '#34d399'; ctx.font = '11px sans-serif'; ctx.fillText('● Mangsa (Kelinci)', 10, 16);
  ctx.fillStyle = '#f43f5e'; ctx.fillText('● Predator (Serigala)', 130, 16);

  const stat = document.getElementById('eco-stat');
  if (stat) stat.textContent = `Akhir: ${Math.round(prey)} Kelinci | ${Math.round(pred)} Serigala`;

  if (wcv) {
    const wctx = wcv.getContext('2d');
    let frame = 0;
    if (ecoTimer) clearInterval(ecoTimer);
    const drawWorld = () => {
      frame++;
      wctx.fillStyle = '#06231a'; wctx.fillRect(0, 0, wcv.width, wcv.height);
      const plants = Math.round(12 * plantCap);
      wctx.font = '15px sans-serif';
      for (let i = 0; i < plants; i++) {
        wctx.fillText('🌿', (i * 53) % (wcv.width - 20), 30 + ((i * 37) % (wcv.height - 45)));
      }
      const rabbits = Math.min(18, Math.max(2, Math.round(preyHist[frame % preyHist.length] / 12)));
      const wolves = Math.min(10, Math.max(1, Math.round(predHist[frame % predHist.length] / 14)));
      for (let i = 0; i < rabbits; i++) {
        const x = (i * 41 + frame * 2) % (wcv.width - 20);
        const y = 25 + ((i * 29 + Math.sin(frame / 5 + i) * 6) % (wcv.height - 35));
        wctx.fillText('🐇', x, y);
      }
      for (let i = 0; i < wolves; i++) {
        const x = (wcv.width - ((i * 63 + frame * 3) % (wcv.width - 20)));
        const y = 30 + ((i * 47 + Math.cos(frame / 4 + i) * 8) % (wcv.height - 40));
        wctx.fillText('🐺', x, y);
      }
    };
    drawWorld();
    ecoTimer = setInterval(drawWorld, 220);
  }
}

/* ---------- HISTOLOGY EXPLORER ---------- */
const HISTO_DATA = [
  { key: 'epitel', name: 'Epitel Pipih Berlapis (Mukosa/Kulit)', desc: 'Lapisan sel pipih rapat berinti lonjong untuk proteksi mekanis.', pins: [[90, 90, 'Inti Sel'], [180, 140, 'Membran Basal']] },
  { key: 'kartilago', name: 'Tulang Rawan Hialin (Lakuna & Kondrosit)', desc: 'Matriks bening dengan rongga lakuna berisi sel kondrosit.', pins: [[110, 95, 'Kondrosit'], [210, 130, 'Matriks Hialin']] },
  { key: 'otot_jantung', name: 'Otot Jantung Bercabang (Diskus Interkalaris)', desc: 'Sel otot bercabang, inti di tengah, dengan sambungan diskus interkalaris.', pins: [[120, 80, 'Diskus Interkalaris'], [200, 125, 'Inti Tengah']] },
  { key: 'neuron', name: 'Neuron Multipolar (Mielin & Nodus Ranvier)', desc: 'Sel saraf dengan badan sel, dendrit, akson bermielin, dan nodus Ranvier.', pins: [[85, 105, 'Badan Sel'], [210, 105, 'Nodus Ranvier']] },
  { key: 'daun', name: 'Penampang Daun (Xilem-Floem & Stomata)', desc: 'Terdiri dari epidermis, palisade, berkas pengangkut xilem-floem, dan stomata.', pins: [[160, 95, 'Xilem & Floem'], [160, 185, 'Stomata']] }
];

function initHistology() {
  const sel = document.getElementById('histo-sel');
  if (!sel) return;
  sel.innerHTML = HISTO_DATA.map((h, i) => `<option value="${i}">${h.name}</option>`).join('');
  sel.onchange = () => drawHistology(parseInt(sel.value));
  drawHistology(0);
}

function drawHistology(idx) {
  const h = HISTO_DATA[idx] || HISTO_DATA[0];
  const info = document.getElementById('histo-info');
  const cv = document.getElementById('histo-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fdf2f8'; ctx.fillRect(0, 0, cv.width, cv.height);

  if (h.key === 'epitel') {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 6; c++) {
        ctx.fillStyle = r === 4 ? '#f9a8d4' : '#fbcfe8';
        ctx.strokeStyle = '#9d174d';
        ctx.fillRect(c * 52 + 6, r * 36 + 14, 48, 30);
        ctx.strokeRect(c * 52 + 6, r * 36 + 14, 48, 30);
        ctx.fillStyle = '#581c87';
        ctx.beginPath(); ctx.ellipse(c * 52 + 30, r * 36 + 29, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (h.key === 'kartilago') {
    ctx.fillStyle = '#e0e7ff'; ctx.fillRect(0, 0, cv.width, cv.height);
    for (let i = 0; i < 8; i++) {
      const x = 45 + (i % 4) * 75, y = 60 + Math.floor(i / 4) * 90;
      ctx.fillStyle = '#c7d2fe'; ctx.strokeStyle = '#4338ca';
      ctx.beginPath(); ctx.ellipse(x, y, 22, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#312e81'; ctx.beginPath(); ctx.arc(x - 4, y, 6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (h.key === 'otot_jantung') {
    ctx.strokeStyle = '#be123c'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(320, 60); ctx.moveTo(0, 140); ctx.lineTo(320, 140); ctx.moveTo(110, 60); ctx.lineTo(180, 140); ctx.stroke();
    ctx.strokeStyle = '#4c0519'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(120, 48); ctx.lineTo(120, 72); ctx.moveTo(220, 128); ctx.lineTo(220, 152); ctx.stroke();
  } else if (h.key === 'neuron') {
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#7c3aed'; ctx.beginPath(); ctx.arc(85, 105, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4c1d95'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(109, 105); ctx.lineTo(290, 105); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(128 + i * 52, 95, 38, 20);
    }
  } else {
    ctx.fillStyle = '#dcfce7'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#16a34a'; for (let i = 0; i < 10; i++) ctx.fillRect(10 + i * 30, 35, 24, 55);
    ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.arc(160, 100, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.ellipse(160, 185, 18, 8, 0, 0, Math.PI * 2); ctx.fill();
  }

  h.pins.forEach((p, i) => {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText(String(i + 1), p[0] - 3, p[1] + 3);
  });

  if (info) {
    info.innerHTML = `<h4 style="color:#38bdf8;margin-bottom:6px;">${h.name}</h4><p style="font-size:0.86rem;line-height:1.5;margin-bottom:8px;">${h.desc}</p>` +
      h.pins.map((p, i) => `<button class="chip-btn" style="margin-right:6px;">Pin ${i + 1}: ${p[2]}</button>`).join('');
  }
}

/* ---------- HEATMAP ---------- */
function renderHeatmap() {
  const host = document.getElementById('heatmap-host');
  if (!host) return;
  const rows = ['Suhu 15°C', 'Suhu 25°C', 'Suhu 37°C', 'Suhu 55°C'];
  const cols = ['pH 4', 'pH 6', 'pH 7', 'pH 9'];
  let html = '<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:0.8rem;"><thead><tr><th></th>' +
    cols.map(c => `<th style="padding:6px;">${c}</th>`).join('') + '</tr></thead><tbody>';
  rows.forEach((r, ri) => {
    html += `<tr><td style="padding:6px;font-weight:700;">${r}</td>`;
    cols.forEach((c, ci) => {
      const val = Math.round(100 - Math.abs(ri - 2) * 28 - Math.abs(ci - 2) * 22);
      const alpha = Math.max(0.15, val / 100);
      html += `<td style="padding:8px;text-align:center;background:rgba(16,185,129,${alpha});color:#fff;border:1px solid #0f172a;">${val}%</td>`;
    });
    html += '</tr>';
  });
  host.innerHTML = html + '</tbody></table>';
}
