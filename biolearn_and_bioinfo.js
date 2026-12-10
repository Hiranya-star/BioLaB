// ================= BIOLEARN (6 TOPIK) & 9 FITUR EKSPLORASI BARU (v5.0) =================

const BIOLEARN_TOPICS_V5 = [
  {
    id: "cell_division",
    title: "1. Cell Division & Genetics",
    subtopics: ["Mitosis dan Meiosis", "Siklus Sel (Interfase & Fase M)", "Hukum Mendel I & II", "Persilangan Monohibrid & Dihibrid", "Mutasi Genetik"],
    summary: "Mitosis menghasilkan 2 sel anakan diploid (2n) identik melalui tahap Profase, Metafase, Anafase, dan Telofase (PMAT). Meiosis menghasilkan 4 gamet haploid (n) dengan rekombinasi pindah silang (crossing over) pada Profase I. Hukum Mendel I & II mengatur segregasi alel dan pengelompokan bebas gen.",
    simLink: "bioprocess",
    simLabel: "🎬 Buka BioProcess Animation (Mitosis & Meiosis)"
  },
  {
    id: "human_physiology",
    title: "2. Human Physiology",
    subtopics: ["Sistem Saraf & Sinapsis", "Sistem Peredaran Darah", "Sistem Pencernaan & Enzim", "Sistem Pernapasan", "Sistem Ekskresi (Nefron Ginjal)", "Sistem Hormon"],
    summary: "Homeostasis tubuh manusia dikendalikan oleh sistem saraf (impuls potensial aksi) dan sistem endokrin. Jantung memompa darah ganda (sistemik & pulmonal), sedangkan nefron ginjal menyaring darah melalui filtrasi glomerulus, reabsorpsi tubulus proksimal, dan augmentasi tubulus distal.",
    simLink: "anatomy3d",
    simLabel: "🫀 Buka Human Anatomy Explorer"
  },
  {
    id: "plant_biology",
    title: "3. Plant Biology",
    subtopics: ["Jaringan Tumbuhan", "Fotosintesis (Reaksi Terang & Siklus Calvin)", "Respirasi Tumbuhan", "Transpirasi", "Hormon Pertumbuhan (Auksin, Giberelin, Sitokinin, Etilen, ABA)", "Respons Tumbuhan (Tropisme & Nasti)"],
    summary: "Tumbuhan mengubah cahaya menjadi glukosa melalui reaksi terang di tilakoid (menghasilkan O₂, ATP, NADPH) dan siklus Calvin di stroma (fiksasi CO₂ oleh RuBisCO). Pertumbuhan dan perkembangan tumbuhan diatur oleh keseimbangan fitohormon serta gerak tropisme/nasti.",
    simLink: "histology",
    simLabel: "🔬 Buka Histology Explorer (Jaringan Tumbuhan)"
  },
  {
    id: "microbiology",
    title: "4. Microbiology",
    subtopics: ["Bakteri (Gram Positif & Negatif)", "Virus (Siklus Litik & Lisogenik)", "Fungi Mikroskopis", "Protista", "Struktur Mikroorganisme", "Peran Mikroorganisme dalam Bioteknologi & Kesehatan"],
    summary: "Mikroorganisme mencakup entitas aseluler (Virus) hingga prokariotik (Bakteri) dan eukariotik (Protista & Fungi). Pewarnaan Gram membedakan ketebalan lapisan peptidoglikan bakteri, sedangkan Saccharomyces cerevisiae berperan penting dalam fermentasi anaerob.",
    simLink: "growth",
    simLabel: "🧫 Buka Microbial Growth Lab"
  },
  {
    id: "ecology",
    title: "5. Ecology & Biodiversity",
    subtopics: ["Ekosistem & Komponen Biotik/Abiotik", "Rantai & Jaring-Jaring Makanan", "Dinamika Populasi (Predator-Mangsa)", "Keanekaragaman Hayati", "Suksesi Ekologi", "Konservasi Lingkungan"],
    summary: "Aliran energi berlangsung searah dengan efisiensi 10% pada tiap tingkat trofik, sedangkan daur biogeokimia bersifat siklik. Interaksi predator dan mangsa membentuk kurva osilasi populasi dinamis.",
    simLink: "ecosystem",
    simLabel: "🌿 Buka Ecosystem Simulator"
  },
  {
    id: "molecular_biology",
    title: "6. Molecular Biology",
    subtopics: ["Struktur DNA & RNA", "Replikasi DNA Semikonservatif", "Sintesis Protein (Transkripsi & Translasi)", "Kode Genetik & Kodon", "Regulasi Ekspresi Gen", "Mutasi Molekuler"],
    summary: "Dogma sentral biologi molekuler mengalirkan informasi genetik dari DNA → mRNA (transkripsi) → Polipeptida/Protein (translasi di ribosom menggunakan kodon triplet mRNA dan antikodon tRNA).",
    simLink: "bioinfo",
    simLabel: "🧬 Buka DNA Sequence Analyzer"
  }
];

