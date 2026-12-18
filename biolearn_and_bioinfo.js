/* ================= BIOLEARN, BIOINFO, HISTOLOGI, TAKSONOMI, EKOSISTEM & ANATOMI ================= */

const BIOLEARN_MODULES = [
  { ch: 'Bab 1', title: 'Metabolisme & Bioteknologi', desc: 'Fermentasi alkohol, asam laktat, dan peran enzim katalase.', target: 'simulator', topic: 'fermentation' },
  { ch: 'Bab 2', title: 'Virus & Replikasi Litik/Lisogenik', desc: 'Struktur bakteriofag T4, Coronavirus, dan siklus infeksi inang.', target: 'viewer3d', model: 'virus_t4' },
  { ch: 'Bab 2', title: 'Bakteri, Gram & Fungi', desc: 'Perbedaan dinding peptidoglikan Gram +/- serta reproduksi hifa jamur.', target: 'growth' },
  { ch: 'Bab 3', title: 'Struktur Sel & Transpor Membran', desc: 'Organel sel hewan-tumbuhan, osmosis, difusi, dan plasmolisis.', target: 'cellexplorer' },
  { ch: 'Bab 4', title: 'Sistem Organ & Fisiologi Manusia', desc: 'Jantung 4 ruang, nefron ginjal, alveolus, saraf, dan pencernaan.', target: 'anatomy3d' },
  { ch: 'Bab 5', title: 'Genetika, DNA & Ekosistem', desc: 'Heliks ganda, transkripsi-translasi, dinamika populasi & suksesi.', target: 'dnaexplorer' }
];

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
      <button class="ui-btn green-active" onclick="navigateTo('${m.target}')">🚀 Buka Simulasi</button>
    </div>
  `).join('');
}

/* ---------- BIOPROCESS ANIMATION (5 ILUSTRASI KANVAS BERBEDA) ---------- */
let bpTimer = null, bpPlaying = true, bpStage = 0, bpSpeed = 1, bpTick = 0;
const BP_STAGES = {
  mitosis: [
    ['Profase', 'Kromatin memadat menjadi kromosom, membran inti mulai menghilang.'],
    ['Metafase', 'Kromosom berjajar rapi di bidang ekuator sel.'],
    ['Anafase', 'Kromatid saudara ditarik ke kutub berlawanan oleh benang spindel.'],
    ['Telofase', 'Dua nukleus baru terbentuk dan terjadi sitokinesis.']
  ],
  meiosis: [
    ['Profase I (Pindah Silang)', 'Kromosom homolog berpasangan membentuk tetrad & terjadi crossing over.'],
    ['Anafase I', 'Kromosom homolog terpisah menuju kutub berbeda (reduksi kromosom).'],
    ['Metafase II', 'Kromosom haploid berjajar di bidang ekuator kedua sel anak.'],
    ['Telofase II', 'Terbentuk 4 sel gamet haploid (n) yang unik secara genetik.']
  ],
  photosynthesis: [
    ['Penangkapan Cahaya', 'Klorofil di tilakoid menyerap foton cahaya matahari.'],
    ['Fotolisis Air', 'H₂O dipecah menjadi H⁺, elektron, dan gas O₂.'],
    ['Pembentukan ATP & NADPH', 'Aliran elektron menghasilkan energi kimia di membran tilakoid.'],
    ['Siklus Calvin (Stroma)', 'CO₂ difiksasi menjadi glukosa (C₆H₁₂O₆) memakai ATP & NADPH.']
  ],
  protein: [
    ['Inisiasi Transkripsi', 'RNA polimerase membuka DNA di dalam nukleus.'],
    ['Pemanjangan mRNA', 'Kodon mRNA terbentuk komplementer terhadap DNA template.'],
    ['Translasi Ribosom', 'tRNA membawa asam amino sesuai antikodon ke ribosom.'],
    ['Rantai Polipeptida', 'Asam amino dirangkai ikatan peptida membentuk protein fungsional.']
  ],
  circulation: [
    ['Vena Kava → Serambi Kanan', 'Darah miskin O₂ masuk ke jantung bagian kanan.'],
    ['Bilik Kanan → Paru-paru', 'Darah dipompa melalui arteri pulmonalis untuk mengikat O₂.'],
    ['Paru-paru → Serambi Kiri', 'Darah kaya O₂ kembali melalui vena pulmonalis.'],
    ['Bilik Kiri → Aorta', 'Darah kaya O₂ dipompa ke seluruh tubuh.']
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

/* ---------- BIOPROCESS ANIMATION (DIPERHALUS & LEBIH REALISTIS) ---------- */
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

      // Membran sel
      ctx.beginPath();
      ctx.arc(cx, h / 2, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16,185,129,0.14)';
      ctx.fill();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Benang spindel saat metafase & anafase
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
        // Sentriol di kedua kutub
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(cx - r + 2, h / 2 - 5, 6, 10);
        ctx.fillRect(cx + r - 8, h / 2 - 5, 6, 10);
      }

      // Kromosom bentuk X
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
    // Kloroplas berlapis
    ctx.beginPath(); ctx.ellipse(w / 2 + 12, h / 2 + 10, 142, 74, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(21,128,61,0.32)'; ctx.fill();
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3; ctx.stroke();

    // Tumpukan Grana (tilakoid)
    for (let g = 0; g < 3; g++) {
      for (let s = 0; s < 5; s++) {
        ctx.fillStyle = bpStage <= 2 ? '#16a34a' : '#059669';
        ctx.strokeStyle = '#86efac'; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.roundRect(122 + g * 68, 108 + s * 9, 44, 7, 3); ctx.fill(); ctx.stroke();
      }
    }

    // Sinar matahari + foton bergerak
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
    // Untai mRNA dengan kodon warna-warni
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(28, 134); ctx.lineTo(w - 28, 134); ctx.stroke();
    const rx = 86 + bpStage * 72;

    // Subunit besar & kecil ribosom
    ctx.fillStyle = 'rgba(168,85,247,0.82)';
    ctx.beginPath(); ctx.ellipse(rx, 116, 44, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(126,34,206,0.85)';
    ctx.beginPath(); ctx.ellipse(rx, 148, 36, 14, 0, 0, Math.PI * 2); ctx.fill();

    // Rantai polipeptida (asam amino) keluar dari ribosom
    const aaCols = ['#fbbf24', '#34d399', '#f43f5e', '#38bdf8'];
    for (let a = 0; a <= bpStage; a++) {
      ctx.fillStyle = aaCols[a % aaCols.length];
      ctx.beginPath(); ctx.arc(rx - a * 18, 76 - Math.sin(a) * 6, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1; ctx.stroke();
    }

    ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Ribosom membaca kodon mRNA → merangkai asam amino', w / 2, 208);
  } else {
    // Peredaran darah ganda (Paru - Jantung - Tubuh)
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
    const isRich = Math.cos(ang) >= 0;
    ctx.fillStyle = isRich ? '#fca5a5' : '#93c5fd';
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
  s1.innerHTML = useList.map((s, i) => `<option value="${s.name}">${s.name}</option>`).join('');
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
        <div><b>Komplemen DNA (5'→3'):</b> <code>${seq.split('').map(b => comp[b]).join('')}</code></div>
        <div><b>mRNA:</b> <code style="color:#38bdf8;">${mrna}</code></div>
      `;
    }
  };
  inp.oninput = run;
  run();
}

