

window.MODULES_CELL_PHYSIO_GEN = {
  // ==========================================================================
  // 8. OSMOSIS & PLASMOLISIS SEL TUMBUHAN (RHOEO DISCOLOR)
  // ==========================================================================
  osmosis: {
    category: 'cell',
    title: '🔬 Osmosis & Plasmolisis Sel Tumbuhan (Rhoeo discolor)',
    state: {
      solution: 'isotonic',
      turgor: 1.0
    },
    init(s) {
      s.solution = 'isotonic';
      s.turgor = 1.0;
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
      const targetTurgor = s.solution === 'hypotonic' ? 1.14 : s.solution === 'hypertonic' ? 0.48 : 1.0;
      s.turgor += (targetTurgor - s.turgor) * dt * 2.2;

      const statusTxt = s.turgor > 1.06
        ? 'Turgid (Tekanan Turgor Maksimum)'
        : s.turgor < 0.65
        ? 'PLASMOLISIS (Membran Lepas!)'
        : 'Setimbang (Isotonik)';

      helpers.setMeters(
        'Konsentrasi Luar', s.solution === 'hypotonic' ? 'Hipotonik (Encer)' : s.solution === 'hypertonic' ? 'Hipertonik (Pekat)' : 'Isotonik',
        'Arah Difusi Air', s.solution === 'hypotonic' ? 'Air Masuk ke Vakuola' : s.solution === 'hypertonic' ? 'Air Keluar dari Sel' : 'Seimbang (Masuk = Keluar)',
        'Volume Vakuola', `${Math.round(s.turgor * 85)}%`,
        statusTxt
      );
      helpers.pushChart(s.turgor * 80, s.solution === 'hypertonic' ? 20 : s.solution === 'hypotonic' ? 95 : 55);
      helpers.setFeedback(
        `Transpor Pasif Osmosis: ${statusTxt}`,
        s.solution === 'hypertonic'
          ? `<b>Mekanisme Plasmolisis:</b> Larutan gula pekat memiliki konsentrasi zat terlarut lebih tinggi (<b>potensial air rendah</b>) daripada cairan sel. Molekul air berosmosis keluar menembus membran semipermeabel sehingga vakuola antosianin menyusut dan <b>membran plasma terlepas dari dinding sel selulosa</b>.`
          : s.solution === 'hypotonic'
          ? `<b>Kondisi Turgid:</b> Akuades memiliki potensial air lebih tinggi daripada sitoplasma sehingga air berosmosis masuk ke vakuola. Sel membengkak dan menimbulkan <b>tekanan turgor</b> terhadap dinding sel kaku (sel tumbuhan tidak lisis/pecah karena ditahan dinding selulosa).`
          : `<b>Kondisi Isotonik (Setimbang Dinamis):</b> Konsentrasi zat terlarut di dalam vakuola sama dengan lingkungan luar sehingga laju molekul air yang masuk dan keluar sel sama besar.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const mx = w * 0.5, my = h * 0.43;
      helpers.drawMicroscopeLens(ctx, mx, my, 118, 'Epidermis Bawah Daun Rhoeo discolor (400x)', () => {
        const cols = [-1, 0, 1];
        const rows = [-1, 0, 1];
        cols.forEach(c => {
          rows.forEach(r => {
            const cellX = mx + c * 70;
            const cellY = my + r * 50;
            ctx.strokeStyle = '#34d399';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.roundRect(cellX - 32, cellY - 22, 64, 44, 6);
            ctx.stroke();

            const vw = Math.min(58, 56 * s.turgor);
            const vh = Math.min(38, 36 * s.turgor);
            ctx.fillStyle = 'rgba(168, 85, 247, 0.72)';
            ctx.beginPath();
            ctx.roundRect(cellX - vw / 2, cellY - vh / 2, vw, vh, s.turgor < 0.7 ? 14 : 5);
            ctx.fill();
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          });
        });
      });
    }
  },

  // ==========================================================================
  // 9. KLASIFIKASI 5 KINGDOM (MIKROSKOP KOMPARATIF SEL)
  // ==========================================================================
  kingdoms: {
    category: 'cell',
    title: '🧬 Laboratorium Klasifikasi 5 Kingdom (Whittaker)',
    state: {
      kingdom: 'monera'
    },
    init(s) { s.kingdom = 'monera'; },
    renderControls(s) {
      return `
        <div class="section-title">3. Pilih Spesimen 5 Kingdom</div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.kingdom === 'monera' ? 'active' : ''}" onclick="setModProp('kingdom','monera')">🦠 Monera</button>
          <button class="ui-btn ${s.kingdom === 'protista' ? 'active' : ''}" onclick="setModProp('kingdom','protista')">🧫 Protista</button>
          <button class="ui-btn ${s.kingdom === 'fungi' ? 'active' : ''}" onclick="setModProp('kingdom','fungi')">🍄 Fungi</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn ${s.kingdom === 'plantae' ? 'green-active' : ''}" onclick="setModProp('kingdom','plantae')">🌿 Plantae</button>
          <button class="ui-btn ${s.kingdom === 'animalia' ? 'amber-active' : ''}" onclick="setModProp('kingdom','animalia')">🐾 Animalia</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const db = {
        monera: ['Prokariotik (Tanpa Membran Inti)', 'Peptidoglikan', 'Uniseluler', 'Bakteri & Cyanobacteria'],
        protista: ['Eukariotik', 'Bervariasi / Tanpa Dinding', 'Umumnya Uniseluler', 'Amoeba, Paramecium, Alga'],
        fungi: ['Eukariotik', 'Zat Kitin (Heterotrof)', 'Uniseluler / Multiseluler', 'Rhizopus, Volvariella'],
        plantae: ['Eukariotik', 'Selulosa + Kloroplas', 'Multiseluler (Autotrof)', 'Lumut, Paku, Tumbuhan Biji'],
        animalia: ['Eukariotik', 'Tidak Ada Dinding Sel', 'Multiseluler (Heterotrof)', 'Invertebrata & Vertebrata']
      };
      const d = db[s.kingdom];
      helpers.setMeters('Tipe Sel', d[0], 'Dinding Sel', d[1], 'Organisasi Sel', d[2], d[3]);
      helpers.pushChart(s.kingdom === 'monera' ? 20 : s.kingdom === 'protista' ? 40 : s.kingdom === 'fungi' ? 60 : s.kingdom === 'plantae' ? 80 : 100, 75);
      helpers.setFeedback(
        `Sistem Klasifikasi 5 Kingdom (R.H. Whittaker) — ${s.kingdom.toUpperCase()}`,
        `<b>Kriteria Taksonomi Utama:</b> (1) Struktur sel: <b>${d[0]}</b>. (2) Komposisi dinding sel: <b>${d[1]}</b>. (3) Tingkat organisasi tubuh: <b>${d[2]}</b>. Contoh organisme: <i>${d[3]}</i>.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const mx = w * 0.5, my = h * 0.43;
      helpers.drawMicroscopeLens(ctx, mx, my, 115, `Struktur Sel Kingdom ${s.kingdom.toUpperCase()}`, () => {
        if (s.kingdom === 'monera') {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(mx - 65, my - 30, 130, 60, 30); ctx.stroke();
          ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(mx, my, 18, 0, Math.PI * 1.6); ctx.stroke();
          ctx.strokeStyle = '#94a3b8';
          ctx.beginPath(); ctx.moveTo(mx + 65, my); ctx.quadraticCurveTo(mx + 90, my - 15, mx + 105, my + 8); ctx.stroke();
        } else if (s.kingdom === 'protista') {
          ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(mx, my, 75, 32, -0.2, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(mx - 10, my, 13, 0, Math.PI * 2); ctx.fill();
        } else if (s.kingdom === 'fungi') {
          ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(mx - 85, my - 26, 170, 52, 12); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(mx, my - 26); ctx.lineTo(mx, my + 26); ctx.stroke();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(mx - 42, my, 10, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(mx + 42, my, 10, 0, Math.PI * 2); ctx.fill();
        } else if (s.kingdom === 'plantae') {
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 5;
          ctx.strokeRect(mx - 70, my - 55, 140, 110);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.fillRect(mx - 45, my - 35, 85, 65);
          ctx.fillStyle = '#10b981';
          ctx.beginPath(); ctx.ellipse(mx + 48, my - 30, 11, 6, 0.3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(mx - 52, my + 32, 11, 6, -0.3, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(mx, my, 68, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath(); ctx.arc(mx, my, 20, 0, Math.PI * 2); ctx.fill();
        }
      });
    }
  },

  // ==========================================================================
  // 10. KUNCI DETERMINASI & KLADOGRAM KLASIFIKASI
  // ==========================================================================
  taxonomy: {
    category: 'cell',
    title: '🌿 Kunci Determinasi Dikotom & Binomial Nomenklatur',
    state: {
      specimenIdx: 0,
      step: 0
    },
    init(s) { s.step = 0; },
    renderControls(s) {
      const specs = ['Lumut Daun', 'Tumbuhan Paku', 'Melinjo (Gymnos)', 'Mangga (Angios)'];
      return `
        <div class="section-title">3. Pilih Spesimen Tumbuhan Uji</div>
        <div class="btn-row" style="margin-bottom:6px;">
          ${specs.map((sp, i) => `<button class="ui-btn ${s.specimenIdx === i ? 'active' : ''}" onclick="setModProp('specimenIdx',${i}); setModProp('step',0)">${sp.split(' ')[0]}</button>`).join('')}
        </div>
        <div class="btn-row">
          <button class="ui-btn green-active" onclick="setModProp('step', Math.min(2, ${s.step} + 1))">🔍 Telusuri Kunci Dikotom (${s.step + 1}/3)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const data = [
        ['1a. Tidak berpembuluh (Talus)', '2a. Menghasilkan spora', 'Polytrichum commune (Bryophyta)'],
        ['1b. Berpembuluh (Kormus)', '2a. Menghasilkan spora (Sorus)', 'Adiantum cuneatum (Pteridophyta)'],
        ['1b. Berpembuluh (Kormus)', '2b. Berbiji terbuka (Strobilus)', 'Gnetum gnemon (Gymnospermae)'],
        ['1b. Berpembuluh (Kormus)', '2b. Berbiji tertutup (Bunga)', 'Mangifera indica (Angiospermae)']
      ];
      const cur = data[s.specimenIdx];
      helpers.setMeters(
        'Langkah 1 (Pembuluh)', cur[0],
        'Langkah 2 (Alat Biak)', s.step >= 1 ? cur[1] : 'Klik Telusuri...',
        'Hasil Identifikasi', s.step >= 2 ? cur[2] : 'Belum Selesai',
        'Kunci Dikotom'
      );
      helpers.pushChart((s.step + 1) * 33, (s.specimenIdx + 1) * 25);
      helpers.setFeedback(
        `Identifikasi Taksonomi: ${s.step >= 2 ? cur[2] : 'Sedang Menelusuri Kunci Dikotom...'}`,
        `<b>Aturan Binomial Nomenklatur (Carolus Linnaeus):</b> Nama ilmiah terdiri dari 2 kata bahasa Latin; kata pertama menunjukkan <b>Genus</b> (diawali huruf kapital) dan kata kedua menunjukkan <b>penunjuk spesies</b> (huruf kecil), ditulis miring atau digarisbawahi terpisah.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42;
      ctx.textAlign = 'center';

      const nodes = [
        { x: cx, y: cy - 82, txt: '1. Organisme Kingdom Plantae', active: true },
        { x: cx - 135, y: cy - 15, txt: '1a. Tidak Berpembuluh (Atracheophyta)', active: s.specimenIdx === 0 },
        { x: cx + 135, y: cy - 15, txt: '1b. Berpembuluh (Tracheophyta)', active: s.specimenIdx > 0 },
        { x: cx + 45, y: cy + 52, txt: '2a. Berspora (Paku)', active: s.specimenIdx === 1 && s.step >= 1 },
        { x: cx + 215, y: cy + 52, txt: '2b. Berbiji (Spermatophyta)', active: s.specimenIdx >= 2 && s.step >= 1 }
      ];

      ctx.strokeStyle = 'rgba(148,163,184,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 66); ctx.lineTo(cx - 135, cy - 30);
      ctx.moveTo(cx, cy - 66); ctx.lineTo(cx + 135, cy - 30);
      ctx.moveTo(cx + 135, cy); ctx.lineTo(cx + 45, cy + 36);
      ctx.moveTo(cx + 135, cy); ctx.lineTo(cx + 215, cy + 36);
      ctx.stroke();

      nodes.forEach(n => {
        ctx.fillStyle = n.active ? '#0284c7' : '#1e293b';
        ctx.strokeStyle = n.active ? '#34d399' : '#475569';
        ctx.beginPath();
        ctx.roundRect(n.x - 102, n.y - 16, 204, 32, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '11px Segoe UI';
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
    state: {
      activity: 1,
      plaque: 0,
      beatPhase: 0
    },
    init(s) {
      s.activity = 1;
      s.plaque = 0;
      s.beatPhase = 0;
    },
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

      helpers.setMeters(
        'Frekuensi Jantung', `${bpm} BPM`,
        'Tekanan Darah', `${sys}/${dia} mmHg`,
        'Aliran O₂ Koroner', `${Math.max(20, 100 - s.plaque)}%`,
        s.plaque > 50 ? 'HIPERTENSI & ISKEMIA!' : 'Sirkulasi Ganda Normal'
      );
      helpers.pushChart(ecg, bpm / 2);
      helpers.setFeedback(
        `Sistem Peredaran Darah Ganda Tertutup (${bpm} BPM | ${sys}/${dia} mmHg)`,
        `<b>Siklus Jantung (Sistol & Diastol):</b> (1) <b>Peredaran Darah Kecil:</b> Bilik kanan → arteri pulmonalis → paru-paru → vena pulmonalis → serambi kiri. (2) <b>Peredaran Darah Besar:</b> Bilik kiri (otot paling tebal) memompa darah kaya O₂ ke seluruh tubuh melalui <b>aorta</b>. Gelombang <b>QRS</b> pada grafik EKG menunjukkan depolarisasi (kontraksi) bilik jantung.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.43;
      const pulse = 1 + Math.sin(s.beatPhase) * 0.08;
      const valveOpen = Math.sin(s.beatPhase) > 0;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);

      // Jantung Kanan (Darah kaya CO2)
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath(); ctx.roundRect(-85, -70, 80, 52, 16); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-85, -10, 80, 88, 22); ctx.fill();

      // Jantung Kiri (Darah kaya O2)
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.roundRect(5, -70, 80, 52, 16); ctx.fill();
      ctx.beginPath(); ctx.roundRect(5, -10, 80, 88, 22); ctx.fill();

      // Katup Trikuspidalis & Bikuspidalis membuka-menutup dinamis
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.5;
      const vAng = valveOpen ? 0.5 : 0;
      ctx.beginPath();
      ctx.moveTo(-65, -14); ctx.lineTo(-45, -14 + vAng * 14);
      ctx.moveTo(-25, -14); ctx.lineTo(-45, -14 + vAng * 14);
      ctx.moveTo(25, -14); ctx.lineTo(45, -14 + vAng * 14);
      ctx.moveTo(65, -14); ctx.lineTo(45, -14 + vAng * 14);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10.5px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText('Serambi Kanan', -45, -42);
      ctx.fillText('Bilik Kanan (CO₂)', -45, 38);
      ctx.fillText('Serambi Kiri', 45, -42);
      ctx.fillText('Bilik Kiri (O₂)', 45, 38);
      ctx.restore();
    }
  },

  // ==========================================================================
  // 12. SISTEM PERNAPASAN & SPIROMETER PARU-PARU
  // ==========================================================================
  respiration: {
    category: 'physio',
    title: '🫁 Mekanisme Pernapasan & Spirometer Paru-Paru',
    state: {
      breathMode: 'tidal',
      phase: 0
    },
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

      helpers.setMeters(
        'Fase Napas', isInhale ? 'INSPIRASI (Diafragma Kontraksi)' : 'EKSPIRASI (Relaksasi)',
        'Volume Paru-Paru', `${vol} mL`,
        'Jenis Volume', s.breathMode === 'tidal' ? 'Volume Tidal (500 mL)' : 'Kapasitas Vital (4500 mL)',
        'Difusi Alveolus O₂ ↔ CO₂'
      );
      helpers.pushChart(vol / 60, isInhale ? 75 : 30);
      helpers.setFeedback(
        `Spirometer Digital: ${isInhale ? 'Fase Inspirasi (Udara Masuk)' : 'Fase Ekspirasi (Udara Keluar)'}`,
        `<b>Mekanisme Pernapasan Perut:</b> Pada fase <b>inspirasi</b>, otot diafragma berkontraksi (mendatar), volume rongga dada membesar, tekanan intrapulmonal turun menjadi ~758 mmHg (&lt; 760 mmHg atmosfer), sehingga udara mengalir masuk hingga ke <b>alveolus</b> untuk berdifusi dengan kapiler darah.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.42;
      const expand = (Math.sin(s.phase) + 1) / 2;
      const scale = 0.85 + expand * (s.breathMode === 'tidal' ? 0.12 : 0.32);

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 105);
      ctx.lineTo(cx, cy - 42);
      ctx.lineTo(cx - 45, cy - 15);
      ctx.moveTo(cx, cy - 42);
      ctx.lineTo(cx + 45, cy - 15);
      ctx.stroke();

      ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx - 58 * scale, cy + 10, 46 * scale, 72 * scale, 0.15, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx + 58 * scale, cy + 10, 46 * scale, 72 * scale, -0.15, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      const curveY = cy + 110 - (1 - expand) * 32;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx - 115, cy + 100);
      ctx.quadraticCurveTo(cx, curveY, cx + 115, cy + 100);
      ctx.stroke();
    }
  },

  // ==========================================================================
  // 13. MEKANISME KERJA OTOT & SARKOMER (AKTIN - MIOSIN)
  // ==========================================================================
  muscle: {
    category: 'physio',
    title: '💪 Mekanisme Kontraksi Otot & Sarkomer (Sliding Filament)',
    state: {
      contracted: false,
      slide: 0
    },
    init(s) { s.contracted = false; s.slide = 0; },
    renderControls(s) {
      return `
        <div class="section-title">3. Rangsangan Impuls Saraf & ATP</div>
        <div class="btn-row">
          <button class="ui-btn ${!s.contracted ? 'green-active' : ''}" onclick="setModProp('contracted', false)">😌 Relaksasi (Lengan Lurus)</button>
          <button class="ui-btn ${s.contracted ? 'amber-active' : ''}" onclick="setModProp('contracted', true)">💪 Kontraksi Bisep (Ca²⁺ + ATP)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const target = s.contracted ? 1 : 0;
      s.slide += (target - s.slide) * dt * 3;

      helpers.setMeters(
        'Otot Antagonis', s.contracted ? 'Bisep Kontraksi | Trisep Relaksasi' : 'Bisep Relaksasi | Trisep Kontraksi',
        'Pita I & Zona H', s.contracted ? 'Memendek (Aktin Bergeser)' : 'Memanjang (Normal)',
        'Pita A (Miosin)', 'Tetap Konstan',
        s.contracted ? 'Aktomiosin Terbentuk' : 'Otot Istirahat'
      );
      helpers.pushChart(s.slide * 90 + 10, s.contracted ? 85 : 15);
      helpers.setFeedback(
        'Teori Pergeseran Filamen (Sliding Filament Theory — Huxley)',
        `<b>Urutan Kontraksi Otot Lurik:</b> Impuls saraf memicu pelepasan ion <b>Ca²⁺</b> dari retikulum sarkoplasma → Ca²⁺ berikatan dengan <b>troponin</b> menggeser <b>tropomiosin</b> sehingga sisi aktif aktin terbuka → kepala <b>miosin</b> (dengan hidrolisis <b>ATP</b>) menarik filamen aktin ke tengah sarkomer. Akibatnya <b>Garis Z saling mendekat</b>, <b>Pita I dan Zona H memendek</b>, sedangkan panjang <b>Pita A tetap</b>.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.44;
      const offset = s.slide * 38;

      const zLeft = cx - 150 + offset;
      const zRight = cx + 150 - offset;

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(zLeft, cy - 70); ctx.lineTo(zLeft, cy + 70);
      ctx.moveTo(zRight, cy - 70); ctx.lineTo(zRight, cy + 70);
      ctx.stroke();

      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 4;
      [-42, 0, 42].forEach(dy => {
        ctx.beginPath(); ctx.moveTo(zLeft, cy + dy); ctx.lineTo(zLeft + 105, cy + dy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(zRight, cy + dy); ctx.lineTo(zRight - 105, cy + dy); ctx.stroke();
      });

      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 8;
      [-21, 21].forEach(dy => {
        ctx.beginPath(); ctx.moveTo(cx - 85, cy + dy); ctx.lineTo(cx + 85, cy + dy); ctx.stroke();
      });

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 11.5px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText('Garis Z', zLeft, cy - 80);
      ctx.fillText('Garis Z', zRight, cy - 80);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('Sarkomer: Filamen Aktin (Hijau) & Miosin (Merah)', cx, cy + 95);
    }
  },

  // ==========================================================================
  // 14. SINTESIS PROTEIN (TRANSKRIPSI & TRANSLASI) & MUTASI DNA
  // ==========================================================================
  protein_synth: {
    category: 'genetics',
    title: '🧬 Sintesis Protein (Transkripsi-Translasi) & Mutasi DNA',
    state: {
      dnaStrand: 'TAC-GGA-CTT-ATT',
      mutationType: 'normal'
    },
    init(s) {
      s.dnaStrand = 'TAC-GGA-CTT-ATT';
      s.mutationType = 'normal';
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Uji Mutasi Titik (Substitusi Basa DNA)</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.mutationType === 'normal' ? 'green-active' : ''}" onclick="setModProp('mutationType','normal'); setModProp('dnaStrand','TAC-GGA-CTT-ATT')">✅ DNA Normal</button>
          <button class="ui-btn ${s.mutationType === 'silent' ? 'active' : ''}" onclick="setModProp('mutationType','silent'); setModProp('dnaStrand','TAC-GGG-CTT-ATT')">🤫 Mutasi Diam (Silent)</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn ${s.mutationType === 'missense' ? 'amber-active' : ''}" onclick="setModProp('mutationType','missense'); setModProp('dnaStrand','TAC-GGA-CAT-ATT')">⚠️ Salah Arti (Missense)</button>
          <button class="ui-btn ${s.mutationType === 'nonsense' ? 'danger-active' : ''}" onclick="setModProp('mutationType','nonsense'); setModProp('dnaStrand','TAC-GGA-CTT-ATC')">🛑 Tanpa Arti (Nonsense)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const info = {
        normal: ['AUG - CCU - GAA - UAA', 'Met - Pro - Glu - STOP', 'Protein Hemoglobin Normal'],
        silent: ['AUG - CCC - GAA - UAA', 'Met - Pro - Glu - STOP', 'Asam Amino Tetap (Mutasi Diam)'],
        missense: ['AUG - CCU - GUA - UAA', 'Met - Pro - Val - STOP', 'Anemia Sel Sabit (Glu → Val)'],
        nonsense: ['AUG - CCU - GAA - UAG', 'Met - Pro - Glu - STOP', 'Kodon Stop Prematur']
      };
      const cur = info[s.mutationType];
      helpers.setMeters(
        'DNA Template (3′→5′)', s.dnaStrand,
        'Kodon mRNA (5′→3′)', cur[0],
        'Rantai Polipeptida', cur[1],
        cur[2]
      );
      helpers.pushChart(s.mutationType === 'normal' ? 100 : s.mutationType === 'silent' ? 95 : 40, 80);
      helpers.setFeedback(
        `Dogma Sentral Biologi: DNA → Transkripsi (Nukleus) → Translasi (Ribosom)`,
        `<b>Aturan Pasangan Basa:</b> Saat transkripsi oleh <b>RNA Polimerase</b>, basa DNA A→U, T→A, G→C, C→G. Pada mutasi <b>Missense</b> (CTT → CAT), kodon mRNA berubah dari <b>GAA (Asam Glutamat)</b> menjadi <b>GUA (Valin)</b> yang menyebabkan kelainan bentuk eritrosit pada penyakit <b>Anemia Sel Sabit (Sickle Cell Anemia)</b>.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.43;
      ctx.textAlign = 'center';

      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(cx - 190, cy - 72, 380, 40, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 14px Courier New';
      ctx.fillText(`DNA 3':  ${s.dnaStrand}  :5'`, cx, cy - 47);

      const mrnaMap = {
        normal: 'AUG - CCU - GAA - UAA',
        silent: 'AUG - CCC - GAA - UAA',
        missense: 'AUG - CCU - GUA - UAA',
        nonsense: 'AUG - CCU - GAA - UAG'
      };
      ctx.fillStyle = 'rgba(52, 211, 153, 0.2)';
      ctx.strokeStyle = '#34d399';
      ctx.beginPath(); ctx.roundRect(cx - 190, cy - 12, 380, 40, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#34d399';
      ctx.fillText(`mRNA 5': ${mrnaMap[s.mutationType]} :3'`, cx, cy + 13);

      const aaMap = {
        normal: ['Met (Start)', 'Prolin', 'Asam Glutamat', 'STOP'],
        silent: ['Met (Start)', 'Prolin', 'Asam Glutamat', 'STOP'],
        missense: ['Met (Start)', 'Prolin', 'VALIN (Mutasi!)', 'STOP'],
        nonsense: ['Met (Start)', 'Prolin', 'Asam Glutamat', 'STOP (UAG)']
      };
      const colors = ['#38bdf8', '#c084fc', s.mutationType === 'missense' ? '#f43f5e' : '#34d399', '#fbbf24'];
      aaMap[s.mutationType].forEach((aa, idx) => {
        const ax = cx - 135 + idx * 90;
        ctx.fillStyle = colors[idx];
        ctx.beginPath(); ctx.arc(ax, cy + 68, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#020617';
        ctx.font = 'bold 9.5px Segoe UI';
        ctx.fillText(aa.split(' ')[0], ax, cy + 71);
      });
    }
  },

  // ==========================================================================
  // 15. PERSILANGAN GENETIKA HUKUM MENDEL (DIAGRAM PUNNETT)
  // ==========================================================================
  mendel: {
    category: 'genetics',
    title: '🌱 Persilangan Genetika Hukum Mendel (Diagram Punnett)',
    state: {
      crossType: 'mono'
    },
    init(s) { s.crossType = 'mono'; },
    renderControls(s) {
      return `
        <div class="section-title">3. Pilih Tipe Persilangan Kacang Ercis</div>
        <div class="btn-row">
          <button class="ui-btn ${s.crossType === 'mono' ? 'green-active' : ''}" onclick="setModProp('crossType','mono')">🧬 Monohibrid (Bb × Bb)</button>
          <button class="ui-btn ${s.crossType === 'test' ? 'active' : ''}" onclick="setModProp('crossType','test')">🧪 Uji Silang / Testcross (Bb × bb)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const isMono = s.crossType === 'mono';
      helpers.setMeters(
        'Genotipe Induk (P₁)', isMono ? 'Bb × Bb (Heterozigot)' : 'Bb × bb (Testcross)',
        'Rasio Genotipe F₁', isMono ? '1 BB : 2 Bb : 1 bb' : '1 Bb : 1 bb',
        'Rasio Fenotipe F₁', isMono ? '75% Bulat : 25% Keriput' : '50% Bulat : 50% Keriput',
        'Hukum Segregasi Bebas'
      );
      helpers.pushChart(isMono ? 75 : 50, isMono ? 25 : 50);
      helpers.setFeedback(
        `Hukum I Mendel (Segregasi Bebas): ${isMono ? 'Persilangan Monohibrid Dominan Penuh' : 'Uji Silang (Testcross)'}`,
        `<b>Penjelasan Genetika:</b> Pada tahap Anafase I Meiosis, pasangan kromosom homolog memisah sehingga alel dominan (<b>B</b> = biji bulat) dan resesif (<b>b</b> = biji keriput) bersegregasi secara bebas ke dalam gamet. <b>Testcross</b> dilakukan dengan menyilangkan individu berfenotipe dominan dengan induk homozigot resesif (<b>bb</b>) untuk menguji kemurnian galurnya.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.43;
      const isMono = s.crossType === 'mono';
      const topG = ['B', 'b'];
      const leftG = isMono ? ['B', 'b'] : ['b', 'b'];

      ctx.textAlign = 'center';
      ctx.font = 'bold 14px Segoe UI';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`Diagram Punnett: ${isMono ? 'Bb × Bb' : 'Bb × bb'}`, cx, cy - 90);

      ctx.fillStyle = '#38bdf8';
      ctx.fillText(topG[0], cx - 35, cy - 58);
      ctx.fillText(topG[1], cx + 55, cy - 58);
      ctx.fillText(leftG[0], cx - 95, cy - 12);
      ctx.fillText(leftG[1], cx - 95, cy + 56);

      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const bx = cx - 75 + c * 90;
          const by = cy - 45 + r * 68;
          const g1 = leftG[r], g2 = topG[c];
          const geno = (g1 === 'B' || g2 === 'B') ? (g1 === g2 ? 'BB' : 'Bb') : 'bb';
          const isDom = geno.includes('B');

          ctx.fillStyle = isDom ? 'rgba(52, 211, 153, 0.25)' : 'rgba(244, 63, 94, 0.25)';
          ctx.strokeStyle = isDom ? '#34d399' : '#fb7185';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(bx, by, 82, 60, 8); ctx.fill(); ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 15px Segoe UI';
          ctx.fillText(geno, bx + 41, by + 25);
          ctx.font = '10.5px Segoe UI';
          ctx.fillStyle = '#cbd5e1';
          ctx.fillText(isDom ? '🟡 Bulat' : '🟢 Keriput', bx + 41, by + 44);
        }
      }
    }
  },

  // ==========================================================================
  // 16. DINAMIKA EKOSISTEM & PIRAMIDA ENERGI 10%
  // ==========================================================================
  ecosystem: {
    category: 'genetics',
    title: '🌍 Dinamika Ekosistem, Piramida Energi 10% & Biomagnifikasi',
    state: {
      producerEnergy: 10000,
      pesticide: false
    },
    init(s) {
      s.producerEnergy = 10000;
      s.pesticide = false;
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Energi Produsen & Gangguan Ekosistem</div>
        <div class="control-label"><span>Energi Produsen (Trofik I)</span><span class="val-tag">${s.producerEnergy} kkal</span></div>
        <input type="range" min="2000" max="20000" step="1000" value="${s.producerEnergy}" oninput="setModProp('producerEnergy', +this.value)">
        <div class="btn-row" style="margin-top:4px;">
          <button class="ui-btn ${s.pesticide ? 'danger-active' : ''}" onclick="setModProp('pesticide', !${s.pesticide})">☠️ ${s.pesticide ? 'Hentikan Pestisida DDT' : 'Simulasi Pencemaran DDT (Biomagnifikasi)'}</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const t1 = s.producerEnergy;
      const t2 = t1 * 0.1;
      const t3 = t2 * 0.1;
      const t4 = t3 * 0.1;

      helpers.setMeters(
        'Produsen → Konsumen I', `${t1} → ${t2} kkal`,
        'Konsumen II → III', `${t3} → ${t4} kkal`,
        'Efisiensi Transfer', '10% per Tingkat Trofik',
        s.pesticide ? 'BIOMAGNIFIKASI PUNCAK!' : 'Keseimbangan Trofik'
      );
      helpers.pushChart(t2 / 20, s.pesticide ? 95 : 20);
      helpers.setFeedback(
        'Piramida Energi (Aturan 10% Lindeman) & Biomagnifikasi Polutan',
        s.pesticide
          ? `<b>Peringatan Biomagnifikasi (DDT):</b> Polutan persisten yang larut dalam lemak tidak dapat diuraikan oleh tubuh sehingga konsentrasinya meningkat berlipat ganda pada setiap kenaikan tingkat trofik dan mencapai titik paling mematikan pada <b>Konsumen Puncak (Elang)</b>.`
          : `<b>Aliran Energi Ekosistem:</b> Sesuai Hukum II Termodinamika, hanya ~10% energi kimia yang disimpan menjadi biomassa pada tingkat trofik berikutnya, sementara ~90% sisanya digunakan untuk aktivitas respirasi seluler dan dilepaskan sebagai energi panas ke lingkungan.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.44;
      const levels = [
        { name: 'Trofik IV: Elang (Konsumen III)', e: s.producerEnergy * 0.001, w: 120, col: s.pesticide ? '#f43f5e' : '#fbbf24' },
        { name: 'Trofik III: Ular (Konsumen II)', e: s.producerEnergy * 0.01, w: 200, col: '#fb923c' },
        { name: 'Trofik II: Belalang (Konsumen I)', e: s.producerEnergy * 0.1, w: 280, col: '#38bdf8' },
        { name: 'Trofik I: Tumbuhan (Produsen)', e: s.producerEnergy, w: 360, col: '#34d399' }
      ];

      ctx.textAlign = 'center';
      levels.forEach((lv, i) => {
        const y = cy - 92 + i * 48;
        ctx.fillStyle = lv.col;
        ctx.globalAlpha = 0.28;
        ctx.beginPath(); ctx.roundRect(cx - lv.w / 2, y, lv.w, 40, 8); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = lv.col;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11.5px Segoe UI';
        ctx.fillText(`${lv.name} — ${lv.e} kkal`, cx, y + 24);
      });
    }
  }
};