const HISTOLOGY_DB_V5 = [
  { id: "epitel", name: "Jaringan Epitel Pipih Selapis", group: "Jaringan Epitel", ciri: "Sel pipih tipis selapis dengan inti di tengah; berfungsi dalam difusi & filtrasi (alveolus paru & kapsula Bowman).", color: "#38bdf8" },
  { id: "ikat", name: "Jaringan Ikat Tulang Rawan Hialin", group: "Jaringan Ikat", ciri: "Matriks kondrin homogen dengan sel kondrosit di dalam lakuna serta serat kolagen halus.", color: "#a855f7" },
  { id: "otot_jantung", name: "Jaringan Otot Jantung (Miokardium)", group: "Jaringan Otot", ciri: "Serabut lurik bercabang, inti 1–2 di tengah, memiliki diskus interkalaris untuk kontraksi ritmis involunter.", color: "#f43f5e" },
  { id: "saraf", name: "Jaringan Saraf (Neuron Multipolar)", group: "Jaringan Saraf", ciri: "Memiliki badan sel (soma), dendrit penerima impuls, akson panjang bermielin, dan sel neuroglia.", color: "#f59e0b" },
  { id: "tumbuhan", name: "Jaringan Epidermis & Berkas Pembuluh (Zea mays)", group: "Jaringan Tumbuhan", ciri: "Epidermis rapat berkutikula dengan stomata serta berkas pengangkut xilem-floem kolateral tertutup.", color: "#10b981" }
];

const TAXONOMY_SPECIES_V5 = [
  { name: "Manusia", domain: "Eukarya", kingdom: "Animalia", filum: "Chordata", kelas: "Mammalia", ordo: "Primates", famili: "Hominidae", genus: "Homo", spesies: "Homo sapiens", ciri: "Vertebrata berambut, kelenjar susu, bipedal, otak berkembang pesat." },
  { name: "Harimau Sumatera", domain: "Eukarya", kingdom: "Animalia", filum: "Chordata", kelas: "Mammalia", ordo: "Carnivora", famili: "Felidae", genus: "Panthera", spesies: "Panthera tigris", ciri: "Mamalia karnivora dengan gigi taring tajam dan cakar retraktil." },
  { name: "Jagung", domain: "Eukarya", kingdom: "Plantae", filum: "Tracheophyta", kelas: "Liliopsida", ordo: "Poales", famili: "Poaceae", genus: "Zea", spesies: "Zea mays", ciri: "Tumbuhan monokotil berakar serabut, tulang daun sejajar, fotosintesis C4." },
  { name: "Padi", domain: "Eukarya", kingdom: "Plantae", filum: "Tracheophyta", kelas: "Liliopsida", ordo: "Poales", famili: "Poaceae", genus: "Oryza", spesies: "Oryza sativa", ciri: "Tumbuhan monokotil berbiji tunggal (kariopsis), fotosintesis C3." },
  { name: "Bakteri Batang", domain: "Bacteria", kingdom: "Bacteria", filum: "Firmicutes", kelas: "Bacilli", ordo: "Bacillales", famili: "Bacillaceae", genus: "Bacillus", spesies: "Bacillus subtilis", ciri: "Prokariotik tanpa membran inti, dinding sel peptidoglikan tebal (Gram positif)." }
];