/* ---------- HUMAN ANATOMY EXPLORER (5 ORGAN INTERAKTIF) ---------- */
const ANAT_DATA = {
  jantung: {
    title: 'Jantung & Sistem Peredaran Darah',
    parts: [
      ['Serambi Kanan', 'Menerima darah miskin O₂ dari seluruh tubuh melalui vena kava.'],
      ['Bilik Kiri', 'Memiliki dinding otot miokardium paling tebal untuk memompa darah ke aorta.'],
      ['Katup Trikuspid & Bikuspid', 'Mencegah aliran balik darah dari bilik kembali ke serambi.']
    ]
  },
  ginjal: {
    title: 'Ginjal & Nefron (Sistem Ekskresi)',
    parts: [
      ['Glomerulus', 'Tempat filtrasi darah menghasilkan urine primer.'],
      ['Tubulus Proksimal', 'Tempat reabsorpsi zat berguna seperti glukosa dan asam amino.'],
      ['Tubulus Distal & Kolektivus', 'Tempat augmentasi zat sisa membentuk urine sesungguhnya.']
    ]
  },
  paru: {
    title: 'Paru-paru & Alveolus (Sistem Pernapasan)',
    parts: [
      ['Trakea & Bronkus', 'Saluran udara berlapis silia dan tulang rawan cincin.'],
      ['Alveolus', 'Kantung udara tipis tempat difusi O₂ ke kapiler darah dan CO₂ keluar.'],
      ['Diafragma', 'Otot utama yang mengatur perubahan tekanan rongga dada saat bernapas.']
    ]
  },
  saraf: {
    title: 'Otak & Neuron (Sistem Saraf)',
    parts: [
      ['Otak Besar (Serebrum)', 'Pusat kesadaran, memori, bahasa, dan gerakan sadar.'],
      ['Otak Kecil (Serebelum)', 'Mengatur keseimbangan tubuh dan koordinasi gerak otot.'],
      ['Akson & Mielin', 'Menghantarkan impuls listrik secara cepat (konduksi saltatori).']
    ]
  },
  pencernaan: {
    title: 'Lambung, Hati & Usus (Sistem Pencernaan)',
    parts: [
      ['Lambung', 'Menghasilkan HCl dan enzim pepsin untuk mencerna protein.'],
      ['Hati', 'Menghasilkan cairan empedu untuk mengemulsikan lemak.'],
      ['Usus Halus (Vili)', 'Memperluas bidang penyerapan sari makanan ke pembuluh darah.']
    ]
  }
};

