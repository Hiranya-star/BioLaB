// Bab 3 (Sel, Osmosis, Transpor Aktif & Klasifikasi), Bab 4 (Fisiologi & Saraf),
// Bab 5 (Sintesis Protein, Mendel & Dinamika Ekosistem)

window.MODULES_CELL_PHYSIO_GEN = {
  // ==========================================================================
  // 9. OSMOSIS & PLASMOLISIS SEL TUMBUHAN (RHOEO DISCOLOR)
  // ==========================================================================
  osmosis: {
    category: 'cell',
    title: '🔬 Osmosis & Plasmolisis Sel Tumbuhan (Rhoeo discolor)',
    state: { solution: 'isotonic', turgor: 1.0, waterMolecules: [] },
    init(s) {
      s.solution = 'isotonic'; s.turgor = 1.0;
      s.waterMolecules = Array.from({ length: 24 }, (_, i) => ({ angle: (i / 24) * Math.PI * 2, dist: 35 + Math.random() * 55, speed: 18 + Math.random() * 14 }));
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Teteskan Larutan pada Preparat Daun</div>
        <div class="btn-row">
          <button class="ui-btn ${s.solution === 'hypotonic' ? 'active' : ''}" onclick="setModProp('solution','hypotonic')">💧 Hipotonik (Akuades)</button>
          <button class="ui-btn ${s.solution === 'isotonic' ? 'green-active' : ''}" onclick="setModProp('solution','isotonic')">⚖️ Isotonik (0.9%)</button>
          <button class="ui-btn ${s.solution === 'hypertonic' ? 'danger-active' : ''}" onclick="setModProp('solution','hypertonic')">🧂 Hipertonik (Gula 20%)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const targetTurgor = s.solution === 'hypotonic' ? 1.15 : s.solution === 'hypertonic' ? 0.45 : 1.0;
      s.turgor += (targetTurgor - s.turgor) * dt * 2.2;
      s.waterMolecules.forEach(m => {
        if (s.solution === 'hypotonic') { m.dist -= m.speed * dt; if (m.dist < 12) m.dist = 88; }
        else if (s.solution === 'hypertonic') { m.dist += m.speed * dt; if (m.dist > 90) m.dist = 14; }
        else { m.dist += Math.sin(simTime * 3 + m.angle) * 8 * dt; }
      });
      const statusTxt = s.turgor > 1.06 ? 'Turgid (Tekanan Turgor Maksimum)' : s.turgor < 0.65 ? 'PLASMOLISIS (Membran Lepas!)' : 'Setimbang (Isotonik)';
      helpers.setMeters('Konsentrasi Luar', s.solution, 'Arah Difusi H₂O', s.solution === 'hypotonic' ? 'Endosmosis (Masuk)' : s.solution === 'hypertonic' ? 'Eksosmosis (Keluar)' : 'Masuk = Keluar', 'Volume Vakuola', `${Math.round(s.turgor * 85)}%`, statusTxt);
      helpers.pushChart(s.turgor * 80, s.solution === 'hypertonic' ? 20 : s.solution === 'hypotonic' ? 95 : 55);
      helpers.setFeedback(
        `Transpor Pasif Osmosis: ${statusTxt}`,
        s.solution === 'hypertonic'
          ? `<b>Mekanisme Plasmolisis (Eksosmosis):</b> Larutan sukrosa 20% bersifat <b>hipertonik</b> sehingga air keluar dari vakuola dan membran plasma terlepas dari dinding sel selulosa.`
          : s.solution === 'hypotonic'
          ? `<b>Kondisi Turgid (Endosmosis):</b> Akuades bersifat <b>hipotonik</b> sehingga air berosmosis masuk ke vakuola dan meningkatkan tekanan turgor.`
          : `<b>Kondisi Isotonik:</b> Potensial air intraseluler setimbang dengan lingkungan luar.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const mx = w * 0.5, my = h * 0.42;
      helpers.drawMicroscopeLens(ctx, mx, my, 122, 'Epidermis Bawah Daun Rhoeo discolor (400x)', () => {
        [-1, 0, 1].forEach(c => [-1, 0, 1].forEach(r => {
          const cellX = mx + c * 74, cellY = my + r * 52;
          ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.roundRect(cellX - 34, cellY - 23, 68, 46, 7); ctx.stroke();
          const vw = Math.min(62, 58 * s.turgor), vh = Math.min(40, 38 * s.turgor);
          ctx.fillStyle = 'rgba(168, 85, 247, 0.85)';
          ctx.beginPath(); ctx.roundRect(cellX - vw / 2, cellY - vh / 2, vw, vh, s.turgor < 0.75 ? 16 : 6); ctx.fill();
          ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 1.6; ctx.stroke();
        }));
        s.waterMolecules.forEach(m => {
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(mx + Math.cos(m.angle) * m.dist, my + Math.sin(m.angle) * m.dist * 0.75, 2.3, 0, Math.PI * 2); ctx.fill();
        });
      });
    }
  },

  // ==========================================================================
  // 10. TRANSPOR MEMBRAN AKTIF: POMPA NA+/K+ & ENDOSITOSIS (REKOMENDASI FITUR!)
  // ==========================================================================
  active_transport: {
    category: 'cell',
    title: '⚡ Transpor Aktif Membran (Pompa Na⁺/K⁺ & Endositosis)',
    state: { mode: 'pump', atpLevel: 85, cycle: 0 },
    init(s) { s.mode = 'pump'; s.atpLevel = 85; s.cycle = 0; },
    renderControls(s) {
      return `
        <div class="section-title">3. Mekanisme Transpor Melawan Gradien</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.mode === 'pump' ? 'active' : ''}" onclick="setModProp('mode','pump')">🔋 Pompa Ion Na⁺/K⁺</button>
          <button class="ui-btn ${s.mode === 'endo' ? 'green-active' : ''}" onclick="setModProp('mode','endo')">🫧 Endositosis (Fagositosis)</button>
        </div>
        <div class="control-label"><span>Ketersediaan Energi ATP Intraseluler</span><span class="val-tag">${s.atpLevel}%</span></div>
        <input type="range" min="0" max="100" value="${s.atpLevel}" oninput="setModProp('atpLevel', +this.value)">
      `;
    },
    update(s, dt, simTime, helpers) {
      const speed = s.atpLevel > 10 ? (s.atpLevel / 100) * 2.2 : 0;
      s.cycle += dt * speed;
      helpers.setMeters(
        'Jenis Transpor', s.mode === 'pump' ? 'Pompa Natrium-Kalium' : 'Transpor Makromolekul',
        'Rasio Ion / Vesikel', s.mode === 'pump' ? '3 Na⁺ Keluar : 2 K⁺ Masuk' : 'Pembentukan Fagosom',
        'Energi ATP', `${s.atpLevel}%`,
        s.atpLevel <= 10 ? 'TRANSPOR BERHENTI (ATP Habis!)' : 'Melawan Gradien Konsentrasi'
      );
      helpers.pushChart(s.atpLevel, speed * 42);
      helpers.setFeedback(
        s.mode === 'pump' ? 'Pompa Ion Na⁺/K⁺ (Transpor Aktif Primer)' : 'Endositosis (Pelipatan Membran Plasma)',
        s.atpLevel <= 10
          ? `<b>Energi ATP Habis:</b> Transpor aktif membutuhkan energi <b>ATP</b> karena memindahkan zat melawan gradien konsentrasi (dari konsentrasi rendah ke tinggi). Tanpa ATP, protein pembawa tidak dapat berubah konformasi.`
          : s.mode === 'pump'
          ? `<b>Mekanisme Pompa Na⁺/K⁺:</b> Setiap hidrolisis <b>1 molekul ATP</b> memfosforilasi protein transmembran sehingga memompa <b>3 ion Na⁺ keluar sel</b> dan memasukkan <b>2 ion K⁺ ke dalam sel</b> untuk menjaga potensial membran.`
          : `<b>Mekanisme Endositosis:</b> Membran fosfolipid bilayer melengkung ke dalam (invaginasi) menelan partikel padat (<i>fagositosis</i>) atau cairan (<i>pinositosis</i>) membentuk vesikel intraseluler dengan bantuan ATP.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42;
      // Fosfolipid Bilayer
      for (let x = -180; x <= 180; x += 18) {
        if (Math.abs(x) < 28) continue;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(cx + x, cy - 16, 6, 0, Math.PI * 2); ctx.arc(cx + x, cy + 16, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx + x, cy - 10); ctx.lineTo(cx + x, cy + 10); ctx.stroke();
      }

      if (s.mode === 'pump') {
        const openOut = Math.sin(s.cycle) > 0;
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.roundRect(cx - 24, cy - 28, 48, 56, 12); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 10px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText(openOut ? '3 Na⁺ ↑' : '2 K⁺ ↓', cx, cy + 4);
        ctx.fillStyle = '#34d399'; ctx.fillText('Ekstraseluler (Na⁺ Tinggi)', cx, cy - 48);
        ctx.fillStyle = '#c084fc'; ctx.fillText('Sitoplasma (K⁺ Tinggi + ATP)', cx, cy + 56);
      } else {
        const dip = ((Math.sin(s.cycle) + 1) / 2) * 38;
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx - 32, cy - 16); ctx.quadraticCurveTo(cx, cy - 16 + dip * 1.8, cx + 32, cy - 16); ctx.stroke();
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.arc(cx, cy - 22 + dip, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 11px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText('Invaginasi Membran Membentuk Vesikel', cx, cy + 62);
      }
    }
  },

  // ==========================================================================
  // 11. KLASIFIKASI 5 KINGDOM (WHITTAKER)
  // ==========================================================================
  kingdoms: {
    category: 'cell',
    title: '🧬 Laboratorium Klasifikasi 5 Kingdom (Whittaker)',
    state: { kingdom: 'monera', organelleMode: false },
    init(s) { s.kingdom = 'monera'; s.organelleMode = false; },
    renderControls(s) {
      return `
        <div class="section-title">3. Pilih Spesimen 5 Kingdom</div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.kingdom === 'monera' ? 'active' : ''}" onclick="setModProp('kingdom','monera')">🦠 Monera</button>
          <button class="ui-btn ${s.kingdom === 'protista' ? 'active' : ''}" onclick="setModProp('kingdom','protista')">🧫 Protista</button>
          <button class="ui-btn ${s.kingdom === 'fungi' ? 'active' : ''}" onclick="setModProp('kingdom','fungi')">🍄 Fungi</button>
        </div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.kingdom === 'plantae' ? 'green-active' : ''}" onclick="setModProp('kingdom','plantae')">🌿 Plantae</button>
          <button class="ui-btn ${s.kingdom === 'animalia' ? 'amber-active' : ''}" onclick="setModProp('kingdom','animalia')">🐾 Animalia</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn ${s.organelleMode ? 'active' : ''}" onclick="setModProp('organelleMode', !${s.organelleMode})">🔍 ${s.organelleMode ? 'Sembunyikan Label' : 'Pemindai Organel Sel'}</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const db = {
        monera: ['Prokariotik (Tanpa Membran Inti)', 'Peptidoglikan', 'Uniseluler', 'Bakteri & Cyanobacteria'],
        protista: ['Eukariotik (Membran Inti +)', 'Selulosa / Silika / Pelikel', 'Uniseluler / Koloni', 'Amoeba, Paramecium, Alga'],
        fungi: ['Eukariotik (Membran Inti +)', 'Zat Kitin (Heterotrof)', 'Uniseluler / Hifa', 'Rhizopus, Volvariella'],
        plantae: ['Eukariotik (Membran Inti +)', 'Selulosa + Kloroplas', 'Multiseluler (Autotrof)', 'Lumut, Paku, Tumbuhan Biji'],
        animalia: ['Eukariotik (Membran Inti +)', 'Tidak Ada Dinding Sel', 'Multiseluler (Heterotrof)', 'Invertebrata & Vertebrata']
      };
      const d = db[s.kingdom];
      helpers.setMeters('Tipe Sel', d[0], 'Dinding Sel', d[1], 'Organisasi Sel', d[2], d[3]);
      helpers.pushChart(s.kingdom === 'monera' ? 20 : s.kingdom === 'protista' ? 40 : s.kingdom === 'fungi' ? 60 : s.kingdom === 'plantae' ? 80 : 100, 75);
      helpers.setFeedback(`Klasifikasi 5 Kingdom — ${s.kingdom.toUpperCase()}`, `<b>Ciri Utama:</b> Tipe sel <b>${d[0]}</b>, penyusun dinding sel <b>${d[1]}</b>, organisasi tubuh <b>${d[2]}</b> (contoh: <i>${d[3]}</i>).`);
    },
    draw(ctx, w, h, s, helpers) {
      const mx = w * 0.5, my = h * 0.42;
      helpers.drawMicroscopeLens(ctx, mx, my, 118, `Mikroskop Struktur Sel Kingdom ${s.kingdom.toUpperCase()}`, () => {
        ctx.font = 'bold 9.5px Segoe UI'; ctx.textAlign = 'center';
        if (s.kingdom === 'monera') {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(mx - 65, my - 30, 130, 60, 30); ctx.stroke();
          ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(mx - 10, my, 18, 0, Math.PI * 1.7); ctx.stroke();
          if (s.organelleMode) { ctx.fillStyle = '#fbbf24'; ctx.fillText('Nukleoid & Peptidoglikan', mx, my - 38); }
        } else if (s.kingdom === 'protista') {
          ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(mx, my, 76, 34, -0.15, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(mx - 8, my, 13, 0, Math.PI * 2); ctx.fill();
          if (s.organelleMode) { ctx.fillStyle = '#fbbf24'; ctx.fillText('Makronukleus & Pelikel', mx, my - 44); }
        } else if (s.kingdom === 'fungi') {
          ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(mx - 85, my - 26, 170, 52, 12); ctx.stroke();
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(mx - 42, my, 10, 0, Math.PI * 2); ctx.arc(mx + 42, my, 10, 0, Math.PI * 2); ctx.fill();
          if (s.organelleMode) { ctx.fillStyle = '#fbbf24'; ctx.fillText('Dinding Kitin & Septa', mx, my - 36); }
        } else if (s.kingdom === 'plantae') {
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 5; ctx.strokeRect(mx - 72, my - 54, 144, 108);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.32)'; ctx.fillRect(mx - 42, my - 34, 80, 66);
          ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.ellipse(mx + 50, my - 28, 12, 6, 0.3, 0, Math.PI * 2); ctx.fill();
          if (s.organelleMode) { ctx.fillStyle = '#fbbf24'; ctx.fillText('Selulosa, Vakuola & Kloroplas', mx, my - 62); }
        } else {
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, 68, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(mx, my, 20, 0, Math.PI * 2); ctx.fill();
          if (s.organelleMode) { ctx.fillStyle = '#fbbf24'; ctx.fillText('Tanpa Dinding Sel', mx, my - 76); }
        }
      });
    }
  },

  // ==========================================================================
  // 12. KUNCI DETERMINASI DIKOTOM (12 SPESIMEN 3 KLASTER)
  // ==========================================================================
  taxonomy: {
    category: 'cell',
    title: '🌿 Kunci Determinasi Dikotom (12 Spesimen)',
    state: { group: 'plantae', specimenIdx: 0, userChoices: [] },
    init(s) { s.group = 'plantae'; s.specimenIdx = 0; s.userChoices = []; },
    renderControls(s) {
      const specsMap = { plantae: ['Lumut Daun', 'Paku Suplir', 'Melinjo', 'Mangga'], vertebrata: ['Ikan Mas', 'Katak', 'Kadal', 'Elang Jawa'], invertebrata: ['Ubur-ubur', 'Cacing Tanah', 'Belalang', 'Bintang Laut'] };
      const list = specsMap[s.group], step = s.userChoices.length;
      let qHtml = '';
      if (s.group === 'plantae') {
        if (step === 0) qHtml = `<button class="ui-btn" onclick="chooseDichotomy('1a')">1a. Tidak berpembuluh (Talus)</button><button class="ui-btn" onclick="chooseDichotomy('1b')">1b. Berpembuluh (Kormus)</button>`;
        else if (step === 1 && s.userChoices[0] === '1b') qHtml = `<button class="ui-btn" onclick="chooseDichotomy('2a')">2a. Berkembang biak dengan spora</button><button class="ui-btn" onclick="chooseDichotomy('2b')">2b. Berkembang biak dengan biji</button>`;
        else if (step === 2 && s.userChoices[1] === '2b') qHtml = `<button class="ui-btn" onclick="chooseDichotomy('3a')">3a. Biji terbuka (Strobilus)</button><button class="ui-btn" onclick="chooseDichotomy('3b')">3b. Biji tertutup daging buah</button>`;
        else qHtml = `<button class="ui-btn green-active" onclick="setModProp('userChoices', [])">🔄 Ulangi Identifikasi</button>`;
      } else if (s.group === 'vertebrata') {
        if (step === 0) qHtml = `<button class="ui-btn" onclick="chooseDichotomy('1a')">1a. Bernapas dengan insang</button><button class="ui-btn" onclick="chooseDichotomy('1b')">1b. Bernapas dengan paru-paru / kulit</button>`;
        else if (step === 1 && s.userChoices[0] === '1b') qHtml = `<button class="ui-btn" onclick="chooseDichotomy('2a')">2a. Metamorfosis & kulit lembap</button><button class="ui-btn" onclick="chooseDichotomy('2b')">2b. Non-metamorfosis & kulit kering/berbulu</button>`;
        else if (step === 2 && s.userChoices[1] === '2b') qHtml = `<button class="ui-btn" onclick="chooseDichotomy('3a')">3a. Poikiloterm & sisik zat tanduk</button><button class="ui-btn" onclick="chooseDichotomy('3b')">3b. Homoioterm & tertutup bulu</button>`;
        else qHtml = `<button class="ui-btn green-active" onclick="setModProp('userChoices', [])">🔄 Ulangi Identifikasi</button>`;
      } else {
        if (step === 0) qHtml = `<button class="ui-btn" onclick="chooseDichotomy('1a')">1a. Simetri radial & sel penyengat</button><button class="ui-btn" onclick="chooseDichotomy('1b')">1b. Tanpa knidosit (sel penyengat)</button>`;
        else if (step === 1 && s.userChoices[0] === '1b') qHtml = `<button class="ui-btn" onclick="chooseDichotomy('2a')">2a. Tubuh beruas lunak & klitelum</button><button class="ui-btn" onclick="chooseDichotomy('2b')">2b. Eksoskeleton kitin / duri kapur</button>`;
        else if (step === 2 && s.userChoices[1] === '2b') qHtml = `<button class="ui-btn" onclick="chooseDichotomy('3a')">3a. Kaki beruas (3 pasang) & bersayap</button><button class="ui-btn" onclick="chooseDichotomy('3b')">3b. Duri kapur & sistem ambulakral</button>`;
        else qHtml = `<button class="ui-btn green-active" onclick="setModProp('userChoices', [])">🔄 Ulangi Identifikasi</button>`;
      }
      return `
        <div class="section-title">3. Klaster Taksonomi & 12 Spesimen Uji</div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.group === 'plantae' ? 'green-active' : ''}" onclick="setModProp('group','plantae'); setModProp('specimenIdx',0); setModProp('userChoices',[])">🌿 Tumbuhan</button>
          <button class="ui-btn ${s.group === 'vertebrata' ? 'amber-active' : ''}" onclick="setModProp('group','vertebrata'); setModProp('specimenIdx',0); setModProp('userChoices',[])">🦅 Vertebrata</button>
          <button class="ui-btn ${s.group === 'invertebrata' ? 'active' : ''}" onclick="setModProp('group','invertebrata'); setModProp('specimenIdx',0); setModProp('userChoices',[])">🦋 Invertebrata</button>
        </div>
        <div class="btn-row" style="margin-bottom:5px;">
          ${list.map((sp, i) => `<button class="ui-btn ${s.specimenIdx === i ? 'active' : ''}" onclick="setModProp('specimenIdx',${i}); setModProp('userChoices',[])">${sp}</button>`).join('')}
        </div>
        <div class="btn-col">${qHtml}</div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const db = {
        plantae: [
          { path: ['1a'], name: 'Polytrichum commune', div: 'Bryophyta (Lumut Daun)', hint: 'Belum memiliki xilem & floem sejati.' },
          { path: ['1b', '2a'], name: 'Adiantum cuneatum', div: 'Pteridophyta (Paku Suplir)', hint: 'Berpembuluh sejati & berkembang biak dengan spora.' },
          { path: ['1b', '2b', '3a'], name: 'Gnetum gnemon', div: 'Gymnospermae (Melinjo)', hint: 'Berbiji terbuka tidak terlindung daging buah.' },
          { path: ['1b', '2b', '3b'], name: 'Mangifera indica', div: 'Angiospermae (Mangga)', hint: 'Berbiji tertutup dalam daging buah.' }
        ],
        vertebrata: [
          { path: ['1a'], name: 'Cyprinus carpio', div: 'Pisces (Ikan Mas)', hint: 'Bernapas dengan insang & poikiloterm.' },
          { path: ['1b', '2a'], name: 'Rana sp.', div: 'Amphibia (Katak)', hint: 'Mengalami metamorfosis & kulit lembap.' },
          { path: ['1b', '2b', '3a'], name: 'Eutropis multifasciata', div: 'Reptilia (Kadal)', hint: 'Poikiloterm & bersisik zat tanduk kering.' },
          { path: ['1b', '2b', '3b'], name: 'Spizaetus bartelsi', div: 'Aves (Elang Jawa)', hint: 'Homoioterm & tubuh tertutup bulu.' }
        ],
        invertebrata: [
          { path: ['1a'], name: 'Aurelia aurita', div: 'Cnidaria (Ubur-ubur)', hint: 'Simetri radial & memiliki sel penyengat knidosit.' },
          { path: ['1b', '2a'], name: 'Lumbricus terrestris', div: 'Annelida (Cacing Tanah)', hint: 'Tubuh beruas lunak dengan klitelum.' },
          { path: ['1b', '2b', '3a'], name: 'Valanga nigricornis', div: 'Arthropoda (Belalang)', hint: 'Eksoskeleton kitin & 3 pasang kaki beruas.' },
          { path: ['1b', '2b', '3b'], name: 'Asterias forbesi', div: 'Echinodermata (Bintang Laut)', hint: 'Kulit berduri kapur & sistem ambulakral.' }
        ]
      };
      const target = db[s.group][s.specimenIdx];
      const isWrong = s.userChoices.some((ch, idx) => ch !== target.path[idx]);
      const isComplete = !isWrong && s.userChoices.length === target.path.length;
      helpers.setMeters('Jalur Pilihan', s.userChoices.join(' → ') || 'Belum dipilih', 'Status', isWrong ? '❌ Salah' : isComplete ? '✅ Tepat' : '⏳ Proses', 'Nama Ilmiah', isComplete ? target.name : '???', isComplete ? target.div : 'Pilih 1a / 1b');
      helpers.pushChart(isComplete ? 100 : isWrong ? 15 : s.userChoices.length * 30, 80);
      helpers.setFeedback(isComplete ? `✅ Berhasil: ${target.name} (${target.div})` : '🔍 Identifikasi Spesimen dengan Kunci Determinasi', `<b>Petunjuk Morfologi:</b> ${target.hint}`);
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42; ctx.textAlign = 'center';
      const iconsMap = { plantae: ['🌿 Lumut Daun', '🌱 Paku Suplir', '🌲 Melinjo', '🥭 Mangga'], vertebrata: ['🐟 Ikan Mas', '🐸 Katak', '🦎 Kadal', '🦅 Elang Jawa'], invertebrata: ['🪼 Ubur-ubur', '🪱 Cacing Tanah', '🦗 Belalang', '⭐ Bintang Laut'] };
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(cx - 140, cy - 108, 280, 34, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12.5px Segoe UI'; ctx.fillText(`Spesimen Uji: ${iconsMap[s.group][s.specimenIdx]}`, cx, cy - 86);
      ctx.fillStyle = '#cbd5e1'; ctx.font = '12px Segoe UI'; ctx.fillText(`Jalur Pilihan: ${s.userChoices.join('  →  ') || '(Klik 1a atau 1b di sidebar)'}`, cx, cy);
    }
  },

  // ==========================================================================
  // 13. SISTEM SARAF & POTENSIAL AKSI SINAPSIS (REKOMENDASI FITUR!)
  // ==========================================================================
  neuron: {
    category: 'physio',
    title: '⚡ Sistem Saraf: Potensial Aksi & Sinapsis',
    state: { stimulus: 70, myelin: true, drug: 'normal', pulsePos: 0 },
    init(s) { s.stimulus = 70; s.myelin = true; s.drug = 'normal'; s.pulsePos = 0; },
    renderControls(s) {
      return `
        <div class="section-title">3. Rangsangan Impuls & Kondisi Sinapsis</div>
        <div class="control-label"><span>Kekuatan Rangsangan (Ambang ≥ 55 mV)</span><span class="val-tag">${s.stimulus} mV</span></div>
        <input type="range" min="20" max="100" value="${s.stimulus}" oninput="setModProp('stimulus', +this.value)">
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.myelin ? 'green-active' : ''}" onclick="setModProp('myelin', !${s.myelin})">🧬 ${s.myelin ? 'Akson Bermielin (Cepat)' : 'Tanpa Mielin (Lambat)'}</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn ${s.drug === 'normal' ? 'active' : ''}" onclick="setModProp('drug','normal')">⚖️ Normal</button>
          <button class="ui-btn ${s.drug === 'caffeine' ? 'amber-active' : ''}" onclick="setModProp('drug','caffeine')">☕ Kafein (Stimulan)</button>
          <button class="ui-btn ${s.drug === 'anesthetic' ? 'danger-active' : ''}" onclick="setModProp('drug','anesthetic')">💉 Anestesi (Blokir Na⁺)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const passedThreshold = s.stimulus >= 55 && s.drug !== 'anesthetic';
      const speed = passedThreshold ? (s.myelin ? 1.8 : 0.65) * (s.drug === 'caffeine' ? 1.35 : 1.0) : 0;
      s.pulsePos = passedThreshold ? (s.pulsePos + dt * speed) % 1.0 : 0;

      helpers.setMeters(
        'Hukum All-or-None', s.stimulus >= 55 ? 'Melampaui Ambang (Depolarisasi)' : 'Di Bawah Ambang (Gagal)',
        'Konduksi Akson', s.myelin ? 'Saltatori (Melompat di Nodus Ranvier)' : 'Kontinu (Lambat)',
        'Celah Sinapsis', s.drug === 'anesthetic' ? 'Kanal Na⁺ Diblokir!' : passedThreshold ? 'Asetilkolin Dilepaskan' : 'Istirahat (-70 mV)',
        passedThreshold ? 'IMPULS MERAMBAT!' : 'POLARISASI ISTIRAHAT'
      );
      helpers.pushChart(passedThreshold ? (Math.sin(s.pulsePos * Math.PI * 2) + 1) * 45 + 10 : 15, s.stimulus);
      helpers.setFeedback(
        'Mekanisme Penghantaran Impuls Saraf (Depolarisasi & Sinapsis)',
        s.drug === 'anesthetic'
          ? `<b>Efek Obat Anestesi Lokal (Lidokain):</b> Memblokir kanal ion <b>Na⁺</b> pada membran akson sehingga tidak terjadi depolarisasi dan sinyal rasa sakit gagal diteruskan ke otak.`
          : s.stimulus < 55
          ? `<b>Hukum All-or-None:</b> Rangsangan (${s.stimulus} mV) belum mencapai ambang batas (-55 mV) sehingga potensial aksi tidak terbentuk. Naikkan kekuatan rangsangan hingga ≥ 55 mV!`
          : `<b>Konduksi Saltatori & Sinapsis:</b> Masuknya ion <b>Na⁺</b> memicu depolarisasi yang melompat cepat dari satu <b>Nodus Ranvier</b> ke nodus berikutnya, lalu memicu vesikel sinapsis melepaskan neurotransmiter (<i>asetilkolin</i>) ke neuron pascasinaps.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42;
      // Badan sel & dendrit kiri
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(cx - 150, cy, 26, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - 124, cy); ctx.lineTo(cx + 120, cy); ctx.stroke();

      if (s.myelin) {
        [-85, -25, 35, 90].forEach(mx => {
          ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.roundRect(cx + mx - 20, cy - 11, 40, 22, 8); ctx.fill();
        });
      }
      // Terminal sinapsis kanan
      ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(cx + 132, cy, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#34d399'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx + 166, cy, 16, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke();

      if (s.pulsePos > 0) {
        const px = cx - 124 + s.pulsePos * 255;
        ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(px, cy, 9, 0, Math.PI * 2); ctx.fill();
      }
    }
  },

  // ==========================================================================
  // 14. FISIOLOGI JANTUNG 4 RUANG & MONITOR EKG
  // ==========================================================================
  heart: {
    category: 'physio',
    title: '🫀 Fisiologi Jantung 4 Ruang & Monitor EKG',
    state: { activity: 1, plaque: 0, beatPhase: 0 },
    init(s) { s.activity = 1; s.plaque = 0; s.beatPhase = 0; },
    renderControls(s) {
      return `
        <div class="section-title">3. Aktivitas Fisik & Kesehatan Pembuluh</div>
        <div class="btn-row" style="margin-bottom:6px;">
          <button class="ui-btn ${s.activity === 1 ? 'green-active' : ''}" onclick="setModProp('activity',1)">🧘 Istirahat</button>
          <button class="ui-btn ${s.activity === 2 ? 'active' : ''}" onclick="setModProp('activity',2)">🚶 Jalan Cepat</button>
          <button class="ui-btn ${s.activity === 3 ? 'amber-active' : ''}" onclick="setModProp('activity',3)">🏃 Lari Sprint</button>
        </div>
        <div class="control-label"><span>Plak Kolesterol (Aterosklerosis)</span><span class="val-tag">${s.plaque}%</span></div>
        <input type="range" min="0" max="75" value="${s.plaque}" oninput="setModProp('plaque', +this.value)">
      `;
    },
    update(s, dt, simTime, helpers) {
      const bpm = Math.round((s.activity === 1 ? 72 : s.activity === 2 ? 115 : 165) + s.plaque * 0.35);
      const sys = Math.round(115 + (s.activity - 1) * 20 + s.plaque * 0.7);
      const dia = Math.round(75 + (s.activity - 1) * 8 + s.plaque * 0.4);
      s.beatPhase += (bpm / 60) * dt * Math.PI * 2;
      const p = s.beatPhase % (Math.PI * 2);
      const ecg = (p > 2.2 && p < 2.6) ? 95 : Math.sin(p) * 8;
      helpers.setMeters('Frekuensi Jantung', `${bpm} BPM`, 'Tekanan Darah', `${sys}/${dia} mmHg`, 'Aliran Koroner', `${Math.max(20, 100 - s.plaque)}%`, s.plaque > 50 ? 'HIPERTENSI!' : 'Sirkulasi Ganda Normal');
      helpers.pushChart(ecg, bpm / 2);
      helpers.setFeedback(`Sistem Peredaran Darah Ganda (${bpm} BPM | ${sys}/${dia} mmHg)`, `<b>Siklus Jantung:</b> Bilik kiri memompa darah kaya O₂ ke seluruh tubuh melalui aorta. Gelombang QRS pada monitor menunjukkan kontraksi bilik (sistol).`);
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42, pulse = 1 + Math.sin(s.beatPhase) * 0.08;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(pulse, pulse);
      ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.roundRect(-85, -68, 80, 50, 16); ctx.roundRect(-85, -10, 80, 86, 22); ctx.fill();
      ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.roundRect(5, -68, 80, 50, 16); ctx.roundRect(5, -10, 80, 86, 22); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10.5px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('Serambi Kanan', -45, -40); ctx.fillText('Bilik Kanan (CO₂)', -45, 36);
      ctx.fillText('Serambi Kiri', 45, -40); ctx.fillText('Bilik Kiri (O₂)', 45, 36);
      ctx.restore();
    }
  },

  // ==========================================================================
  // 15. LAB UJI ZAT MAKANAN (LUGOL, BENEDICT, BIURET, KERTAS BURAM)
  // ==========================================================================
  food_test: {
    category: 'physio',
    title: '🧪 Lab Uji Zat Makanan (Lugol, Benedict, Biuret)',
    state: { food: 'nasi', reagent: 'lugol', heated: false },
    init(s) { s.food = 'nasi'; s.reagent = 'lugol'; s.heated = false; },
    renderControls(s) {
      return `
        <div class="section-title">3. Pilih Bahan Makanan Uji</div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.food === 'nasi' ? 'active' : ''}" onclick="setModProp('food','nasi')">🍚 Nasi</button>
          <button class="ui-btn ${s.food === 'glukosa' ? 'active' : ''}" onclick="setModProp('food','glukosa')">🍯 Glukosa</button>
          <button class="ui-btn ${s.food === 'putih_telur' ? 'active' : ''}" onclick="setModProp('food','putih_telur')">🥚 Putih Telur</button>
          <button class="ui-btn ${s.food === 'minyak' ? 'active' : ''}" onclick="setModProp('food','minyak')">🥜 Minyak</button>
        </div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.reagent === 'lugol' ? 'green-active' : ''}" onclick="setModProp('reagent','lugol')">Lugol</button>
          <button class="ui-btn ${s.reagent === 'benedict' ? 'green-active' : ''}" onclick="setModProp('reagent','benedict')">Benedict</button>
          <button class="ui-btn ${s.reagent === 'biuret' ? 'green-active' : ''}" onclick="setModProp('reagent','biuret')">Biuret</button>
          <button class="ui-btn ${s.reagent === 'paper' ? 'green-active' : ''}" onclick="setModProp('reagent','paper')">Kertas Buram</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn ${s.heated ? 'danger-active' : 'amber-active'}" onclick="setModProp('heated', !${s.heated})">🔥 ${s.heated ? 'Matikan Bunsen' : 'Panaskan Tabung (Bunsen)'}</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      let resultColor = 'Tidak Berubah', isPositive = false;
      if (s.reagent === 'lugol' && s.food === 'nasi') { resultColor = 'Biru Kehitaman (Positif Amilum!)'; isPositive = true; }
      else if (s.reagent === 'benedict' && s.food === 'glukosa') { resultColor = s.heated ? 'Merah Bata (Positif Glukosa!)' : 'Biru (Perlu Dipanaskan!)'; isPositive = s.heated; }
      else if (s.reagent === 'biuret' && s.food === 'putih_telur') { resultColor = 'Ungu / Violet (Positif Protein!)'; isPositive = true; }
      else if (s.reagent === 'paper' && s.food === 'minyak') { resultColor = 'Noda Transparan (Positif Lemak!)'; isPositive = true; }
      helpers.setMeters('Sampel', s.food.toUpperCase(), 'Reagen', s.reagent.toUpperCase(), 'Hasil Reaksi', resultColor, isPositive ? '✅ UJI POSITIF!' : 'Uji Negatif');
      helpers.pushChart(isPositive ? 95 : 20, s.heated ? 85 : 25);
      helpers.setFeedback(`Uji Zat Makanan: ${resultColor}`, `<b>Prinsip Kimia:</b> Lugol + Amilum → Biru Kehitaman; Benedict + Glukosa + Panas → Endapan Merah Bata (Cu₂O); Biuret + Protein → Ungu; Kertas Buram + Lemak → Transparan.`);
    },
    draw(ctx, w, h, s, helpers) {
      const cx = w * 0.5, cy = h * 0.43;
      if (s.reagent === 'paper') {
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(cx - 85, cy - 65, 170, 120);
        if (s.food === 'minyak') { ctx.fillStyle = 'rgba(251, 191, 36, 0.55)'; ctx.beginPath(); ctx.arc(cx, cy - 5, 36, 0, Math.PI * 2); ctx.fill(); }
        return;
      }
      let liqCol = 'rgba(56, 189, 248, 0.45)';
      if (s.reagent === 'lugol') liqCol = s.food === 'nasi' ? 'rgba(15, 23, 42, 0.92)' : 'rgba(180, 83, 9, 0.65)';
      if (s.reagent === 'benedict') liqCol = (s.food === 'glukosa' && s.heated) ? 'rgba(220, 38, 38, 0.85)' : 'rgba(2, 132, 199, 0.6)';
      if (s.reagent === 'biuret') liqCol = s.food === 'putih_telur' ? 'rgba(147, 51, 234, 0.85)' : 'rgba(56, 189, 248, 0.5)';
      helpers.drawGlassVessel(ctx, cx, cy - 10, 68, 190, 0.55, liqCol);
      if (s.heated) {
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(cx, cy + 98, 14, 0, Math.PI * 2); ctx.fill();
      }
    }
  },

  // ==========================================================================
  // 16. SINTESIS PROTEIN & MUTASI DNA (PENJELASAN RINCI PER AKSI!)
  // ==========================================================================
  protein_synth: {
    category: 'genetics',
    title: '🧬 Sintesis Protein (Transkripsi-Translasi) & Mutasi DNA',
    state: {
      dnaStrand: 'TAC-GGA-CTT-ATT',
      mutationType: 'normal',
      ribosomePos: 0,
      actionTitle: 'Kondisi Awal: Gen Hemoglobin Normal (Wild-Type)'
    },
    init(s) {
      s.dnaStrand = 'TAC-GGA-CTT-ATT';
      s.mutationType = 'normal';
      s.ribosomePos = 0;
      s.actionTitle = 'Kondisi Awal: Gen Hemoglobin Normal (Wild-Type)';
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Uji Mutasi Titik (Klik Aksi untuk Melihat Dampak)</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.mutationType === 'normal' ? 'green-active' : ''}" onclick="triggerProteinAction('normal','TAC-GGA-CTT-ATT','Aksi: Mengembalikan Urutan DNA Normal (Wild-Type)')">✅ DNA Normal</button>
          <button class="ui-btn ${s.mutationType === 'silent' ? 'active' : ''}" onclick="triggerProteinAction('silent','TAC-GGG-CTT-ATT','Aksi: Mutasi Diam (Substitusi Basa ke-6: A → G)')">🤫 Silent Mutation</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn ${s.mutationType === 'missense' ? 'amber-active' : ''}" onclick="triggerProteinAction('missense','TAC-GGA-CAT-ATT','Aksi: Mutasi Salah Arti (Substitusi Basa ke-8: T → A)')">⚠️ Missense (Anemia Sabit)</button>
          <button class="ui-btn ${s.mutationType === 'nonsense' ? 'danger-active' : ''}" onclick="triggerProteinAction('nonsense','TAC-GGA-CTT-ATC','Aksi: Mutasi Tanpa Arti (Substitusi Basa ke-12: T → C)')">🛑 Nonsense (Kodon Stop)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      s.ribosomePos = (s.ribosomePos + dt * 0.45) % 1.0;
      const info = {
        normal: ['AUG - CCU - GAA - UAA', 'Met - Pro - Glu - STOP', 'Hemoglobin Normal (Fungsional 100%)'],
        silent: ['AUG - CCC - GAA - UAA', 'Met - Pro - Glu - STOP', 'Silent: Kodon CCU → CCC tetap Prolin'],
        missense: ['AUG - CCU - GUA - UAA', 'Met - Pro - Val - STOP', 'Missense: Glutamat → Valin (Anemia Sel Sabit)'],
        nonsense: ['AUG - CCU - GAA - UAG', 'Met - Pro - Glu - STOP', 'Nonsense: Muncul Kodon Stop UAG']
      };
      const cur = info[s.mutationType];
      helpers.setMeters('DNA Template', s.dnaStrand, 'Kodon mRNA', cur[0], 'Polipeptida', cur[1], cur[2]);
      helpers.pushChart(s.mutationType === 'normal' ? 100 : s.mutationType === 'silent' ? 95 : 40, s.ribosomePos * 100);

      const actionExplanations = {
        normal: `<b>Penjelasan Aksi (DNA Normal):</b> Untai DNA template <code>3'-TAC-GGA-CTT-ATT-5'</code> ditranskripsi oleh enzim <b>RNA Polimerase</b> di nukleus menjadi mRNA <code>5'-AUG-CCU-GAA-UAA-3'</code>. Saat ribosom membaca kodon di sitoplasma, terbentuk rantai polipeptida normal <b>Metionin – Prolin – Asam Glutamat</b>.`,
        silent: `<b>Penjelasan Aksi (Mutasi Diam / Silent Mutation):</b> Terjadi substitusi basa ke-6 pada DNA (<b>A → G</b>) sehingga kodon kedua mRNA berubah dari <code>CCU</code> menjadi <code>CCC</code>. Karena kode genetik bersifat <i>degenerat</i> (sinonim), baik CCU maupun CCC sama-sama menyandi asam amino <b>Prolin</b> sehingga struktur protein tidak berubah sama sekali.`,
        missense: `<b>Penjelasan Aksi (Mutasi Salah Arti / Missense Mutation):</b> Substitusi basa ke-8 pada DNA (<b>T → A</b>) mengubah kodon ketiga mRNA dari <code>GAA</code> (Asam Glutamat, hidrofilik) menjadi <code>GUA</code> (<b>Valin</b>, hidrofobik). Perubahan satu asam amino ini menyebabkan molekul hemoglobin menggumpal dan sel darah merah berbentuk bulan sabit (<i>Sickle Cell Anemia</i>).`,
        nonsense: `<b>Penjelasan Aksi (Mutasi Tanpa Arti / Nonsense Mutation):</b> Substitusi basa DNA mengubah kodon pengkode asam amino menjadi <b>kodon terminasi / STOP (UAG)</b> lebih awal. Akibatnya, ribosom menghentikan proses translasi secara prematur dan menghasilkan polipeptida pendek yang tidak fungsional.`
      };
      helpers.setFeedback(s.actionTitle, actionExplanations[s.mutationType]);
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(cx - 190, cy - 74, 380, 36, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 13.5px Courier New'; ctx.fillText(`DNA 3':  ${s.dnaStrand}  :5'`, cx, cy - 51);

      const mrnaMap = { normal: 'AUG - CCU - GAA - UAA', silent: 'AUG - CCC - GAA - UAA', missense: 'AUG - CCU - GUA - UAA', nonsense: 'AUG - CCU - GAA - UAG' };
      ctx.fillStyle = 'rgba(52, 211, 153, 0.2)'; ctx.strokeStyle = '#34d399';
      ctx.beginPath(); ctx.roundRect(cx - 190, cy - 16, 380, 36, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#34d399'; ctx.fillText(`mRNA 5': ${mrnaMap[s.mutationType]} :3'`, cx, cy + 7);

      // Ribosom bergerak membaca kodon mRNA
      const riboX = cx - 135 + Math.floor(s.ribosomePos * 4) * 90;
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(riboX - 34, cy - 22, 68, 48, 14); ctx.stroke();

      const aaMap = { normal: ['Met', 'Prolin', 'Glutamat', 'STOP'], silent: ['Met', 'Prolin', 'Glutamat', 'STOP'], missense: ['Met', 'Prolin', 'VALIN!', 'STOP'], nonsense: ['Met', 'Prolin', 'Glutamat', 'STOP (UAG)'] };
      const colors = ['#38bdf8', '#c084fc', s.mutationType === 'missense' ? '#f43f5e' : '#34d399', '#fbbf24'];
      aaMap[s.mutationType].forEach((aa, idx) => {
        const ax = cx - 135 + idx * 90;
        ctx.fillStyle = colors[idx]; ctx.beginPath(); ctx.arc(ax, cy + 66, 21, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#020617'; ctx.font = 'bold 9.5px Segoe UI'; ctx.fillText(aa, ax, cy + 69);
      });
    }
  },

  // ==========================================================================
  // 17. PERSILANGAN GENETIKA HUKUM MENDEL
  // ==========================================================================
  mendel: {
    category: 'genetics',
    title: '🌱 Persilangan Genetika Custom (Hukum I & II Mendel)',
    state: { mode: 'mono', p1: 'Bb', p2: 'Bb', dominance: 'full' },
    init(s) { s.mode = 'mono'; s.p1 = 'Bb'; s.p2 = 'Bb'; s.dominance = 'full'; },
    renderControls(s) {
      return `
        <div class="section-title">3. Custom Genotipe Induk (P₁) & Pola Pewarisan</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.mode === 'mono' ? 'green-active' : ''}" onclick="setModProp('mode','mono')">🧬 Monohibrid Custom</button>
          <button class="ui-btn ${s.mode === 'dihybrid' ? 'active' : ''}" onclick="setModProp('mode','dihybrid')">🌿 Dihibrid (BbKk × BbKk)</button>
        </div>
        ${s.mode === 'mono' ? `
          <div class="control-label"><span>Induk 1 (♂): ${s.p1} | Induk 2 (♀): ${s.p2}</span></div>
          <div class="btn-row" style="margin-bottom:4px;">
            <button class="ui-btn ${s.p1 === 'BB' ? 'active' : ''}" onclick="setModProp('p1','BB')">♂ BB</button>
            <button class="ui-btn ${s.p1 === 'Bb' ? 'active' : ''}" onclick="setModProp('p1','Bb')">♂ Bb</button>
            <button class="ui-btn ${s.p1 === 'bb' ? 'active' : ''}" onclick="setModProp('p1','bb')">♂ bb</button>
            <button class="ui-btn ${s.p2 === 'BB' ? 'amber-active' : ''}" onclick="setModProp('p2','BB')">♀ BB</button>
            <button class="ui-btn ${s.p2 === 'Bb' ? 'amber-active' : ''}" onclick="setModProp('p2','Bb')">♀ Bb</button>
            <button class="ui-btn ${s.p2 === 'bb' ? 'amber-active' : ''}" onclick="setModProp('p2','bb')">♀ bb</button>
          </div>
          <div class="btn-row">
            <button class="ui-btn ${s.dominance === 'full' ? 'green-active' : ''}" onclick="setModProp('dominance','full')">Dominan Penuh</button>
            <button class="ui-btn ${s.dominance === 'inter' ? 'amber-active' : ''}" onclick="setModProp('dominance','inter')">Intermediet (Semidominan)</button>
          </div>
        ` : `<div style="font-size:10.5px; color:#cbd5e1;">Persilangan 2 sifat beda menghasilkan rasio fenotipe klasik 9 : 3 : 3 : 1.</div>`}
      `;
    },
    update(s, dt, simTime, helpers) {
      if (s.mode === 'mono') {
        const g1 = [s.p1[0], s.p1[1]], g2 = [s.p2[0], s.p2[1]], kids = [];
        g1.forEach(a => g2.forEach(b => kids.push(a === 'B' || b === 'B' ? (a === b ? 'BB' : 'Bb') : 'bb')));
        const cBB = kids.filter(k => k === 'BB').length, cBb = kids.filter(k => k === 'Bb').length, cbb = kids.filter(k => k === 'bb').length;
        const phenoTxt = s.dominance === 'full' ? `${(cBB + cBb) * 25}% Bulat : ${cbb * 25}% Keriput` : `${cBB * 25}% Bulat : ${cBb * 25}% Oval : ${cbb * 25}% Keriput`;
        helpers.setMeters('Induk (P₁)', `${s.p1} × ${s.p2}`, 'Rasio Genotipe', `${cBB} BB : ${cBb} Bb : ${cbb} bb`, 'Rasio Fenotipe', phenoTxt, s.dominance === 'full' ? 'Dominansi Penuh' : 'Sifat Intermediet');
        helpers.pushChart((cBB + cBb) * 25, cbb * 25);
        helpers.setFeedback(`Persilangan Monohibrid (${s.p1} × ${s.p2})`, `<b>Hasil Diagram Punnett:</b> Rasio genotipe <b>${cBB} BB : ${cBb} Bb : ${cbb} bb</b> dengan rasio fenotipe <b>${phenoTxt}</b>.`);
      } else {
        helpers.setMeters('Induk Dihibrid', 'BbKk × BbKk', 'Macam Gamet', '4 Jenis (BK, Bk, bK, bk)', 'Rasio Fenotipe F₂', '9 : 3 : 3 : 1', 'Hukum II Mendel');
        helpers.pushChart(56.25, 18.75);
        helpers.setFeedback('Persilangan Dihibrid (BbKk × BbKk) — Hukum II Mendel', '<b>Hukum Asortasi Bebas:</b> Alel B/b dan K/k berpisah bebas saat Meiosis I membentuk rasio fenotipe <b>9 : 3 : 3 : 1</b>.');
      }
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42; ctx.textAlign = 'center';
      if (s.mode === 'mono') {
        const topG = [s.p1[0], s.p1[1]], leftG = [s.p2[0], s.p2[1]];
        ctx.font = 'bold 13px Segoe UI'; ctx.fillStyle = '#fbbf24'; ctx.fillText(`Diagram Punnett: ${s.p1} × ${s.p2}`, cx, cy - 86);
        for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
          const bx = cx - 75 + c * 90, by = cy - 42 + r * 66;
          const g1 = leftG[r], g2 = topG[c], geno = (g1 === 'B' || g2 === 'B') ? (g1 === g2 ? 'BB' : 'Bb') : 'bb';
          const label = geno === 'BB' ? '🟡 Bulat' : geno === 'Bb' ? (s.dominance === 'full' ? '🟡 Bulat' : '🟠 Oval') : '🟢 Keriput';
          ctx.fillStyle = geno === 'bb' ? 'rgba(244, 63, 94, 0.25)' : 'rgba(52, 211, 153, 0.25)'; ctx.strokeStyle = geno === 'bb' ? '#fb7185' : '#34d399';
          ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(bx, by, 82, 58, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px Segoe UI'; ctx.fillText(geno, bx + 41, by + 24);
          ctx.font = '10px Segoe UI'; ctx.fillStyle = '#cbd5e1'; ctx.fillText(label, bx + 41, by + 43);
        }
      } else {
        const gametes = ['BK', 'Bk', 'bK', 'bk'], cellW = 58, cellH = 38, startX = cx - 95, startY = cy - 68;
        ctx.font = 'bold 11px Segoe UI'; ctx.fillStyle = '#38bdf8';
        gametes.forEach((g, i) => { ctx.fillText(g, startX + i * cellW + 29, startY - 8); ctx.fillText(g, startX - 18, startY + i * cellH + 23); });
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const gA = gametes[r], gB = gametes[c];
          const bStr = (gA[0] === 'B' || gB[0] === 'B') ? (gA[0] === gB[0] ? 'BB' : 'Bb') : 'bb';
          const kStr = (gA[1] === 'K' || gB[1] === 'K') ? (gA[1] === gB[1] ? 'KK' : 'Kk') : 'kk';
          const col = bStr.includes('B') && kStr.includes('K') ? '#34d399' : bStr.includes('B') ? '#38bdf8' : kStr.includes('K') ? '#fbbf24' : '#f43f5e';
          ctx.strokeStyle = col; ctx.strokeRect(startX + c * cellW + 1, startY + r * cellH + 1, cellW - 2, cellH - 2);
          ctx.fillStyle = col; ctx.font = 'bold 10px Courier New'; ctx.fillText(bStr + kStr, startX + c * cellW + 29, startY + r * cellH + 16);
        }
      }
    }
  },

  // ==========================================================================
  // 18. DINAMIKA EKOSISTEM: PENJELASAN KAUSALITAS RINCI PADA SETIAP AKSI!
  // ==========================================================================
  ecosystem: {
    category: 'genetics',
    title: '🌍 Dinamika Ekosistem: Interaksi Populasi & Piramida Energi',
    state: {
      viewMode: 'dynamics',
      grass: 80,
      rabbits: 40,
      wolves: 15,
      producerEnergy: 10000,
      pesticide: false,
      lastEcoAction: 'Simulasi Ekosistem Awal: Keseimbangan Predator-Mangsa (Homeostasis)',
      lastEcoExplain: 'Populasi produsen (rumput), konsumen primer (kelinci), dan predator puncak (serigala) berinteraksi secara alami membentuk siklus keseimbangan dinamis.',
      organisms: []
    },
    init(s) {
      s.grass = 80; s.rabbits = 40; s.wolves = 15; s.pesticide = false;
      s.lastEcoAction = 'Simulasi Ekosistem Awal: Keseimbangan Predator-Mangsa';
      s.lastEcoExplain = 'Klik tombol intervensi di sidebar (+20 Kelinci, +10 Serigala, Perburuan Predator, atau Pestisida DDT) untuk mengamati rantai dampak ekologisnya.';
      s.organisms = Array.from({ length: 28 }, (_, i) => ({
        type: i < 14 ? 'grass' : i < 23 ? 'rabbit' : 'wolf',
        x: (Math.random() - 0.5) * 320, y: (Math.random() - 0.5) * 140,
        vx: (Math.random() - 0.5) * 28, vy: (Math.random() - 0.5) * 22
      }));
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Mode Simulasi & Intervensi Ekosistem</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.viewMode === 'dynamics' ? 'green-active' : ''}" onclick="triggerEcoAction('mode_dyn')">🐇 Dinamika Populasi</button>
          <button class="ui-btn ${s.viewMode === 'pyramid' ? 'active' : ''}" onclick="triggerEcoAction('mode_pyr')">📐 Piramida Energi 10%</button>
        </div>
        ${s.viewMode === 'dynamics' ? `
          <div class="btn-row" style="margin-bottom:4px;">
            <button class="ui-btn" onclick="triggerEcoAction('add_rabbits')">+20 Kelinci (Konsumen I)</button>
            <button class="ui-btn" onclick="triggerEcoAction('add_wolves')">+10 Serigala (Predator)</button>
          </div>
          <div class="btn-row">
            <button class="ui-btn danger-active" onclick="triggerEcoAction('hunt_wolves')">⚠️ Perburuan Serigala (-12)</button>
            <button class="ui-btn ${s.pesticide ? 'danger-active' : ''}" onclick="triggerEcoAction('toggle_ddt')">☠️ ${s.pesticide ? 'Hentikan DDT' : 'Semprot Pestisida DDT'}</button>
          </div>
        ` : `
          <div class="control-label"><span>Energi Produsen (Trofik I)</span><span class="val-tag">${s.producerEnergy} kkal</span></div>
          <input type="range" min="2000" max="20000" step="1000" value="${s.producerEnergy}" oninput="triggerEcoAction('energy_slide', +this.value)">
        `}
      `;
    },
    update(s, dt, simTime, helpers) {
      const toxinPenalty = s.pesticide ? 0.35 : 0;
      const dGrass = (0.35 * s.grass * (1 - s.grass / 100) - 0.008 * s.grass * s.rabbits) * dt * 3.5;
      const dRabbit = (0.006 * s.grass * s.rabbits - 0.014 * s.rabbits * s.wolves - (0.12 + toxinPenalty * 0.4) * s.rabbits) * dt * 3.5;
      const dWolf = (0.004 * s.rabbits * s.wolves - (0.14 + toxinPenalty * 1.2) * s.wolves) * dt * 3.5;

      s.grass = Math.max(5, Math.min(100, s.grass + dGrass));
      s.rabbits = Math.max(2, Math.min(100, s.rabbits + dRabbit));
      s.wolves = Math.max(0, Math.min(80, s.wolves + dWolf));

      s.organisms.forEach(o => {
        if (o.type === 'grass') return;
        o.x += o.vx * dt; o.y += o.vy * dt;
        if (Math.abs(o.x) > 165) o.vx *= -1;
        if (Math.abs(o.y) > 72) o.vy *= -1;
      });

      if (s.viewMode === 'dynamics') {
        helpers.setMeters('Produsen (Rumput)', `${Math.round(s.grass)} unit`, 'Konsumen I (Kelinci)', `${Math.round(s.rabbits)} ekor`, 'Predator (Serigala)', `${Math.round(s.wolves)} ekor`, s.pesticide ? 'BIOMAGNIFIKASI DDT!' : 'Keseimbangan Dinamis');
        helpers.pushChart(s.rabbits, s.wolves * 1.8);
      } else {
        const t1 = s.producerEnergy, t2 = t1 * 0.1, t3 = t2 * 0.1, t4 = t3 * 0.1;
        helpers.setMeters('Produsen → Kons. I', `${t1} → ${t2} kkal`, 'Kons. II → III', `${t3} → ${t4} kkal`, 'Efisiensi Transfer', '10% per Trofik', 'Hukum 10% Lindeman');
        helpers.pushChart(t2 / 20, 25);
      }
      helpers.setFeedback(s.lastEcoAction, s.lastEcoExplain);
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.43;
      if (s.viewMode === 'dynamics') {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.12)'; ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(cx - 190, cy - 88, 380, 176, 16); ctx.fill(); ctx.stroke();
        ctx.font = '18px Segoe UI'; ctx.textAlign = 'center';
        const showGrass = Math.ceil((s.grass / 100) * 14), showRabbits = Math.ceil((s.rabbits / 100) * 9), showWolves = Math.ceil((s.wolves / 80) * 5);
        let gIdx = 0, rIdx = 0, wIdx = 0;
        s.organisms.forEach(o => {
          if (o.type === 'grass' && gIdx++ < showGrass) ctx.fillText('🌿', cx + o.x, cy + o.y);
          if (o.type === 'rabbit' && rIdx++ < showRabbits) ctx.fillText('🐇', cx + o.x, cy + o.y);
          if (o.type === 'wolf' && wIdx++ < showWolves) ctx.fillText('🐺', cx + o.x, cy + o.y);
        });
      } else {
        const levels = [
          { name: 'Trofik IV: Serigala / Elang', e: s.producerEnergy * 0.001, w: 140, col: '#fbbf24' },
          { name: 'Trofik III: Ular', e: s.producerEnergy * 0.01, w: 220, col: '#fb923c' },
          { name: 'Trofik II: Kelinci', e: s.producerEnergy * 0.1, w: 300, col: '#38bdf8' },
          { name: 'Trofik I: Rumput', e: s.producerEnergy, w: 380, col: '#34d399' }
        ];
        ctx.textAlign = 'center';
        levels.forEach((lv, i) => {
          const y = cy - 90 + i * 47;
          ctx.fillStyle = lv.col; ctx.globalAlpha = 0.28;
          ctx.beginPath(); ctx.roundRect(cx - lv.w / 2, y, lv.w, 39, 8); ctx.fill();
          ctx.globalAlpha = 1; ctx.strokeStyle = lv.col; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Segoe UI'; ctx.fillText(`${lv.name} — ${lv.e} kkal`, cx, y + 23);
        });
      }
    }
  }
};