const BIOCHALLENGE_DB_V5 = [
  { diff: "Easy", cat: "Identifikasi Sel", q: "Organel sel tumbuhan yang berfungsi sebagai tempat berlangsungnya fotosintesis adalah...", opts: ["Mitokondria", "Kloroplas", "Sentriol", "Lisosom"], ans: 1 },
  { diff: "Easy", cat: "Tebak Organisme", q: "Protista mirip hewan yang bergerak menggunakan rambut getar (silia) adalah...", opts: ["Amoeba proteus", "Paramecium caudatum", "Euglena viridis", "Bacillus subtilis"], ans: 1 },
  { diff: "Medium", cat: "Urutan Proses", q: "Urutan fase pembelahan mitosis yang tepat setelah Interfase adalah...", opts: ["Profase → Metafase → Anafase → Telofase", "Metafase → Profase → Anafase → Telofase", "Profase → Anafase → Metafase → Telofase", "Anafase → Telofase → Profase → Metafase"], ans: 0 },
  { diff: "Medium", cat: "Histologi", q: "Jaringan otot yang serabutnya bercabang, berinti di tengah, dan memiliki diskus interkalaris adalah...", opts: ["Otot Polos", "Otot Lurik", "Otot Jantung", "Jaringan Ikat"], ans: 2 },
  { diff: "Hard", cat: "Bioinformatika", q: "Transkripsi mRNA (5'→3') dari untai DNA template 3'-TAC-GCA-ATT-5' adalah...", opts: ["5'-AUG-CGU-UAA-3'", "5'-ATG-CGT-TAA-3'", "5'-UAC-GCA-AUU-3'", "5'-AUG-CGA-UAG-3'"], ans: 0 },
  { diff: "Hard", cat: "Ekologi Kuantitatif", q: "Jika energi produsen 20.000 kkal, energi pada konsumen tingkat III (efisiensi 10%) adalah...", opts: ["2.000 kkal", "200 kkal", "20 kkal", "2 kkal"], ans: 2 }
];

// Render functions for new v5 modules inside v2 shell
function initBioLearnV5() {
  const el = document.getElementById('biolearn-v5-grid');
  if (!el) return;
  el.innerHTML = BIOLEARN_TOPICS_V5.map(t => `
    <div class="panel-card" style="display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <h3 style="color:var(--accent);margin-bottom:6px;">${t.title}</h3>
        <ul style="padding-left:18px;font-size:0.82rem;color:var(--text-muted);margin-bottom:8px;">
          ${t.subtopics.map(s => `<li>${s}</li>`).join('')}
        </ul>
        <p style="font-size:0.84rem;line-height:1.5;margin-bottom:10px;">${t.summary}</p>
      </div>
      <button class="ui-btn active" onclick="navigateTo('${t.simLink}')">${t.simLabel}</button>
    </div>
  `).join('');
}