/* ---------- HUMAN ANATOMY EXPLORER (5 ORGAN DENGAN KANVAS SIMULASI) ---------- */
let anatTimer = null;
function initAnatomy3D() {
  const sel = document.getElementById('anat-sel');
  if (!sel) return;
  const render = () => {
    const key = sel.value || 'jantung';
    const d = ANAT_DATA[key] || ANAT_DATA.jantung;
    const out = document.getElementById('anat-out');
    if (!out) return;
    out.innerHTML = `
      <h4 style="color:#38bdf8;margin-bottom:8px;">${d.title}</h4>
      <canvas id="anat-canvas" width="420" height="220" style="width:100%;max-width:460px;background:#090d16;border:1px solid rgba(56,189,248,0.28);border-radius:10px;margin-bottom:10px;display:block;"></canvas>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        ${d.parts.map((p, i) => `<button class="ui-btn ${i===0?'active':''}" onclick="showAnatPart('${key}', ${i}, this)">📍 ${p[0]}</button>`).join('')}
      </div>
      <div id="anat-part-desc" class="info-card" style="border-left:4px solid #34d399;"><b>${d.parts[0][0]}:</b> ${d.parts[0][1]}</div>
    `;
    if (anatTimer) clearInterval(anatTimer);
    drawAnatomyCanvas(key);
    anatTimer = setInterval(() => {
      if (!document.getElementById('anat-canvas')) { clearInterval(anatTimer); return; }
      drawAnatomyCanvas(key);
    }, 60);
  };
  sel.onchange = render;
  render();
}

function drawAnatomyCanvas(key) {
  const cv = document.getElementById('anat-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height, cx = w / 2, cy = h / 2;
  const t = performance.now() * 0.004;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, w, h);

  if (key === 'jantung') {
    const beat = 1 + Math.sin(t * 2.2) * 0.05;
    ctx.save(); ctx.translate(cx, cy + 8); ctx.scale(beat, beat);
    ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-26, -24); ctx.lineTo(-32, -72); ctx.stroke();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(6, -26); ctx.bezierCurveTo(6, -78, 44, -78, 46, -34); ctx.stroke();
    ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = '#fecaca'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-36, -22); ctx.bezierCurveTo(-64, -8, -56, 44, 6, 70); ctx.bezierCurveTo(64, 44, 62, -18, 28, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(254,202,202,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4, -22); ctx.lineTo(8, 52); ctx.moveTo(-30, -2); ctx.lineTo(34, -8); ctx.stroke();
    ctx.restore();
  } else if (key === 'paru') {
    const breath = Math.sin(t) * 6;
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(cx, 18); ctx.lineTo(cx, 78); ctx.stroke();
    ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#fecdd3'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx - 48, cy + 8, 38 + breath, 56 + breath * 0.5, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx + 48, cy + 8, 38 + breath, 56 + breath * 0.5, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 88, cy + 78 - breath * 0.6); ctx.quadraticCurveTo(cx, cy + 62 + breath * 0.8, cx + 88, cy + 78 - breath * 0.6); ctx.stroke();
  } else if (key === 'ginjal') {
    ctx.fillStyle = '#9a3412'; ctx.strokeStyle = '#fdba74'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx - 80, cy, 44, 68, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx + 30, cy - 28, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx + 48, cy - 28); ctx.lineTo(cx + 120, cy - 28); ctx.lineTo(cx + 120, cy + 48); ctx.lineTo(cx + 76, cy + 48); ctx.lineTo(cx + 76, cy - 10); ctx.stroke();
  } else if (key === 'saraf') {
    ctx.fillStyle = '#a855f7'; ctx.beginPath(); ctx.arc(cx - 95, cy, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - 71, cy); ctx.lineTo(cx + 120, cy); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.roundRect(cx - 46 + i * 54, cy - 10, 40, 20, 6); ctx.fill();
    }
    const px = cx - 46 + ((t * 48) % 160);
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(px, cy, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    // Pencernaan: Hati, Lambung, Usus
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath(); ctx.moveTo(cx - 78, cy - 32); ctx.lineTo(cx - 10, cy - 32); ctx.lineTo(cx - 56, cy + 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f97316'; ctx.strokeStyle = '#ffedd5'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx + 22, cy - 8, 34, 48, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 32, cy + 56); ctx.lineTo(cx + 42, cy + 56); ctx.lineTo(cx - 28, cy + 76); ctx.lineTo(cx + 38, cy + 76); ctx.stroke();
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
      document.getElementById('eco-birth-lbl').textContent = document.getElementById('eco-birth').value;
      document.getElementById('eco-predrate-lbl').textContent = document.getElementById('eco-predrate').value;
      document.getElementById('eco-plant-lbl').textContent = document.getElementById('eco-plant').value + '%';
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

/* ---------- HISTOLOGY EXPLORER (GAMBAR MIKROSKOPIS REALISTIS + PIN KLIK) ---------- */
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

  // Gambar pin interaktif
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
