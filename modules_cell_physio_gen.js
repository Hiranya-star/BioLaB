window.MODULES_CELL_PHYSIO_GEN = {
  // ==========================================================================
  // 8. OSMOSIS & PLASMOLISIS SEL TUMBUHAN (RHOEO DISCOLOR)
  // ==========================================================================
  osmosis: {
    category: 'cell',
    title: '🔬 Osmosis & Plasmolisis Sel Tumbuhan (Rhoeo discolor)',
    state: {
      solution: 'isotonic',
      turgor: 1.0,
      waterMolecules: []
    },
    init(s) {
      s.solution = 'isotonic';
      s.turgor = 1.0;
      s.waterMolecules = Array.from({ length: 24 }, (_, i) => ({
        angle: (i / 24) * Math.PI * 2,
        dist: 35 + Math.random() * 55,
        speed: 18 + Math.random() * 14
      }));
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
        if (s.solution === 'hypotonic') {
          m.dist -= m.speed * dt;
          if (m.dist < 12) m.dist = 88;
        } else if (s.solution === 'hypertonic') {
          m.dist += m.speed * dt;
          if (m.dist > 90) m.dist = 14;
        } else {
          m.dist += Math.sin(simTime * 3 + m.angle) * 8 * dt;
        }
      });

      const statusTxt = s.turgor > 1.06
        ? 'Turgid (Tekanan Turgor Maksimum)'
        : s.turgor < 0.65
        ? 'PLASMOLISIS (Membran Lepas!)'
        : 'Setimbang (Isotonik)';

      helpers.setMeters(
        'Konsentrasi Luar', s.solution === 'hypotonic' ? 'Hipotonik' : s.solution === 'hypertonic' ? 'Hipertonik' : 'Isotonik',
        'Arah Difusi H₂O', s.solution === 'hypotonic' ? 'Endosmosis (Masuk)' : s.solution === 'hypertonic' ? 'Eksosmosis (Keluar)' : 'Masuk = Keluar',
        'Volume Vakuola', `${Math.round(s.turgor * 85)}%`,
        statusTxt
      );
      helpers.pushChart(s.turgor * 80, s.solution === 'hypertonic' ? 20 : s.solution === 'hypotonic' ? 95 : 55);
      helpers.setFeedback(
        `Transpor Pasif Osmosis: ${statusTxt}`,
        s.solution === 'hypertonic'
          ? `<b>Mekanisme Plasmolisis (Eksosmosis):</b> Larutan sukrosa 20% bersifat <b>hipertonik</b> sehingga molekul H₂O keluar menembus membran semipermeabel, vakuola ungu mengkerut, dan <b>membran plasma terlepas dari dinding sel selulosa</b>.`
          : s.solution === 'hypotonic'
          ? `<b>Kondisi Turgid (Endosmosis):</b> Akuades bersifat <b>hipotonik</b> sehingga air berosmosis masuk ke vakuola dan menimbulkan <b>tekanan turgor</b> yang membuat daun tetap tegar.`
          : `<b>Kondisi Isotonik:</b> Potensial air intraseluler setimbang dengan lingkungan luar sehingga kecepatan molekul air masuk dan keluar sama.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const mx = w * 0.5, my = h * 0.42;
      helpers.drawMicroscopeLens(ctx, mx, my, 122, 'Epidermis Bawah Daun Rhoeo discolor (400x)', () => {
        [-1, 0, 1].forEach(c => {
          [-1, 0, 1].forEach(r => {
            const cellX = mx + c * 74;
            const cellY = my + r * 52;

            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.roundRect(cellX - 34, cellY - 23, 68, 46, 7);
            ctx.stroke();

            if (s.turgor < 0.85) {
              ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
              ctx.fill();
              ctx.strokeStyle = 'rgba(216, 180, 254, 0.45)';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(cellX - 32, cellY - 21); ctx.lineTo(cellX + 32, cellY + 21);
              ctx.moveTo(cellX + 32, cellY - 21); ctx.lineTo(cellX - 32, cellY + 21);
              ctx.stroke();
            }

            const vw = Math.min(62, 58 * s.turgor);
            const vh = Math.min(40, 38 * s.turgor);
            ctx.fillStyle = 'rgba(168, 85, 247, 0.85)';
            ctx.beginPath();
            ctx.roundRect(cellX - vw / 2, cellY - vh / 2, vw, vh, s.turgor < 0.75 ? 16 : 6);
            ctx.fill();
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 1.6;
            ctx.stroke();
          });
        });

        s.waterMolecules.forEach(m => {
          const wx = mx + Math.cos(m.angle) * m.dist;
          const wy = my + Math.sin(m.angle) * m.dist * 0.75;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(wx, wy, 2.3, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    }
  },

  // ==========================================================================
  // 9. KLASIFIKASI 5 KINGDOM (MIKROSKOP ORGANEL INTERAKTIF)
  // ==========================================================================
  kingdoms: {
    category: 'cell',
    title: '🧬 Laboratorium Klasifikasi 5 Kingdom (Whittaker)',
    state: {
      kingdom: 'monera',
      organelleMode: false
    },
    init(s) {
      s.kingdom = 'monera';
      s.organelleMode = false;
    },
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
          <button class="ui-btn ${s.organelleMode ? 'active' : ''}" onclick="setModProp('organelleMode', !${s.organelleMode})">🔍 ${s.organelleMode ? 'Sembunyikan Label Organel' : 'Tampilkan Pemindai Organel Sel'}</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const db = {
        monera: ['Prokariotik (Tanpa Membran Inti)', 'Peptidoglikan', 'Uniseluler', 'Bakteri & Cyanobacteria'],
        protista: ['Eukariotik (Membran Inti +)', 'Selulosa / Silika / Pelikel', 'Uniseluler / Koloni', 'Amoeba, Paramecium, Alga'],
        fungi: ['Eukariotik (Membran Inti +)', 'Zat Kitin (Heterotrof)', 'Uniseluler / Hifa Multiseluler', 'Rhizopus, Volvariella'],
        plantae: ['Eukariotik (Membran Inti +)', 'Selulosa + Kloroplas', 'Multiseluler (Autotrof)', 'Lumut, Paku, Tumbuhan Biji'],
        animalia: ['Eukariotik (Membran Inti +)', 'Tidak Ada Dinding Sel', 'Multiseluler (Heterotrof)', 'Invertebrata & Vertebrata']
      };
      const d = db[s.kingdom];
      helpers.setMeters('Tipe Sel', d[0], 'Dinding Sel', d[1], 'Organisasi Sel', d[2], d[3]);
      helpers.pushChart(s.kingdom === 'monera' ? 20 : s.kingdom === 'protista' ? 40 : s.kingdom === 'fungi' ? 60 : s.kingdom === 'plantae' ? 80 : 100, 75);
      helpers.setFeedback(
        `Sistem Klasifikasi 5 Kingdom (R.H. Whittaker) — ${s.kingdom.toUpperCase()}`,
        `<b>Ciri Utama ${s.kingdom.toUpperCase()}:</b> Tipe sel <b>${d[0]}</b>, penyusun dinding sel <b>${d[1]}</b>, organisasi tubuh <b>${d[2]}</b> (contoh: <i>${d[3]}</i>).`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const mx = w * 0.5, my = h * 0.42;
      helpers.drawMicroscopeLens(ctx, mx, my, 118, `Mikroskop Struktur Sel Kingdom ${s.kingdom.toUpperCase()}`, () => {
        ctx.font = 'bold 9.5px Segoe UI';
        ctx.textAlign = 'center';
        if (s.kingdom === 'monera') {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(mx - 65, my - 30, 130, 60, 30); ctx.stroke();
          ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(mx - 10, my, 18, 0, Math.PI * 1.7); ctx.stroke();
          if (s.organelleMode) { ctx.fillStyle = '#fbbf24'; ctx.fillText('Nukleoid & Peptidoglikan', mx, my - 38); }
        } else if (s.kingdom === 'protista') {
          ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(mx, my, 76, 34, -0.15, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(mx - 8, my, 13, 0, Math.PI * 2); ctx.fill();
          if (s.organelleMode) { ctx.fillStyle = '#fbbf24'; ctx.fillText('Makronukleus & Pelikel Bersilia', mx, my - 44); }
        } else if (s.kingdom === 'fungi') {
          ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(mx - 85, my - 26, 170, 52, 12); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(mx, my - 26); ctx.lineTo(mx, my - 5); ctx.moveTo(mx, my + 5); ctx.lineTo(mx, my + 26); ctx.stroke();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(mx - 42, my, 10, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(mx + 42, my, 10, 0, Math.PI * 2); ctx.fill();
          if (s.organelleMode) { ctx.fillStyle = '#fbbf24'; ctx.fillText('Dinding Kitin & Septa Berpori', mx, my - 36); }
        } else if (s.kingdom === 'plantae') {
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 5;
          ctx.strokeRect(mx - 72, my - 54, 144, 108);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.32)'; ctx.fillRect(mx - 42, my - 34, 80, 66);
          ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.ellipse(mx + 50, my - 28, 12, 6, 0.3, 0, Math.PI * 2); ctx.fill();
          if (s.organelleMode) { ctx.fillStyle = '#fbbf24'; ctx.fillText('Selulosa, Vakuola Sentral & Kloroplas', mx, my - 62); }
        } else {
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(mx, my, 68, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(mx, my, 20, 0, Math.PI * 2); ctx.fill();
          if (s.organelleMode) { ctx.fillStyle = '#fbbf24'; ctx.fillText('Tanpa Dinding Sel (Membran Plasma)', mx, my - 76); }
        }
      });
    }
  },

  // ==========================================================================
  // 10. KUNCI DETERMINASI DIKOTOM (12 SPESIMEN LENGKAP: TUMBUHAN, VERTEBRATA, INVERTEBRATA!)
  // ==========================================================================
  taxonomy: {
    category: 'cell',
    title: '🌿 Kunci Determinasi Dikotom (12 Spesimen 3 Klaster)',
    state: {
      group: 'plantae', // 'plantae' | 'vertebrata' | 'invertebrata'
      specimenIdx: 0,
      userChoices: []
    },
    init(s) {
      s.group = 'plantae';
      s.specimenIdx = 0;
      s.userChoices = [];
    },
    renderControls(s) {
      const specsMap = {
        plantae: ['Lumut Daun', 'Paku Suplir', 'Melinjo', 'Mangga'],
        vertebrata: ['Ikan Mas', 'Katak', 'Kadal', 'Elang Jawa'],
        invertebrata: ['Ubur-ubur', 'Cacing Tanah', 'Belalang', 'Bintang Laut']
      };
      const list = specsMap[s.group];
      const step = s.userChoices.length;
      let qHtml = '';

      if (s.group === 'plantae') {
        if (step === 0) {
          qHtml = `<button class="ui-btn" onclick="chooseDichotomy('1a')">1a. Tidak berpembuluh (Talus)</button>
                   <button class="ui-btn" onclick="chooseDichotomy('1b')">1b. Berpembuluh (Kormus)</button>`;
        } else if (step === 1 && s.userChoices[0] === '1b') {
          qHtml = `<button class="ui-btn" onclick="chooseDichotomy('2a')">2a. Berkembang biak dengan spora</button>
                   <button class="ui-btn" onclick="chooseDichotomy('2b')">2b. Berkembang biak dengan biji</button>`;
        } else if (step === 2 && s.userChoices[1] === '2b') {
          qHtml = `<button class="ui-btn" onclick="chooseDichotomy('3a')">3a. Biji terbuka (Strobilus)</button>
                   <button class="ui-btn" onclick="chooseDichotomy('3b')">3b. Biji tertutup daging buah</button>`;
        } else {
          qHtml = `<button class="ui-btn green-active" onclick="setModProp('userChoices', [])">🔄 Ulangi Identifikasi</button>`;
        }
      } else if (s.group === 'vertebrata') {
        if (step === 0) {
          qHtml = `<button class="ui-btn" onclick="chooseDichotomy('1a')">1a. Bernapas dengan insang & bersisik basah</button>
                   <button class="ui-btn" onclick="chooseDichotomy('1b')">1b. Bernapas dengan paru-paru / kulit</button>`;
        } else if (step === 1 && s.userChoices[0] === '1b') {
          qHtml = `<button class="ui-btn" onclick="chooseDichotomy('2a')">2a. Mengalami metamorfosis & kulit lembap</button>
                   <button class="ui-btn" onclick="chooseDichotomy('2b')">2b. Tidak bermetamorfosis & kulit kering/berbulu</button>`;
        } else if (step === 2 && s.userChoices[1] === '2b') {
          qHtml = `<button class="ui-btn" onclick="chooseDichotomy('3a')">3a. Poikiloterm & bersisik zat tanduk kering</button>
                   <button class="ui-btn" onclick="chooseDichotomy('3b')">3b. Homoioterm & tubuh tertutup bulu</button>`;
        } else {
          qHtml = `<button class="ui-btn green-active" onclick="setModProp('userChoices', [])">🔄 Ulangi Identifikasi</button>`;
        }
      } else {
        // Klaster Baru: Invertebrata!
        if (step === 0) {
          qHtml = `<button class="ui-btn" onclick="chooseDichotomy('1a')">1a. Simetri radial & punya sel penyengat (knidosit)</button>
                   <button class="ui-btn" onclick="chooseDichotomy('1b')">1b. Simetri bilateral / pentaradial tanpa knidosit</button>`;
        } else if (step === 1 && s.userChoices[0] === '1b') {
          qHtml = `<button class="ui-btn" onclick="chooseDichotomy('2a')">2a. Tubuh beruas-ruas lunak & punya klitelum</button>
                   <button class="ui-btn" onclick="chooseDichotomy('2b')">2b. Memiliki eksoskeleton kitin / duri kapur</button>`;
        } else if (step === 2 && s.userChoices[1] === '2b') {
          qHtml = `<button class="ui-btn" onclick="chooseDichotomy('3a')">3a. Kaki beruas-ruas (3 pasang) & bersayap</button>
                   <button class="ui-btn" onclick="chooseDichotomy('3b')">3b. Kulit berduri kapur & sistem ambulakral</button>`;
        } else {
          qHtml = `<button class="ui-btn green-active" onclick="setModProp('userChoices', [])">🔄 Ulangi Identifikasi</button>`;
        }
      }

      return `
        <div class="section-title">3. Klaster Taksonomi & 12 Spesimen Uji</div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.group === 'plantae' ? 'green-active' : ''}" onclick="setModProp('group','plantae'); setModProp('specimenIdx',0); setModProp('userChoices',[])">🌿 Tumbuhan</button>
          <button class="ui-btn ${s.group === 'vertebrata' ? 'amber-active' : ''}" onclick="setModProp('group','vertebrata'); setModProp('specimenIdx',0); setModProp('userChoices',[])">🦅 Vertebrata</button>
          <button class="ui-btn ${s.group === 'invertebrata' ? 'active' : ''}" onclick="setModProp('group','invertebrata'); setModProp('specimenIdx',0); setModProp('userChoices',[])">🦋 Invertebrata</button>
        </div>
        <div class="btn-row" style="margin-bottom:6px;">
          ${list.map((sp, i) => `<button class="ui-btn ${s.specimenIdx === i ? 'active' : ''}" onclick="setModProp('specimenIdx',${i}); setModProp('userChoices',[])">${sp}</button>`).join('')}
        </div>
        <div class="section-title">Pilih Ciri Morfologi yang Sesuai:</div>
        <div class="btn-col">${qHtml}</div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const db = {
        plantae: [
          { path: ['1a'], name: 'Polytrichum commune', div: 'Divisi Bryophyta (Lumut Daun)', hint: 'Tumbuhan peralihan talofita-kormofita, belum memiliki pembuluh angkut xilem & floem.' },
          { path: ['1b', '2a'], name: 'Adiantum cuneatum', div: 'Divisi Pteridophyta (Paku Suplir)', hint: 'Sudah berpembuluh sejati, daun muda menggulung, berkembang biak dengan spora di sorus.' },
          { path: ['1b', '2b', '3a'], name: 'Gnetum gnemon', div: 'Subdivisi Gymnospermae (Melinjo)', hint: 'Berbiji terbuka tidak terlindung daun buah, alat reproduksi berupa strobilus.' },
          { path: ['1b', '2b', '3b'], name: 'Mangifera indica', div: 'Subdivisi Angiospermae (Mangga)', hint: 'Berbiji tertutup dalam daging buah, memiliki bunga sejati dan mengalami pembuahan ganda.' }
        ],
        vertebrata: [
          { path: ['1a'], name: 'Cyprinus carpio', div: 'Kelas Pisces (Ikan Mas)', hint: 'Poikiloterm, jantung 2 ruang (1 atrium, 1 ventrikel), bernapas dengan insang.' },
          { path: ['1b', '2a'], name: 'Rana sp.', div: 'Kelas Amphibia (Katak Sawah)', hint: 'Poikiloterm, jantung 3 ruang, fase berudu bernapas insang & dewasa paru-paru/kulit lembap.' },
          { path: ['1b', '2b', '3a'], name: 'Eutropis multifasciata', div: 'Kelas Reptilia (Kadal Kebun)', hint: 'Poikiloterm, kulit bersisik zat tanduk kering, jantung 4 ruang bersekat belum sempurna.' },
          { path: ['1b', '2b', '3b'], name: 'Spizaetus bartelsi', div: 'Kelas Aves (Elang Jawa)', hint: 'Homoioterm, tubuh tertutup bulu, jantung 4 ruang sempurna, bernapas dengan paru-paru & pundi udara.' }
        ],
        invertebrata: [
          { path: ['1a'], name: 'Aurelia aurita', div: 'Filum Cnidaria / Coelenterata (Ubur-ubur)', hint: 'Diploblastik, simetri radial, memiliki tentakel dengan sel penyengat (knidosit/nematokis).' },
          { path: ['1b', '2a'], name: 'Lumbricus terrestris', div: 'Filum Annelida (Cacing Tanah)', hint: 'Triploblastik selomata, tubuh bersegmen (metameri) lunak dengan rambut halus (seta) & klitelum.' },
          { path: ['1b', '2b', '3a'], name: 'Valanga nigricornis', div: 'Filum Arthropoda - Insecta (Belalang)', hint: 'Tubuh terbagi atas kaput, toraks, abdomen; eksoskeleton zat kitin; memiliki 3 pasang kaki beruas.' },
          { path: ['1b', '2b', '3b'], name: 'Asterias forbesi', div: 'Filum Echinodermata (Bintang Laut)', hint: 'Dewasa simetri pentaradial, memiliki rangka dalam berduri kapur & bergerak dengan sistem ambulakral.' }
        ]
      };

      const target = db[s.group][s.specimenIdx];
      const isWrong = s.userChoices.some((ch, idx) => ch !== target.path[idx]);
      const isComplete = !isWrong && s.userChoices.length === target.path.length;

      helpers.setMeters(
        'Jalur Pilihanmu', s.userChoices.length > 0 ? s.userChoices.join(' → ') : 'Belum dipilih',
        'Status Analisis', isWrong ? '❌ Ciri Tidak Cocok!' : isComplete ? '✅ Tepat (Selesai)' : '⏳ Menelusuri...',
        'Nama Ilmiah', isComplete ? target.name : '???',
        isComplete ? target.div : 'Pilih 1a atau 1b di sidebar'
      );
      helpers.pushChart(isComplete ? 100 : isWrong ? 15 : s.userChoices.length * 30, 80);
      helpers.setFeedback(
        isWrong
          ? '⚠️ Jalur Kunci Determinasi Kurang Tepat — Klik Ulangi!'
          : isComplete
          ? `✅ Berhasil Diidentifikasi: ${target.name} (${target.div})`
          : '🔍 Praktikum Identifikasi Spesimen dengan Kunci Determinasi Dikotom',
        isWrong
          ? `Pilihan ciri <b>${s.userChoices[s.userChoices.length - 1]}</b> tidak sesuai dengan morfologi spesimen uji. <b>Petunjuk Ciri Spesimen:</b> ${target.hint}`
          : isComplete
          ? `<b>Hasil Kunci Determinasi (${target.path.join(' → ')}):</b> Spesimen ini adalah <i><b>${target.name}</b></i> (${target.div}). ${target.hint}`
          : `Amati spesimen uji di tengah meja kerja, lalu klik pernyataan dikotom di sidebar kiri secara bertahap. <b>Ciri Spesimen Uji:</b> ${target.hint}`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42;
      ctx.textAlign = 'center';

      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - 150, cy - 112, 300, 36, 10);
      ctx.fill();
      ctx.stroke();

      const iconsMap = {
        plantae: ['🌿 Spesimen A: Lumut Daun', '🌱 Spesimen B: Paku Suplir', '🌲 Spesimen C: Melinjo', '🥭 Spesimen D: Mangga'],
        vertebrata: ['🐟 Spesimen A: Ikan Mas', '🐸 Spesimen B: Katak Sawah', '🦎 Spesimen C: Kadal Kebun', '🦅 Spesimen D: Elang Jawa'],
        invertebrata: ['🪼 Spesimen A: Ubur-ubur', '🪱 Spesimen B: Cacing Tanah', '🦗 Spesimen C: Belalang', '⭐ Spesimen D: Bintang Laut']
      };
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 12.5px Segoe UI';
      ctx.fillText(iconsMap[s.group][s.specimenIdx], cx, cy - 90);

      const nodesMap = {
        plantae: [
          { id: '1a', x: cx - 155, y: cy - 30, txt: '1a. Atracheophyta (Lumut)' },
          { id: '1b', x: cx + 115, y: cy - 30, txt: '1b. Tracheophyta (Berpembuluh)' },
          { id: '2a', x: cx - 15, y: cy + 32, txt: '2a. Berspora (Paku)' },
          { id: '2b', x: cx + 185, y: cy + 32, txt: '2b. Berbiji (Spermatophyta)' },
          { id: '3a', x: cx + 85, y: cy + 90, txt: '3a. Gymnospermae' },
          { id: '3b', x: cx + 255, y: cy + 90, txt: '3b. Angiospermae' }
        ],
        vertebrata: [
          { id: '1a', x: cx - 155, y: cy - 30, txt: '1a. Insang (Pisces)' },
          { id: '1b', x: cx + 115, y: cy - 30, txt: '1b. Paru-paru / Kulit' },
          { id: '2a', x: cx - 15, y: cy + 32, txt: '2a. Metamorfosis (Amphibia)' },
          { id: '2b', x: cx + 185, y: cy + 32, txt: '2b. Non-Metamorfosis' },
          { id: '3a', x: cx + 85, y: cy + 90, txt: '3a. Reptilia' },
          { id: '3b', x: cx + 255, y: cy + 90, txt: '3b. Aves' }
        ],
        invertebrata: [
          { id: '1a', x: cx - 155, y: cy - 30, txt: '1a. Knidosit (Cnidaria)' },
          { id: '1b', x: cx + 115, y: cy - 30, txt: '1b. Tanpa Knidosit' },
          { id: '2a', x: cx - 15, y: cy + 32, txt: '2a. Beruas Lunak (Annelida)' },
          { id: '2b', x: cx + 185, y: cy + 32, txt: '2b. Kitin / Duri Kapur' },
          { id: '3a', x: cx + 85, y: cy + 90, txt: '3a. Arthropoda (Insecta)' },
          { id: '3b', x: cx + 255, y: cy + 90, txt: '3b. Echinodermata' }
        ]
      };
      const nodes = nodesMap[s.group];

      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 76); ctx.lineTo(cx - 155, cy - 45);
      ctx.moveTo(cx, cy - 76); ctx.lineTo(cx + 115, cy - 45);
      ctx.moveTo(cx + 115, cy - 15); ctx.lineTo(cx - 15, cy + 17);
      ctx.moveTo(cx + 115, cy - 15); ctx.lineTo(cx + 185, cy + 17);
      ctx.moveTo(cx + 185, cy + 47); ctx.lineTo(cx + 85, cy + 75);
      ctx.moveTo(cx + 185, cy + 47); ctx.lineTo(cx + 255, cy + 75);
      ctx.stroke();

      nodes.forEach(n => {
        const chosen = s.userChoices.includes(n.id);
        ctx.fillStyle = chosen ? '#059669' : '#1e293b';
        ctx.strokeStyle = chosen ? '#34d399' : '#475569';
        ctx.beginPath();
        ctx.roundRect(n.x - 84, n.y - 14, 168, 28, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '10.5px Segoe UI';
        ctx.fillText(n.txt, n.x, n.y + 4);
      });
    }
  },

  // ==========================================================================
  // 11. SISTEM PEREDARAN DARAH & MONITOR EKG JANTUNG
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
      const baseBpm = s.activity === 1 ? 72 : s.activity === 2 ? 115 : 165;
      const bpm = Math.round(baseBpm + s.plaque * 0.35);
      const sys = Math.round(115 + (s.activity - 1) * 20 + s.plaque * 0.7);
      const dia = Math.round(75 + (s.activity - 1) * 8 + s.plaque * 0.4);

      s.beatPhase += (bpm / 60) * dt * Math.PI * 2;
      const p = s.beatPhase % (Math.PI * 2);
      let ecg = Math.sin(p) * 8;
      if (p > 2.2 && p < 2.6) ecg = 95;
      else if (p >= 2.6 && p < 2.9) ecg = 15;

      helpers.setMeters('Frekuensi Jantung', `${bpm} BPM`, 'Tekanan Darah', `${sys}/${dia} mmHg`, 'Aliran O₂ Koroner', `${Math.max(20, 100 - s.plaque)}%`, s.plaque > 50 ? 'HIPERTENSI & ISKEMIA!' : 'Sirkulasi Ganda Normal');
      helpers.pushChart(ecg, bpm / 2);
      helpers.setFeedback(
        `Sistem Peredaran Darah Ganda Tertutup (${bpm} BPM | ${sys}/${dia} mmHg)`,
        `<b>Siklus Jantung (Sistol & Diastol):</b> Bilik kiri (otot paling tebal) memompa darah kaya O₂ ke seluruh tubuh melalui aorta. Gelombang <b>QRS</b> pada grafik EKG menunjukkan depolarisasi ventrikel.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42;
      const pulse = 1 + Math.sin(s.beatPhase) * 0.08;
      const valveOpen = Math.sin(s.beatPhase) > 0;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath(); ctx.roundRect(-85, -68, 80, 50, 16); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-85, -10, 80, 86, 22); ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.roundRect(5, -68, 80, 50, 16); ctx.fill();
      ctx.beginPath(); ctx.roundRect(5, -10, 80, 86, 22); ctx.fill();

      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3.5;
      const vAng = valveOpen ? 0.5 : 0;
      ctx.beginPath();
      ctx.moveTo(-65, -14); ctx.lineTo(-45, -14 + vAng * 14);
      ctx.moveTo(-25, -14); ctx.lineTo(-45, -14 + vAng * 14);
      ctx.moveTo(25, -14); ctx.lineTo(45, -14 + vAng * 14);
      ctx.moveTo(65, -14); ctx.lineTo(45, -14 + vAng * 14);
      ctx.stroke();

      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10.5px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('Serambi Kanan', -45, -40); ctx.fillText('Bilik Kanan (CO₂)', -45, 36);
      ctx.fillText('Serambi Kiri', 45, -40); ctx.fillText('Bilik Kiri (O₂)', 45, 36);
      ctx.restore();
    }
  },

  // ==========================================================================
  // 12. SISTEM PERNAPASAN & SPIROMETER PARU-PARU
  // ==========================================================================
  respiration: {
    category: 'physio',
    title: '🫁 Mekanisme Pernapasan & Spirometer Paru-Paru',
    state: { breathMode: 'tidal', phase: 0 },
    init(s) { s.phase = 0; },
    renderControls(s) {
      return `
        <div class="section-title">3. Uji Volume Udara Spirometer</div>
        <div class="btn-row">
          <button class="ui-btn ${s.breathMode === 'tidal' ? 'green-active' : ''}" onclick="setModProp('breathMode','tidal')">🌬️ Pernapasan Biasa (Tidal)</button>
          <button class="ui-btn ${s.breathMode === 'deep' ? 'amber-active' : ''}" onclick="setModProp('breathMode','deep')">💨 Napas Maksimal (Kapasitas Vital)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      s.phase += dt * 2.2;
      const amp = s.breathMode === 'tidal' ? 500 : 4500;
      const vol = Math.round(1500 + ((Math.sin(s.phase) + 1) / 2) * amp);
      const isInhale = Math.cos(s.phase) > 0;

      helpers.setMeters('Fase Napas', isInhale ? 'INSPIRASI' : 'EKSPIRASI', 'Volume Paru-Paru', `${vol} mL`, 'Jenis Volume', s.breathMode === 'tidal' ? 'Tidal (500 mL)' : 'Kapasitas Vital (4500 mL)', 'Difusi Alveolus O₂ ↔ CO₂');
      helpers.pushChart(vol / 60, isInhale ? 75 : 30);
      helpers.setFeedback(
        `Spirometer Digital: ${isInhale ? 'Fase Inspirasi (Udara Masuk)' : 'Fase Ekspirasi (Udara Keluar)'}`,
        `<b>Mekanisme Pernapasan Perut:</b> Pada fase <b>inspirasi</b>, otot diafragma berkontraksi (mendatar), volume rongga dada membesar, tekanan intrapulmonal turun (&lt; 760 mmHg), sehingga udara masuk menuju alveolus.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.41;
      const expand = (Math.sin(s.phase) + 1) / 2;
      const scale = 0.85 + expand * (s.breathMode === 'tidal' ? 0.12 : 0.32);

      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(cx, cy - 100); ctx.lineTo(cx, cy - 40); ctx.lineTo(cx - 45, cy - 15);
      ctx.moveTo(cx, cy - 40); ctx.lineTo(cx + 45, cy - 15); ctx.stroke();

      ctx.fillStyle = 'rgba(244, 114, 182, 0.45)'; ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx - 58 * scale, cy + 10, 46 * scale, 70 * scale, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx + 58 * scale, cy + 10, 46 * scale, 70 * scale, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      const curveY = cy + 105 - (1 - expand) * 32;
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx - 115, cy + 96); ctx.quadraticCurveTo(cx, curveY, cx + 115, cy + 96); ctx.stroke();
    }
  },

  // ==========================================================================
  // 13. MEKANISME KERJA OTOT: LENGAN ANTAGONIS + MIKROSKOP SARKOMER
  // ==========================================================================
  muscle: {
    category: 'physio',
    title: '💪 Mekanisme Kerja Otot (Lengan Antagonis & Sarkomer)',
    state: { contracted: false, calcium: 80, atp: 90, slide: 0 },
    init(s) { s.contracted = false; s.calcium = 80; s.atp = 90; s.slide = 0; },
    renderControls(s) {
      return `
        <div class="section-title">3. Rangsangan Impuls, Ion Ca²⁺ & Energi ATP</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${!s.contracted ? 'green-active' : ''}" onclick="setModProp('contracted', false)">😌 Relaksasi (Lengan Lurus)</button>
          <button class="ui-btn ${s.contracted ? 'amber-active' : ''}" onclick="setModProp('contracted', true)">💪 Kontraksi Bisep (Angkat Beban)</button>
        </div>
        <div class="control-label"><span>Kadar Ion Kalsium (Ca²⁺)</span><span class="val-tag">${s.calcium}%</span></div>
        <input type="range" min="0" max="100" value="${s.calcium}" oninput="setModProp('calcium', +this.value)">
        <div class="control-label"><span>Ketersediaan Energi ATP</span><span class="val-tag">${s.atp}%</span></div>
        <input type="range" min="0" max="100" value="${s.atp}" oninput="setModProp('atp', +this.value)">
      `;
    },
    update(s, dt, simTime, helpers) {
      const mechEfficiency = (s.calcium / 100) * (s.atp / 100);
      const target = s.contracted ? mechEfficiency : 0;
      s.slide += (target - s.slide) * dt * 3.2;
      const isRigor = s.contracted && s.calcium > 50 && s.atp < 15;

      helpers.setMeters(
        'Otot Antagonis', s.slide > 0.4 ? 'Bisep Kontraksi | Trisep Relaksasi' : 'Bisep Relaksasi | Trisep Kontraksi',
        'Pita I & Zona H', s.slide > 0.4 ? 'Memendek' : 'Memanjang',
        'Pita A (Miosin)', 'Tetap Konstan (1.6 µm)',
        isRigor ? 'KRAM / RIGOR (ATP Habis!)' : s.slide > 0.4 ? 'Aktomiosin Aktif' : 'Otot Istirahat'
      );
      helpers.pushChart(s.slide * 90 + 10, s.atp);
      helpers.setFeedback(
        'Teori Pergeseran Filamen (Sliding Filament Theory — Huxley)',
        isRigor
          ? `<b>Kelelahan Otot / Rigor (ATP Habis):</b> Ion Ca²⁺ membuka sisi aktif aktin sehingga kepala miosin menempel, namun tanpa <b>ATP</b> baru kepala miosin tidak dapat melepaskan ikatannya.`
          : `<b>Mekanisme Molekuler Kontraksi:</b> Impuls saraf melepaskan ion <b>Ca²⁺</b> yang berikatan dengan troponin sehingga sisi aktif <b>aktin</b> terbuka. Kepala <b>miosin</b> menghidrolisis <b>ATP</b> dan menarik aktin ke arah Garis M: <b>Pita I dan Zona H memendek, sedangkan Pita A tetap</b>.`
      );
    },
    draw(ctx, w, h, s) {
      const ax = w * 0.28, ay = h * 0.36;
      const flexAngle = s.slide * 1.05;

      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ax, ay - 65); ctx.lineTo(ax, ay + 45); ctx.stroke();

      const handX = ax + Math.cos(flexAngle - 0.1) * 85;
      const handY = (ay + 45) - Math.sin(flexAngle - 0.1) * 85;
      ctx.beginPath(); ctx.moveTo(ax, ay + 45); ctx.lineTo(handX, handY); ctx.stroke();

      ctx.fillStyle = 'rgba(244, 63, 94, 0.78)';
      ctx.beginPath(); ctx.ellipse(ax + 16, ay - 8, 12 + s.slide * 13, 42 - s.slide * 10, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(251, 146, 60, 0.65)';
      ctx.beginPath(); ctx.ellipse(ax - 15, ay - 5, 18 - s.slide * 7, 40 + s.slide * 8, 0.05, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 11px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('Bisep & Trisep Antagonis', ax + 20, ay + 95);

      const sx = w * 0.68, sy = h * 0.42;
      const offset = s.slide * 42;
      const zLeft = sx - 135 + offset, zRight = sx + 135 - offset;

      ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
      ctx.fillRect(sx - 75, sy - 68, 150, 136);
      ctx.fillStyle = '#fb7185'; ctx.font = 'bold 10px Segoe UI';
      ctx.fillText('Pita A (Tetap)', sx, sy - 74);

      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(zLeft, sy - 65); ctx.lineTo(zLeft, sy + 65); ctx.moveTo(zRight, sy - 65); ctx.lineTo(zRight, sy + 65); ctx.stroke();

      ctx.strokeStyle = '#34d399'; ctx.lineWidth = 4;
      [-40, 0, 40].forEach(dy => {
        ctx.beginPath(); ctx.moveTo(zLeft, sy + dy); ctx.lineTo(zLeft + 92, sy + dy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(zRight, sy + dy); ctx.lineTo(zRight - 92, sy + dy); ctx.stroke();
      });

      ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 8;
      [-20, 20].forEach(dy => {
        ctx.beginPath(); ctx.moveTo(sx - 75, sy + dy); ctx.lineTo(sx + 75, sy + dy); ctx.stroke();
        for (let hx = -60; hx <= 60; hx += 30) {
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath(); ctx.arc(sx + hx + s.slide * 6, sy + dy - 7, 3.2, 0, Math.PI * 2); ctx.arc(sx + hx + s.slide * 6, sy + dy + 7, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      });
    }
  },

  // ==========================================================================
  // 14. LAB UJI ZAT MAKANAN (LUGOL, BENEDICT + PEMANAS, BIURET, KERTAS BURAM) - BARU!
  // ==========================================================================
  food_test: {
    category: 'physio',
    title: '🧪 Lab Uji Zat Makanan (Lugol, Benedict, Biuret)',
    state: {
      food: 'nasi',          // 'nasi' | 'glukosa' | 'putih_telur' | 'minyak'
      reagent: 'lugol',      // 'lugol' | 'benedict' | 'biuret' | 'paper'
      heated: false
    },
    init(s) {
      s.food = 'nasi';
      s.reagent = 'lugol';
      s.heated = false;
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Pilih Bahan Makanan Uji</div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.food === 'nasi' ? 'active' : ''}" onclick="setModProp('food','nasi')">🍚 Ekstrak Nasi</button>
          <button class="ui-btn ${s.food === 'glukosa' ? 'active' : ''}" onclick="setModProp('food','glukosa')">🍯 Larutan Glukosa</button>
          <button class="ui-btn ${s.food === 'putih_telur' ? 'active' : ''}" onclick="setModProp('food','putih_telur')">🥚 Putih Telur</button>
          <button class="ui-btn ${s.food === 'minyak' ? 'active' : ''}" onclick="setModProp('food','minyak')">🥜 Minyak / Kacang</button>
        </div>
        <div class="section-title">Teteskan Reagen Penguji</div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.reagent === 'lugol' ? 'green-active' : ''}" onclick="setModProp('reagent','lugol')">Lugol (Amilum)</button>
          <button class="ui-btn ${s.reagent === 'benedict' ? 'green-active' : ''}" onclick="setModProp('reagent','benedict')">Benedict (Glukosa)</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn ${s.reagent === 'biuret' ? 'green-active' : ''}" onclick="setModProp('reagent','biuret')">Biuret (Protein)</button>
          <button class="ui-btn ${s.reagent === 'paper' ? 'green-active' : ''}" onclick="setModProp('reagent','paper')">Kertas Buram (Lemak)</button>
          <button class="ui-btn ${s.heated ? 'danger-active' : 'amber-active'}" onclick="setModProp('heated', !${s.heated})">🔥 ${s.heated ? 'Matikan Bunsen' : 'Panaskan (Bunsen)'}</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      let resultColor = 'Biru / Tidak Berubah';
      let isPositive = false;

      if (s.reagent === 'lugol' && s.food === 'nasi') {
        resultColor = 'Biru Kehitaman (Positif Amilum!)';
        isPositive = true;
      } else if (s.reagent === 'benedict' && s.food === 'glukosa') {
        resultColor = s.heated ? 'Merah Bata (Positif Gula Pereduksi!)' : 'Biru (Perlu Dipanaskan!)';
        isPositive = s.heated;
      } else if (s.reagent === 'biuret' && s.food === 'putih_telur') {
        resultColor = 'Ungu / Violet (Positif Ikatan Peptida!)';
        isPositive = true;
      } else if (s.reagent === 'paper' && s.food === 'minyak') {
        resultColor = 'Noda Transparan Permanen (Positif Lemak!)';
        isPositive = true;
      }

      helpers.setMeters(
        'Sampel Makanan', s.food.replace('_', ' ').toUpperCase(),
        'Reagen Uji', s.reagent.toUpperCase() + (s.heated ? ' + Panas' : ''),
        'Hasil Reaksi', resultColor,
        isPositive ? '✅ UJI POSITIF!' : 'Uji Negatif / Belum Dipanaskan'
      );
      helpers.pushChart(isPositive ? 95 : 20, s.heated ? 85 : 25);
      helpers.setFeedback(
        `Praktikum Uji Zat Makanan: ${resultColor}`,
        s.reagent === 'benedict' && s.food === 'glukosa' && !s.heated
          ? `<b>Penting pada Uji Benedict:</b> Reagen Benedict (CuSO₄ basa) membutuhkan energi panas agar ion Cu²⁺ dapat direduksi oleh gugus aldehid glukosa menjadi endapan tembaga(I) oksida (<b>Cu₂O</b>) berwarna <b>merah bata</b>. Klik tombol <b>"Panaskan (Bunsen)"</b>!`
          : `<b>Prinsip Reaksi Kimia Uji Makanan:</b> (1) <b>Lugol (Iodin)</b> masuk ke struktur heliks amilum membentuk kompleks warna <b>biru kehitaman</b>. (2) <b>Benedict + Panas</b> membentuk endapan <b>merah bata</b> pada gula pereduksi. (3) <b>Biuret</b> bereaksi dengan ikatan peptida protein membentuk warna <b>ungu</b>. (4) <b>Kertas buram</b> menjadi <b>transparan</b> permanen jika diolesi lemak/lipid.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const cx = w * 0.5, cy = h * 0.43;

      if (s.reagent === 'paper') {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(cx - 85, cy - 65, 170, 120);
        if (s.food === 'minyak') {
          ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
          ctx.beginPath(); ctx.arc(cx, cy - 5, 36, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText(s.food === 'minyak' ? 'Noda Transparan Permanen' : 'Kertas Buram Tetap Buram', cx, cy + 40);
        return;
      }

      let liqCol = 'rgba(56, 189, 248, 0.45)';
      if (s.reagent === 'lugol') liqCol = s.food === 'nasi' ? 'rgba(15, 23, 42, 0.92)' : 'rgba(180, 83, 9, 0.65)';
      if (s.reagent === 'benedict') liqCol = (s.food === 'glukosa' && s.heated) ? 'rgba(220, 38, 38, 0.85)' : 'rgba(2, 132, 199, 0.6)';
      if (s.reagent === 'biuret') liqCol = s.food === 'putih_telur' ? 'rgba(147, 51, 234, 0.85)' : 'rgba(56, 189, 248, 0.5)';

      helpers.drawGlassVessel(ctx, cx, cy - 10, 68, 190, 0.55, liqCol);

      if (s.heated) {
        const grad = ctx.createRadialGradient(cx, cy + 98, 2, cx, cy + 98, 24);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.5, '#38bdf8');
        grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(cx, cy + 98, 24, 0, Math.PI * 2); ctx.fill();
      }
    }
  },

  // ==========================================================================
  // 15. SINTESIS PROTEIN (TRANSKRIPSI & TRANSLASI) & MUTASI DNA
  // ==========================================================================
  protein_synth: {
    category: 'genetics',
    title: '🧬 Sintesis Protein (Transkripsi-Translasi) & Mutasi DNA',
    state: { dnaStrand: 'TAC-GGA-CTT-ATT', mutationType: 'normal' },
    init(s) { s.dnaStrand = 'TAC-GGA-CTT-ATT'; s.mutationType = 'normal'; },
    renderControls(s) {
      return `
        <div class="section-title">3. Uji Mutasi Titik (Substitusi Basa DNA)</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.mutationType === 'normal' ? 'green-active' : ''}" onclick="setModProp('mutationType','normal'); setModProp('dnaStrand','TAC-GGA-CTT-ATT')">✅ DNA Normal</button>
          <button class="ui-btn ${s.mutationType === 'silent' ? 'active' : ''}" onclick="setModProp('mutationType','silent'); setModProp('dnaStrand','TAC-GGG-CTT-ATT')">🤫 Silent</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn ${s.mutationType === 'missense' ? 'amber-active' : ''}" onclick="setModProp('mutationType','missense'); setModProp('dnaStrand','TAC-GGA-CAT-ATT')">⚠️ Missense</button>
          <button class="ui-btn ${s.mutationType === 'nonsense' ? 'danger-active' : ''}" onclick="setModProp('mutationType','nonsense'); setModProp('dnaStrand','TAC-GGA-CTT-ATC')">🛑 Nonsense</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const info = {
        normal: ['AUG - CCU - GAA - UAA', 'Met - Pro - Glu - STOP', 'Hemoglobin Normal'],
        silent: ['AUG - CCC - GAA - UAA', 'Met - Pro - Glu - STOP', 'Asam Amino Tetap'],
        missense: ['AUG - CCU - GUA - UAA', 'Met - Pro - Val - STOP', 'Anemia Sel Sabit'],
        nonsense: ['AUG - CCU - GAA - UAG', 'Met - Pro - Glu - STOP', 'Kodon Stop Prematur']
      };
      const cur = info[s.mutationType];
      helpers.setMeters('DNA Template', s.dnaStrand, 'Kodon mRNA', cur[0], 'Polipeptida', cur[1], cur[2]);
      helpers.pushChart(s.mutationType === 'normal' ? 100 : s.mutationType === 'silent' ? 95 : 40, 80);
      helpers.setFeedback(
        'Dogma Sentral Biologi: DNA → Transkripsi (Nukleus) → Translasi (Ribosom)',
        `<b>Aturan Pasangan Basa:</b> Transkripsi oleh <b>RNA Polimerase</b> mengubah basa DNA A→U, T→A, G→C, C→G. Pada mutasi <b>Missense</b>, kodon GAA (Asam Glutamat) berubah menjadi GUA (Valin) penyebab <b>Anemia Sel Sabit</b>.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(cx - 190, cy - 70, 380, 38, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 14px Courier New';
      ctx.fillText(`DNA 3':  ${s.dnaStrand}  :5'`, cx, cy - 46);

      const mrnaMap = { normal: 'AUG - CCU - GAA - UAA', silent: 'AUG - CCC - GAA - UAA', missense: 'AUG - CCU - GUA - UAA', nonsense: 'AUG - CCU - GAA - UAG' };
      ctx.fillStyle = 'rgba(52, 211, 153, 0.2)'; ctx.strokeStyle = '#34d399';
      ctx.beginPath(); ctx.roundRect(cx - 190, cy - 12, 380, 38, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#34d399';
      ctx.fillText(`mRNA 5': ${mrnaMap[s.mutationType]} :3'`, cx, cy + 12);

      const aaMap = { normal: ['Met', 'Prolin', 'Glutamat', 'STOP'], silent: ['Met', 'Prolin', 'Glutamat', 'STOP'], missense: ['Met', 'Prolin', 'VALIN!', 'STOP'], nonsense: ['Met', 'Prolin', 'Glutamat', 'STOP'] };
      const colors = ['#38bdf8', '#c084fc', s.mutationType === 'missense' ? '#f43f5e' : '#34d399', '#fbbf24'];
      aaMap[s.mutationType].forEach((aa, idx) => {
        const ax = cx - 135 + idx * 90;
        ctx.fillStyle = colors[idx]; ctx.beginPath(); ctx.arc(ax, cy + 65, 21, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#020617'; ctx.font = 'bold 9.5px Segoe UI'; ctx.fillText(aa, ax, cy + 68);
      });
    }
  },

  // ==========================================================================
  // 16. PERSILANGAN GENETIKA HUKUM MENDEL — CUSTOM GENOTIPE INDUK SENDIRI!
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
          <div class="control-label"><span>Genotipe Induk 1 (♂):</span><span class="val-tag">${s.p1}</span></div>
          <div class="btn-row" style="margin-bottom:4px;">
            <button class="ui-btn ${s.p1 === 'BB' ? 'active' : ''}" onclick="setModProp('p1','BB')">BB (Bulat)</button>
            <button class="ui-btn ${s.p1 === 'Bb' ? 'active' : ''}" onclick="setModProp('p1','Bb')">Bb (Bulat)</button>
            <button class="ui-btn ${s.p1 === 'bb' ? 'active' : ''}" onclick="setModProp('p1','bb')">bb (Keriput)</button>
          </div>
          <div class="control-label"><span>Genotipe Induk 2 (♀):</span><span class="val-tag">${s.p2}</span></div>
          <div class="btn-row" style="margin-bottom:4px;">
            <button class="ui-btn ${s.p2 === 'BB' ? 'active' : ''}" onclick="setModProp('p2','BB')">BB (Bulat)</button>
            <button class="ui-btn ${s.p2 === 'Bb' ? 'active' : ''}" onclick="setModProp('p2','Bb')">Bb (Bulat)</button>
            <button class="ui-btn ${s.p2 === 'bb' ? 'active' : ''}" onclick="setModProp('p2','bb')">bb (Keriput)</button>
          </div>
          <div class="btn-row">
            <button class="ui-btn ${s.dominance === 'full' ? 'green-active' : ''}" onclick="setModProp('dominance','full')">Dominan Penuh</button>
            <button class="ui-btn ${s.dominance === 'inter' ? 'amber-active' : ''}" onclick="setModProp('dominance','inter')">Intermediet (Semidominan)</button>
          </div>
        ` : `<div style="font-size:10.5px; color:#cbd5e1; margin-top:4px;">Persilangan 2 sifat beda: B = Bulat, b = Keriput, K = Kuning, k = Hijau (Rasio Klasik 9 : 3 : 3 : 1).</div>`}
      `;
    },
    update(s, dt, simTime, helpers) {
      if (s.mode === 'mono') {
        const g1 = [s.p1[0], s.p1[1]], g2 = [s.p2[0], s.p2[1]];
        const kids = [];
        g1.forEach(a => g2.forEach(b => kids.push(a === 'B' || b === 'B' ? (a === b ? 'BB' : 'Bb') : 'bb')));
        const cBB = kids.filter(k => k === 'BB').length, cBb = kids.filter(k => k === 'Bb').length, cbb = kids.filter(k => k === 'bb').length;
        const phenoTxt = s.dominance === 'full' ? `${(cBB + cBb) * 25}% Bulat : ${cbb * 25}% Keriput` : `${cBB * 25}% Bulat : ${cBb * 25}% Oval : ${cbb * 25}% Keriput`;

        helpers.setMeters('Induk Custom (P₁)', `${s.p1} × ${s.p2}`, 'Rasio Genotipe F₁', `${cBB} BB : ${cBb} Bb : ${cbb} bb`, 'Rasio Fenotipe F₁', phenoTxt, s.dominance === 'full' ? 'Dominansi Penuh' : 'Sifat Intermediet');
        helpers.pushChart((cBB + cBb) * 25, cbb * 25);
        helpers.setFeedback(
          `Persilangan Monohibrid Custom (${s.p1} × ${s.p2}) — Hukum I Mendel`,
          `<b>Hasil Diagram Punnett:</b> Persilangan <b>${s.p1} × ${s.p2}</b> menghasilkan rasio genotipe <b>${cBB} BB : ${cBb} Bb : ${cbb} bb</b> dengan rasio fenotipe <b>${phenoTxt}</b>.`
        );
      } else {
        helpers.setMeters('Induk Dihibrid', 'BbKk × BbKk', 'Macam Gamet', '4 Jenis (BK, Bk, bK, bk)', 'Rasio Fenotipe F₂', '9 : 3 : 3 : 1', 'Hukum II Mendel');
        helpers.pushChart(56.25, 18.75);
        helpers.setFeedback('Persilangan Dihibrid (BbKk × BbKk) — Hukum II Mendel', '<b>Hukum Asortasi Bebas:</b> Pasangan alel B/b dan K/k berpisah secara bebas saat Metafase I Meiosis membentuk rasio fenotipe klasik <b>9 : 3 : 3 : 1</b>.');
      }
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42;
      ctx.textAlign = 'center';
      if (s.mode === 'mono') {
        const topG = [s.p1[0], s.p1[1]], leftG = [s.p2[0], s.p2[1]];
        ctx.font = 'bold 13.5px Segoe UI'; ctx.fillStyle = '#fbbf24';
        ctx.fillText(`Diagram Punnett Custom: ${s.p1} × ${s.p2}`, cx, cy - 88);
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(topG[0], cx - 35, cy - 56); ctx.fillText(topG[1], cx + 55, cy - 56);
        ctx.fillText(leftG[0], cx - 95, cy - 10); ctx.fillText(leftG[1], cx - 95, cy + 56);

        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 2; c++) {
            const bx = cx - 75 + c * 90, by = cy - 42 + r * 66;
            const g1 = leftG[r], g2 = topG[c];
            const geno = (g1 === 'B' || g2 === 'B') ? (g1 === g2 ? 'BB' : 'Bb') : 'bb';
            const label = geno === 'BB' ? '🟡 Bulat' : geno === 'Bb' ? (s.dominance === 'full' ? '🟡 Bulat' : '🟠 Oval (Inter)') : '🟢 Keriput';
            ctx.fillStyle = geno === 'bb' ? 'rgba(244, 63, 94, 0.25)' : 'rgba(52, 211, 153, 0.25)';
            ctx.strokeStyle = geno === 'bb' ? '#fb7185' : '#34d399';
            ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(bx, by, 82, 58, 8); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px Segoe UI'; ctx.fillText(geno, bx + 41, by + 24);
            ctx.font = '10px Segoe UI'; ctx.fillStyle = '#cbd5e1'; ctx.fillText(label, bx + 41, by + 43);
          }
        }
      } else {
        const gametes = ['BK', 'Bk', 'bK', 'bk'];
        const cellW = 58, cellH = 38, startX = cx - 95, startY = cy - 68;
        ctx.font = 'bold 11px Segoe UI'; ctx.fillStyle = '#38bdf8';
        gametes.forEach((g, i) => { ctx.fillText(g, startX + i * cellW + 29, startY - 8); ctx.fillText(g, startX - 18, startY + i * cellH + 23); });
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const gA = gametes[r], gB = gametes[c];
            const bStr = (gA[0] === 'B' || gB[0] === 'B') ? (gA[0] === gB[0] ? 'BB' : 'Bb') : 'bb';
            const kStr = (gA[1] === 'K' || gB[1] === 'K') ? (gA[1] === gB[1] ? 'KK' : 'Kk') : 'kk';
            const hasB = bStr.includes('B'), hasK = kStr.includes('K');
            const col = hasB && hasK ? '#34d399' : hasB ? '#38bdf8' : hasK ? '#fbbf24' : '#f43f5e';
            const px = startX + c * cellW, py = startY + r * cellH;
            ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.strokeRect(px + 1, py + 1, cellW - 2, cellH - 2);
            ctx.fillStyle = col; ctx.font = 'bold 10px Courier New'; ctx.fillText(bStr + kStr, px + 29, py + 16);
          }
        }
      }
    }
  },

  // ==========================================================================
  // 17. DINAMIKA EKOSISTEM: SIMULASI POPULASI LOTKA-VOLTERRA & PIRAMIDA ENERGI
  // ==========================================================================
  ecosystem: {
    category: 'genetics',
    title: '🌍 Dinamika Ekosistem: Interaksi Populasi & Piramida Energi',
    state: { viewMode: 'dynamics', grass: 80, rabbits: 40, wolves: 15, producerEnergy: 10000, pesticide: false, organisms: [] },
    init(s) {
      s.grass = 80; s.rabbits = 40; s.wolves = 15; s.pesticide = false;
      s.organisms = Array.from({ length: 28 }, (_, i) => ({
        type: i < 14 ? 'grass' : i < 23 ? 'rabbit' : 'wolf',
        x: (Math.random() - 0.5) * 320, y: (Math.random() - 0.5) * 140,
        vx: (Math.random() - 0.5) * 28, vy: (Math.random() - 0.5) * 22
      }));
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Mode Simulasi Ekosistem</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.viewMode === 'dynamics' ? 'green-active' : ''}" onclick="setModProp('viewMode','dynamics')">🐇 Dinamika Populasi</button>
          <button class="ui-btn ${s.viewMode === 'pyramid' ? 'active' : ''}" onclick="setModProp('viewMode','pyramid')">📐 Piramida Energi 10%</button>
        </div>
        ${s.viewMode === 'dynamics' ? `
          <div class="btn-row" style="margin-bottom:4px;">
            <button class="ui-btn" onclick="setModProp('rabbits', Math.min(100, ${s.rabbits} + 20))">+20 Kelinci</button>
            <button class="ui-btn" onclick="setModProp('wolves', Math.min(80, ${s.wolves} + 10))">+10 Serigala</button>
          </div>
          <div class="btn-row">
            <button class="ui-btn danger-active" onclick="setModProp('wolves', Math.max(0, ${s.wolves} - 12))">⚠️ Perburuan Predator (-12)</button>
            <button class="ui-btn ${s.pesticide ? 'danger-active' : ''}" onclick="setModProp('pesticide', !${s.pesticide})">☠️ Pestisida DDT</button>
          </div>
        ` : `
          <div class="control-label"><span>Energi Produsen (Trofik I)</span><span class="val-tag">${s.producerEnergy} kkal</span></div>
          <input type="range" min="2000" max="20000" step="1000" value="${s.producerEnergy}" oninput="setModProp('producerEnergy', +this.value)">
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
        helpers.setMeters('Produsen (Rumput)', `${Math.round(s.grass)} unit`, 'Konsumen I (Kelinci)', `${Math.round(s.rabbits)} ekor`, 'Predator (Serigala)', `${Math.round(s.wolves)} ekor`, s.pesticide ? 'BIOMAGNIFIKASI PUNCAK!' : 'Homeostasis Ekosistem');
        helpers.pushChart(s.rabbits, s.wolves * 1.8);
        helpers.setFeedback('Dinamika Ekosistem: Fluktuasi Predator-Mangsa (Lotka-Volterra)', '<b>Keseimbangan Dinamis:</b> Populasi predator dan mangsa saling mengendalikan secara siklik. Pencemaran pestisida DDT terakumulasi paling pekat di tingkat trofik puncak (biomagnifikasi).');
      } else {
        const t1 = s.producerEnergy, t2 = t1 * 0.1, t3 = t2 * 0.1, t4 = t3 * 0.1;
        helpers.setMeters('Produsen → Konsumen I', `${t1} → ${t2} kkal`, 'Konsumen II → III', `${t3} → ${t4} kkal`, 'Efisiensi Transfer', '10% per Trofik', 'Hukum 10% Lindeman');
        helpers.pushChart(t2 / 20, s.pesticide ? 95 : 20);
        helpers.setFeedback('Piramida Energi (Aturan 10% Lindeman)', '<b>Aliran Energi:</b> Hanya ~10% energi kimia yang berpindah ke tingkat trofik berikutnya, sedangkan ~90% hilang sebagai panas respirasi.');
      }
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
          ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Segoe UI';
          ctx.fillText(`${lv.name} — ${lv.e} kkal`, cx, y + 23);
        });
      }
    }
  }
};