let bpAnimTimerV5 = null;
function initBioProcessV5() {
  const sel = document.getElementById('bp-v5-select');
  const spd = document.getElementById('bp-v5-speed');
  const info = document.getElementById('bp-v5-info');
  const canvas = document.getElementById('bp-v5-canvas');
  if (!sel || !canvas) return;
  const ctx = canvas.getContext('2d');

  const STEPS = {
    mitosis: [
      { t: "1. Profase", d: "Kromatin memadat menjadi kromosom ganda, membran inti menghilang, benang spindel terbentuk dari sentriol." },
      { t: "2. Metafase", d: "Kromosom berjajar di bidang ekuator (pelat metafase) terikat pada benang spindel." },
      { t: "3. Anafase", d: "Sentromer membelah dan kromatid saudara ditarik ke kutub berlawanan." },
      { t: "4. Telofase & Sitokinesis", d: "Membran inti terbentuk kembali di kedua kutub dan sitoplasma membelah menjadi 2 sel diploid (2n) identik." }
    ],
    meiosis: [
      { t: "1. Profase I (Crossing Over)", d: "Kromosom homolog berpasangan membentuk tetrad dan terjadi pindah silang pada kiasma." },
      { t: "2. Metafase I & Anafase I", d: "Kromosom homolog berjajar di ekuator lalu dipisahkan ke kutub berlawanan (reduksi 2n → n)." },
      { t: "3. Metafase II & Anafase II", d: "Kromatid saudara berjajar di ekuator dan ditarik ke kutub berlawanan." },
      { t: "4. Telofase II", d: "Menghasilkan 4 sel gamet haploid (n) dengan variasi genetik." }
    ],
    photosynthesis: [
      { t: "1. Eksitasi Elektron (Fotosistem II & I)", d: "Klorofil tilakoid menyerap foton cahaya matahari." },
      { t: "2. Fotolisis Air (H₂O)", d: "Air dipecah menghasilkan ion H⁺, elektron, dan gas O₂." },
      { t: "3. Pembentukan ATP & NADPH", d: "Transpor elektron menghasilkan ATP dan NADPH menuju stroma." },
      { t: "4. Siklus Calvin (Fiksasi CO₂)", d: "Enzim RuBisCO mengikat CO₂ menjadi glukosa (C₆H₁₂O₆)." }
    ],
    protein: [
      { t: "1. Transkripsi di Nukleus", d: "RNA Polimerase menyintesis mRNA dari cetakan DNA template." },
      { t: "2. Keluarnya mRNA ke Ribosom", d: "mRNA melewati pori nukleus menuju ribosom di sitoplasma." },
      { t: "3. Translasi Kodon (tRNA)", d: "Ribosom membaca kodon mulai AUG dan merangkai asam amino." },
      { t: "4. Terminasi Polipeptida", d: "Kodon stop (UAA/UAG/UGA) mengakhiri sintesis rantai protein." }
    ],
    circulation: [
      { t: "1. Atrium Kanan → Ventrikel Kanan", d: "Darah kaya CO₂ dari tubuh masuk ke atrium kanan dan turun ke ventrikel kanan." },
      { t: "2. Peredaran Pulmonal (Paru-paru)", d: "Ventrikel kanan memompa darah ke paru-paru untuk pertukaran CO₂ dan O₂." },
      { t: "3. Vena Pulmonalis → Ventrikel Kiri", d: "Darah kaya O₂ kembali ke atrium kiri dan turun ke ventrikel kiri." },
      { t: "4. Peredaran Sistemik (Aorta)", d: "Ventrikel kiri memompa darah beroksigen ke seluruh tubuh." }
    ]
  };

  let idx = 0;
  let running = true;

  const draw = () => {
    const arr = STEPS[sel.value];
    const cur = arr[idx % arr.length];
    info.innerHTML = `<h4 style="color:var(--accent);margin-bottom:6px;">${cur.t}</h4><p style="font-size:0.86rem;line-height:1.5;">${cur.d}</p>`;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3;
    const s = idx % 4;
    if (s < 3) {
      ctx.beginPath(); ctx.ellipse(210, 120, 120 + s * 10, 75, 0, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(145, 120, 65, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(275, 120, 65, 0, Math.PI * 2); ctx.stroke();
    }
    for (let k = 0; k < 4; k++) {
      const y = 80 + k * 26;
      ctx.fillStyle = k % 2 === 0 ? "#f43f5e" : "#10b981";
      if (s === 0) ctx.fillRect(190 + (k % 2) * 18, y, 14, 6);
      else if (s === 1) ctx.fillRect(203, y, 16, 6);
      else if (s === 2) { ctx.fillRect(145, y, 12, 6); ctx.fillRect(263, y, 12, 6); }
      else { ctx.fillRect(138, y, 11, 6); ctx.fillRect(270, y, 11, 6); }
    }
  };

  const restart = () => {
    if (bpAnimTimerV5) clearInterval(bpAnimTimerV5);
    if (!running) return;
    bpAnimTimerV5 = setInterval(() => {
      if (currentView !== 'bioprocess') { clearInterval(bpAnimTimerV5); return; }
      idx = (idx + 1) % 4;
      draw();
    }, 2200 / parseFloat(spd.value));
  };

  sel.onchange = () => { idx = 0; draw(); };
  spd.oninput = () => { document.getElementById('bp-v5-spd-lbl').textContent = parseFloat(spd.value).toFixed(1) + 'x'; restart(); };
  document.getElementById('bp-v5-toggle').onclick = () => { running = !running; restart(); };
  document.getElementById('bp-v5-step').onclick = () => { idx = (idx + 1) % 4; draw(); };

  draw();
  restart();
}

function initBioChallengeV5() {
  const diffSel = document.getElementById('ch-v5-diff');
  const host = document.getElementById('ch-v5-list');
  if (!diffSel || !host) return;
  let score = 0;

  const render = () => {
    const items = BIOCHALLENGE_DB_V5.filter(x => diffSel.value === 'ALL' || x.diff === diffSel.value);
    host.innerHTML = '';
    items.forEach(item => {
      const box = document.createElement('div');
      box.className = 'panel-card';
      box.style.marginBottom = '10px';
      box.innerHTML = `<small style="color:var(--accent);font-weight:700;">[${item.diff}] ${item.cat}</small><p style="margin:6px 0 8px;font-weight:600;">${item.q}</p>`;
      let done = false;
      item.opts.forEach((o, i) => {
        const b = document.createElement('button');
        b.className = 'ui-btn';
        b.style.cssText = 'display:block;width:100%;text-align:left;margin-bottom:5px;';
        b.textContent = `${String.fromCharCode(65+i)}. ${o}`;
        b.onclick = () => {
          if (done) return; done = true;
          if (i === item.ans) {
            b.classList.add('green-active');
            score += item.diff === 'Hard' ? 30 : item.diff === 'Medium' ? 20 : 10;
            document.getElementById('ch-v5-score').textContent = score;
          } else {
            b.classList.add('danger-active');
          }
        };
        box.appendChild(b);
      });
      host.appendChild(box);
    });
  };
  diffSel.onchange = render;
  render();
}

function initTaxonomyV5() {
  const s1 = document.getElementById('tax-v5-s1');
  const s2 = document.getElementById('tax-v5-s2');
  const out = document.getElementById('tax-v5-out');
  if (!s1 || !s2 || !out) return;
  s1.innerHTML = TAXONOMY_SPECIES_V5.map((s,i) => `<option value="${i}">${s.spesies} (${s.name})</option>`).join('');
  s2.innerHTML = TAXONOMY_SPECIES_V5.map((s,i) => `<option value="${i}" ${i===2?'selected':''}>${s.spesies} (${s.name})</option>`).join('');

  const update = () => {
    const a = TAXONOMY_SPECIES_V5[+s1.value], b = TAXONOMY_SPECIES_V5[+s2.value];
    const ranks = ['domain', 'kingdom', 'filum', 'kelas', 'ordo', 'famili', 'genus', 'spesies'];
    out.innerHTML = `
      <table style="width:100%;border-collapse:collapse;font-size:0.84rem;">
        <thead><tr style="background:rgba(56,189,248,0.15);"><th style="padding:8px;text-align:left;">Takson</th><th style="padding:8px;text-align:left;">${a.name}</th><th style="padding:8px;text-align:left;">${b.name}</th><th style="padding:8px;text-align:left;">Persamaan</th></tr></thead>
        <tbody>
          ${ranks.map(r => `<tr style="border-bottom:1px solid rgba(148,163,184,0.15);"><td style="padding:7px;text-transform:capitalize;font-weight:700;">${r}</td><td style="padding:7px;">${a[r]}</td><td style="padding:7px;">${b[r]}</td><td style="padding:7px;">${a[r]===b[r]?'✅ Sama':'❌ Berbeda'}</td></tr>`).join('')}
          <tr><td style="padding:7px;font-weight:700;">Ciri Khas</td><td style="padding:7px;">${a.ciri}</td><td style="padding:7px;">${b.ciri}</td><td style="padding:7px;">-</td></tr>
        </tbody>
      </table>`;
  };
  s1.onchange = update; s2.onchange = update; update();
}

function initBioinfoV5() {
  const inp = document.getElementById('dna-v5-input');
  const out = document.getElementById('dna-v5-result');
  if (!inp || !out) return;
  const CODONS = { AUG:"Met (Start)", GGC:"Gly", GGU:"Gly", GGA:"Gly", GGG:"Gly", UUC:"Phe", UUU:"Phe", GCC:"Ala", GCU:"Ala", GCA:"Ala", GCG:"Ala", UAA:"STOP", UAG:"STOP", UGA:"STOP" };
  const run = () => {
    const seq = inp.value.toUpperCase().replace(/[^ATGC]/g, '');
    inp.value = seq;
    const c = { A:0, T:0, G:0, C:0 };
    seq.split('').forEach(x => c[x]++);
    const gc = seq.length ? (((c.G + c.C) / seq.length) * 100).toFixed(1) : "0.0";
    const comp = seq.split('').map(b => ({A:'T',T:'A',G:'C',C:'G'}[b])).join('');
    const mrna = seq.split('').map(b => ({A:'U',T:'A',G:'C',C:'G'}[b])).join('');
    const triplets = mrna.match(/.{1,3}/g) || [];
    const aa = triplets.map(t => t.length===3 ? `${t} (${CODONS[t] || 'AA'})` : t).join(' → ');
    out.innerHTML = `
      <p><strong>Komposisi Basa (${seq.length} bp):</strong> A=${c.A}, T=${c.T}, G=${c.G}, C=${c.C} | <strong>Persentase GC (%GC):</strong> <span style="color:#10b981;font-weight:700;">${gc}%</span></p>
      <p><strong>DNA Komplemen (5'→3'):</strong> <code>${comp}</code></p>
      <p><strong>Transkrip mRNA (5'→3'):</strong> <code>${mrna}</code></p>
      <p><strong>Translasi Kodon & Asam Amino:</strong> <span style="color:#f59e0b;font-weight:600;">${aa}</span></p>
    `;
  };
  inp.oninput = run; run();
}

let ecoTimerV5 = null;
function initEcosystemV5() {
  const canvas = document.getElementById('eco-v5-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const start = () => {
    if (ecoTimerV5) clearInterval(ecoTimerV5);
    let prey = parseFloat(document.getElementById('eco-v5-prey').value);
    let pred = parseFloat(document.getElementById('eco-v5-pred').value);
    const hPrey = [prey], hPred = [pred];
    ecoTimerV5 = setInterval(() => {
      if (currentView !== 'ecosystem') { clearInterval(ecoTimerV5); return; }
      const dPrey = 0.08 * prey - 0.0022 * prey * pred;
      const dPred = 0.0009 * prey * pred - 0.06 * pred;
      prey = Math.max(2, Math.min(260, prey + dPrey));
      pred = Math.max(1, Math.min(140, pred + dPred));
      hPrey.push(prey); hPred.push(pred);
      if (hPrey.length > 50) { hPrey.shift(); hPred.shift(); }
      document.getElementById('eco-v5-stat').textContent = `Mangsa (Kelinci): ${Math.round(prey)} ekor | Predator (Serigala): ${Math.round(pred)} ekor`;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const plot = (arr, col, maxV) => {
        ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
        arr.forEach((v, i) => {
          const x = (i / 49) * (canvas.width - 30) + 15;
          const y = canvas.height - (v / maxV) * (canvas.height - 25) - 12;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
      };
      plot(hPrey, '#10b981', 260);
      plot(hPred, '#f43f5e', 140);
    }, 250);
  };
  document.getElementById('eco-v5-btn').onclick = start;
  start();
}

function initHistologyV5() {
  const sel = document.getElementById('histo-v5-sel');
  const info = document.getElementById('histo-v5-info');
  const canvas = document.getElementById('histo-v5-canvas');
  if (!sel || !canvas) return;
  const ctx = canvas.getContext('2d');
  sel.innerHTML = HISTOLOGY_DB_V5.map((h, i) => `<option value="${i}">[${h.group}] ${h.name}</option>`).join('');
  const render = () => {
    const h = HISTOLOGY_DB_V5[+sel.value];
    info.innerHTML = `<strong style="color:var(--accent);">${h.name} (${h.group})</strong><p style="margin-top:6px;font-size:0.85rem;">${h.ciri}</p>`;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 12; i++) {
      const x = 55 + (i % 4) * 75, y = 55 + Math.floor(i / 4) * 65;
      ctx.fillStyle = h.color + "55";
      ctx.beginPath(); ctx.ellipse(x, y, 28, 18, i * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = h.color; ctx.stroke();
      ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    }
  };
  sel.onchange = render; render();
}

function initAnatomy3DV5() {
  const sel = document.getElementById('anat-v5-sel');
  const out = document.getElementById('anat-v5-out');
  if (!sel || !out) return;
  const ORGANS = {
    jantung: { name: "Sistem Peredaran Darah — Jantung", parts: "Atrium Kanan & Kiri, Ventrikel Kanan & Kiri, Aorta, Arteri Pulmonalis", rel: "Bekerja sama dengan Sistem Pernapasan (paru-paru) untuk pertukaran O₂/CO₂ dan mengedarkan nutrisi dari Sistem Pencernaan ke seluruh sel tubuh." },
    ginjal: { name: "Sistem Ekskresi — Nefron Ginjal", parts: "Glomerulus, Kapsula Bowman, Tubulus Kontortus Proksimal, Lengkung Henle, Tubulus Distal", rel: "Menyaring zat sisa metabolisme nitrogen (urea) dari aliran darah Sistem Sirkulasi serta menjaga keseimbangan cairan dan tekanan darah." },
    saraf: { name: "Sistem Saraf — Otak & Neuron", parts: "Serebrum, Serebelum, Medula Oblongata, Badan Sel Neuron, Dendrit, Akson Bermielin", rel: "Mengkoordinasikan seluruh sistem organ tubuh melalui hantaran impuls listrik cepat dan sinapsis neurotransmiter." }
  };
  const render = () => {
    const o = ORGANS[sel.value];
    out.innerHTML = `<h3 style="color:var(--accent);">${o.name}</h3><p style="margin:6px 0;"><strong>Struktur Anatomi Utama:</strong> ${o.parts}</p><p><strong>Hubungan Antarorgan:</strong> ${o.rel}</p><button class="ui-btn active" style="margin-top:8px;" onclick="navigateTo('viewer3d')">🧊 Buka Model 3D Interaktif</button>`;
  };
  sel.onchange = render; render();
}

function renderHeatmapV5() {
  const host = document.getElementById('heatmap-v5-host');
  if (!host) return;
  const rows = (typeof compRows !== 'undefined' && compRows.length) ? compRows : [
    { name: "Kontrol (0%)", val: 10, unit: "%" },
    { name: "Perlakuan A (5%)", val: 35, unit: "%" },
    { name: "Perlakuan B (10%)", val: 68, unit: "%" },
    { name: "Perlakuan C (15%)", val: 94, unit: "%" }
  ];
  const maxV = Math.max(1, ...rows.map(r => parseFloat(r.val) || 1));
  host.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:10px;">` + rows.map(r => {
    const v = parseFloat(r.val) || 0;
    const ratio = v / maxV;
    const bg = ratio > 0.7 ? "rgba(244,63,94,0.75)" : ratio > 0.35 ? "rgba(245,158,11,0.75)" : "rgba(16,185,129,0.65)";
    return `<div style="background:${bg};padding:10px;border-radius:8px;text-align:center;color:#fff;font-weight:700;">${r.name}<br><span style="font-size:1.1rem;">${v}</span> ${r.unit || ''}</div>`;
  }).join('') + `</div>`;
}
