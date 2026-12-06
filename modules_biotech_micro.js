window.MODULES_BIOTECH_MICRO = {
  // ==========================================================================
  // 1. BIOTEKNOLOGI PANGAN KONVENSIONAL: PENCAMPURAN SUBSTRAT & MIKROBA + MIKROSKOP
  // ==========================================================================
  fermentation: {
    category: 'biotech',
    title: '🧫 Lab Fermentasi Pangan (Substrat + Mikroba + Inkubator)',
    state: {
      substrate: 'kedelai',        // 'kedelai' | 'singkong' | 'susu' | 'air_kelapa'
      microbe: 'rhizopus',         // 'rhizopus' | 'saccharomyces' | 'lactobacillus' | 'acetobacter'
      mixed: false,
      temp: 32,
      aerobic: true,
      progress: 0,
      bubbles: [],
      cells: []
    },
    init(s) {
      s.mixed = false;
      s.progress = 0;
      s.bubbles = [];
      s.cells = Array.from({ length: 22 }, (_, i) => ({
        x: (Math.random() - 0.5) * 140,
        y: (Math.random() - 0.5) * 140,
        vx: (Math.random() - 0.5) * 24,
        vy: (Math.random() - 0.5) * 24,
        rot: Math.random() * Math.PI * 2,
        alive: true
      }));
    },
    renderControls(s) {
      const guides = {
        kedelai: '📌 <b>Panduan Tempe:</b> Rebus & kupas kulit ari kacang kedelai, tiriskan hingga dingin (30°C), lalu campurkan inokulum jamur <i>Rhizopus oryzae</i> & bungkus berlubang (aerob).',
        singkong: '📌 <b>Panduan Tapai:</b> Kukus singkong hingga matang, dinginkan suhu ruang agar ragi tidak mati, taburi ragi <i>Saccharomyces cerevisiae</i> & tutup rapat (anaerob).',
        susu: '📌 <b>Panduan Yoghurt:</b> Pasteurisasi susu sapi (80°C lalu dinginkan ke 40°C), masukkan starter <i>Lactobacillus bulgaricus</i> & inkubasi tertutup.',
        air_kelapa: '📌 <b>Panduan Nata de Coco:</b> Rebus air kelapa + gula + ZA, dinginkan, tuang bibit bakteri <i>Acetobacter xylinum</i> & tutup kain kasa bersih (butuh O₂).'
      };

      return `
        <div class="section-title">3. Pilih Bahan Pangan (Substrat)</div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.substrate === 'kedelai' ? 'active' : ''}" onclick="setModProp('substrate','kedelai'); setModProp('mixed',false); setModProp('progress',0)">🫘 Kedelai</button>
          <button class="ui-btn ${s.substrate === 'singkong' ? 'active' : ''}" onclick="setModProp('substrate','singkong'); setModProp('mixed',false); setModProp('progress',0)">🍠 Singkong</button>
          <button class="ui-btn ${s.substrate === 'susu' ? 'active' : ''}" onclick="setModProp('substrate','susu'); setModProp('mixed',false); setModProp('progress',0)">🥛 Susu</button>
          <button class="ui-btn ${s.substrate === 'air_kelapa' ? 'active' : ''}" onclick="setModProp('substrate','air_kelapa'); setModProp('mixed',false); setModProp('progress',0)">🥥 Air Kelapa</button>
        </div>

        <div class="section-title">Pilih Starter Mikroorganisme</div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.microbe === 'rhizopus' ? 'green-active' : ''}" onclick="setModProp('microbe','rhizopus'); setModProp('progress',0)">🍄 Rhizopus</button>
          <button class="ui-btn ${s.microbe === 'saccharomyces' ? 'green-active' : ''}" onclick="setModProp('microbe','saccharomyces'); setModProp('progress',0)">🍞 Ragi</button>
          <button class="ui-btn ${s.microbe === 'lactobacillus' ? 'green-active' : ''}" onclick="setModProp('microbe','lactobacillus'); setModProp('progress',0)">🦠 Lactobac.</button>
          <button class="ui-btn ${s.microbe === 'acetobacter' ? 'green-active' : ''}" onclick="setModProp('microbe','acetobacter'); setModProp('progress',0)">🧫 Acetobac.</button>
        </div>

        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.mixed ? 'amber-active' : 'active'}" onclick="setModProp('mixed', !${s.mixed})">🥄 ${s.mixed ? 'Sudah Dicampur & Diaduk' : 'Campurkan Mikroba ke Bahan!'}</button>
          <button class="ui-btn ${s.aerobic ? 'active' : 'green-active'}" onclick="setModProp('aerobic', !${s.aerobic})">${s.aerobic ? '💨 Terbuka (Aerob)' : '🔒 Tertutup (Anaerob)'}</button>
        </div>

        <div class="control-label"><span>Suhu Inkubator (Cek Viabilitas Sel)</span><span class="val-tag">${s.temp}°C</span></div>
        <input type="range" min="5" max="80" value="${s.temp}" oninput="setModProp('temp', +this.value)">

        <div class="guide-card">${guides[s.substrate]}</div>
      `;
    },
    update(s, dt, simTime, helpers) {
      // Cek kecocokan pasangan bahan + mikroba
      const recipeMap = {
        'kedelai_rhizopus': { product: 'Tempe Kedelai (Miselium Putih)', optTemp: 30, needO2: true },
        'singkong_saccharomyces': { product: 'Tapai Singkong (Manis-Alkohol)', optTemp: 30, needO2: false },
        'susu_lactobacillus': { product: 'Yoghurt (Asam Laktat Kental)', optTemp: 40, needO2: false },
        'air_kelapa_acetobacter': { product: 'Nata de Coco (Selulosa Bakteri)', optTemp: 28, needO2: true }
      };
      const comboKey = `${s.substrate}_${s.microbe}`;
      const match = recipeMap[comboKey];

      // Status kehidupan mikroba di lensa mikroskop berdasarkan suhu inkubator!
      const isDeadHeat = s.temp > 58;
      const isDormantCold = s.temp < 15;
      const cellState = isDeadHeat
        ? 'MATI (Denaturasi >58°C)'
        : isDormantCold
        ? 'DORMAN / INAKTIF (<15°C)'
        : 'HIDUP & MEMBELAH AKTIF';

      let rate = 0;
      if (s.mixed && !isDeadHeat && !isDormantCold) {
        const tempScore = Math.exp(-Math.pow(s.temp - (match ? match.optTemp : 32), 2) / 240);
        const o2Score = match ? (s.aerobic === match.needO2 ? 1.0 : 0.25) : 0.3;
        rate = tempScore * o2Score * (match ? 14 : 3);
        s.progress = Math.min(100, s.progress + rate * dt);
      }

      // Gerak sel mikroba di lensa mikroskop (berhenti total jika mati!)
      s.cells.forEach(c => {
        c.alive = !isDeadHeat;
        if (!isDeadHeat) {
          const speed = isDormantCold ? 0.08 : Math.max(0.3, (s.temp / 35));
          c.x += c.vx * dt * speed;
          c.y += c.vy * dt * speed;
          c.rot += dt * speed * 1.4;
          if (Math.abs(c.x) > 66) c.vx *= -1;
          if (Math.abs(c.y) > 66) c.vy *= -1;
        }
      });

      if (s.mixed && rate > 2 && Math.random() < 0.6) {
        s.bubbles.push({ x: (Math.random() - 0.5) * 140, y: 75, r: 2 + Math.random() * 2.5, vy: 30 + Math.random() * 25 });
      }
      for (let i = s.bubbles.length - 1; i >= 0; i--) {
        s.bubbles[i].y -= s.bubbles[i].vy * dt;
        if (s.bubbles[i].y < -75) s.bubbles.splice(i, 1);
      }

      helpers.setMeters(
        'Viabilitas Mikroba', cellState,
        'Kecocokan Resep', match ? '✅ Sesuai Standar' : '⚠️ Substrat Kurang Cocok',
        'Kematangan Produk', `${s.progress.toFixed(0)}%`,
        !s.mixed ? 'Belum Dicampur' : (match && s.progress > 70 ? match.product : cellState)
      );
      helpers.pushChart(s.progress, isDeadHeat ? 0 : isDormantCold ? 15 : 85);

      helpers.setFeedback(
        match ? `Bioteknologi Pangan: Pembuatan ${match.product}` : 'Eksplorasi Pencampuran Substrat & Mikroorganisme',
        isDeadHeat
          ? `<b>Peringatan Inkubator (${s.temp}°C — Mikroba Mati):</b> Suhu di atas 58°C menyebabkan denaturasi protein struktural & enzim sel mikroba (perhatikan sel di lensa mikroskop berwarna merah pucat dan berhenti bergerak). Turunkan suhu inkubator ke 28–40°C!`
          : isDormantCold
          ? `<b>Suhu Dingin (${s.temp}°C — Fase Dorman):</b> Energi kinetik molekul rendah sehingga aktivitas enzim metabolisme melambat drastis dan mikroba tidak berkembang biak.`
          : !s.mixed
          ? `<b>Langkah 1:</b> Klik tombol <b>"Campurkan Mikroba ke Bahan!"</b> di sidebar kiri untuk menginokulasi starter mikroorganisme ke dalam wadah substrat pangan.`
          : match
          ? `<b>Proses Biokimia Aktif:</b> ${s.microbe === 'rhizopus' ? 'Hifa <i>Rhizopus oryzae</i> menyekresikan enzim <b>protease & amilase</b> yang mengikat biji kedelai menjadi miselium putih padat dan meningkatkan nilai cerna protein.' : s.microbe === 'saccharomyces' ? 'Ragi memecah pati singkong menjadi glukosa lalu memfermentasinya secara anaerob menjadi <b>etanol + gas CO₂</b> yang membuat tapai lunak dan harum.' : s.microbe === 'lactobacillus' ? 'Bakteri mengubah laktosa susu menjadi <b>asam laktat</b> sehingga pH turun (~4,5) dan protein kasein menggumpal.' : 'Bakteri <i>Acetobacter xylinum</i> menyintesis glukosa air kelapa menjadi lembaran <b>selulosa ekstraseluler</b> kenyal (Nata de Coco).'}`
          : `<b>Catatan Praktikum:</b> Kombinasi <b>${s.substrate}</b> dengan <b>${s.microbe}</b> bukan pasangan fermentasi pangan standar. Coba pasangkan: <b>Kedelai + Rhizopus</b>, <b>Singkong + Ragi</b>, <b>Susu + Lactobacillus</b>, atau <b>Air Kelapa + Acetobacter</b>.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      // KIRI: Wadah Fermentasi Bahan Pangan
      const bx = w * 0.35, by = h * 0.42;
      const subColors = {
        kedelai: 'rgba(253, 224, 71, 0.32)',
        singkong: 'rgba(254, 240, 138, 0.35)',
        susu: 'rgba(248, 250, 252, 0.42)',
        air_kelapa: 'rgba(186, 230, 253, 0.28)'
      };
      helpers.drawGlassVessel(ctx, bx, by, 180, 200, 0.72, subColors[s.substrate]);

      // Visual butiran bahan pangan di dalam wadah
      ctx.fillStyle = s.substrate === 'kedelai' ? '#facc15' : s.substrate === 'singkong' ? '#fef08a' : 'rgba(255,255,255,0.25)';
      if (s.substrate === 'kedelai' || s.substrate === 'singkong') {
        for (let i = 0; i < 18; i++) {
          const gx = bx - 60 + (i % 6) * 24;
          const gy = by + 48 - Math.floor(i / 6) * 22;
          ctx.beginPath();
          ctx.ellipse(gx, gy, 8, 5, (i % 3) * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Lapisan miselium / nata / buih produk jadi di permukaan
      if (s.mixed && s.progress > 15) {
        ctx.fillStyle = s.microbe === 'rhizopus' ? `rgba(255,255,255,${s.progress / 120})` : 'rgba(52, 211, 153, 0.32)';
        ctx.fillRect(bx - 84, by - 44, 168, 16);
      }

      s.bubbles.forEach(b => {
        ctx.beginPath();
        ctx.arc(bx + b.x, by + b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.stroke();
      });

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 11px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText(`Wadah Fermentasi (${s.temp}°C)`, bx, by + 118);

      // KANAN: Lensa Mikroskop Viabilitas Mikroba (Hidup vs Mati)
      const mx = w * 0.72, my = h * 0.42;
      helpers.drawMicroscopeLens(ctx, mx, my, 92, `Lensa Mikroskop 1000x (${s.microbe})`, () => {
        s.cells.forEach(c => {
          ctx.save();
          ctx.translate(mx + c.x, my + c.y);
          ctx.rotate(c.rot);
          const col = !c.alive ? '#f43f5e' : (s.temp < 15 ? '#94a3b8' : '#34d399');

          if (s.microbe === 'saccharomyces') {
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
            if (c.alive && s.temp >= 15) {
              ctx.beginPath(); ctx.arc(8, -3, 4, 0, Math.PI * 2); ctx.fill();
            }
          } else if (s.microbe === 'rhizopus') {
            ctx.strokeStyle = col;
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(15, 0); ctx.moveTo(0, 0); ctx.lineTo(9, -11); ctx.stroke();
          } else {
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.roundRect(-11, -3.5, 22, 7, 3.5); ctx.fill();
          }
          ctx.restore();
        });
      });
    }
  },

  // ==========================================================================
  // 2. BIOTEKNOLOGI MODERN: REKAYASA GENETIKA (DNA REKOMBINAN REALISTIS)
  // ==========================================================================
  genetic_eng: {
    category: 'biotech',
    title: '🧬 Rekayasa Genetika (Teknologi Plasmid & Kloning)',
    state: {
      topic: 'plasmid',
      step: 0
    },
    init(s) { s.step = 0; },
    renderControls(s) {
      return `
        <div class="section-title">3. Pilih Teknik Bioteknologi Modern</div>
        <div class="btn-row" style="margin-bottom:6px;">
          <button class="ui-btn ${s.topic === 'plasmid' ? 'active' : ''}" onclick="setModProp('topic','plasmid'); setModProp('step',0)">💉 DNA Rekombinan (Insulin)</button>
          <button class="ui-btn ${s.topic === 'tissue' ? 'active' : ''}" onclick="setModProp('topic','tissue'); setModProp('step',0)">🌱 Kultur Jaringan</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn green-active" onclick="setModProp('step', Math.min(3, ${s.step} + 1))">⏭️ Tahap Berikutnya (${s.step + 1}/4)</button>
          <button class="ui-btn" onclick="setModProp('step', 0)">🔄 Reset Tahap</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const stagesPlasmid = [
        '1. Isolasi Gen Insulin Manusia & Plasmid E. coli',
        '2. Pemotongan dengan Enzim Endonuklease Restriksi',
        '3. Penyambungan (Ligasi) oleh Enzim DNA Ligase',
        '4. Transformasi ke Sel Bakteri & Produksi Insulin'
      ];
      const stagesTissue = [
        '1. Pengambilan & Sterilisasi Eksplan Meristem',
        '2. Pembentukan Kalus (Induksi Hormon Auksin-Sitokinin)',
        '3. Diferensiasi Organ Tunas & Akar (Planlet)',
        '4. Aklimatisasi Bibit Unggul ke Media Tanah'
      ];
      const label = s.topic === 'plasmid' ? stagesPlasmid[s.step] : stagesTissue[s.step];

      helpers.setMeters(
        'Teknik Modern', s.topic === 'plasmid' ? 'Teknologi Plasmid' : 'Totipotensi Sel',
        'Enzim / Hormon', s.topic === 'plasmid' ? 'Restriksi & Ligase' : 'Auksin & Sitokinin',
        'Tahap Proses', `Langkah ${s.step + 1} dari 4`,
        label
      );
      helpers.pushChart((s.step + 1) * 25, s.step * 33);
      helpers.setFeedback(
        `Bioteknologi Modern — ${label}`,
        s.topic === 'plasmid'
          ? [
              '<b>Tahap 1 (Isolasi DNA):</b> Kromosom sel beta pulau Langerhans pankreas manusia (yang mengandung gen pengkode hormon insulin) dan <b>DNA plasmid sirkuler</b> dari bakteri <i>Escherichia coli</i> diekstraksi dan dimurnikan.',
              '<b>Tahap 2 (Pemotongan Enzim Restriksi):</b> Kedua DNA dipotong menggunakan <b>enzim endonuklease restriksi (EcoRI)</b> yang sama pada urutan basa spesifik (G|AATTC) sehingga menghasilkan ujung lengket (<i>sticky ends</i>) beruntai tunggal yang saling komplementer.',
              '<b>Tahap 3 (Penyambungan DNA Ligase):</b> Ujung lengket gen insulin dipasangkan dengan plasmid terbuka (ikatan hidrogen A-T & G-C), lalu <b>enzim DNA ligase</b> menyambung tulang punggung fosfodiester secara permanen membentuk <b>Plasmid Rekombinan (Kimera)</b>.',
              '<b>Tahap 4 (Transformasi & Fermentasi):</b> Plasmid rekombinan dimasukkan kembali ke sel inang <i>E. coli</i> (transformasi). Saat bakteri membelah diri di tangki bioreaktor, gen insulin diekspresikan menjadi <b>hormon insulin manusia murni (Humulin)</b> untuk penderita diabetes melitus.'
            ][s.step]
          : `<b>Prinsip Totipotensi Sel:</b> Potongan jaringan meristem muda (<b>eksplan</b>) ditanam pada medium agar steril kaya nutrisi dan ZPT (Auksin & Sitokinin) sehingga membentuk massa sel belum terdiferensiasi (<b>kalus</b>), lalu tumbuh menjadi tanaman kecil lengkap (<b>planlet</b>) yang seragam dan bebas penyakit.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const cx = w * 0.5, cy = h * 0.42;
      ctx.textAlign = 'center';

      if (s.topic === 'plasmid') {
        // KIRI: Sel Pankreas Manusia & Untai Ganda DNA (Double Helix) Gen Insulin
        if (s.step <= 2) {
          // Visual Untai Ganda DNA Manusia dengan Pasangan Basa
          const dnaX = cx - 155;
          ctx.fillStyle = '#f43f5e';
          ctx.font = 'bold 11px Segoe UI';
          ctx.fillText(s.step === 0 ? 'Kromosom Sel Pankreas Manusia' : 'Gen Insulin (Sticky Ends)', dnaX, cy - 82);

          for (let i = -3; i <= 3; i++) {
            const yy = cy + i * 16;
            const wave = Math.sin(i * 0.7) * 18;
            ctx.strokeStyle = '#fb7185';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(dnaX - 18 + wave, yy); ctx.lineTo(dnaX + 18 - wave, yy); ctx.stroke();

            ctx.fillStyle = i >= -1 && i <= 1 ? '#fbbf24' : '#94a3b8';
            ctx.beginPath(); ctx.arc(dnaX - 18 + wave, yy, 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(dnaX + 18 - wave, yy, 4.5, 0, Math.PI * 2); ctx.fill();
          }

          if (s.step === 1) {
            // Simbol Gunting Molekuler Enzim Restriksi EcoRI
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 11px Segoe UI';
            ctx.fillText('✂️ Enzim Restriksi (EcoRI)', dnaX, cy + 78);
          }
        }

        // TENGAH: Plasmid Sirkuler Ganda (Double-Stranded Circular Plasmid)
        const px = s.step === 3 ? cx - 95 : cx + 35;
        const radOuter = 64, radInner = 54;
        const gap = s.step === 1 ? 0.52 : 0;

        ctx.lineWidth = 4;
        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(px, cy, radOuter, gap, Math.PI * 2 - gap); ctx.stroke();
        ctx.strokeStyle = '#0284c7';
        ctx.beginPath(); ctx.arc(px, cy, radInner, gap, Math.PI * 2 - gap); ctx.stroke();

        // Anak tangga pasangan basa plasmid
        for (let a = gap + 0.15; a < Math.PI * 2 - gap - 0.1; a += 0.28) {
          ctx.strokeStyle = 'rgba(148,163,184,0.5)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(px + Math.cos(a) * radInner, cy + Math.sin(a) * radInner);
          ctx.lineTo(px + Math.cos(a) * radOuter, cy + Math.sin(a) * radOuter);
          ctx.stroke();
        }

        if (s.step >= 2) {
          // Sisipan Gen Insulin (Merah-Emas) menyatu sempurna pada plasmid!
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(px, cy, radOuter, -0.52, 0.52); ctx.stroke();
          ctx.strokeStyle = '#fbbf24';
          ctx.beginPath(); ctx.arc(px, cy, radInner, -0.52, 0.52); ctx.stroke();

          ctx.fillStyle = '#34d399';
          ctx.font = 'bold 11px Segoe UI';
          ctx.fillText(s.step === 2 ? '🔗 Disambung Enzim DNA Ligase' : 'Plasmid Rekombinan', px, cy - 82);
        } else {
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 11px Segoe UI';
          ctx.fillText(s.step === 1 ? 'Plasmid Terpotong (Sticky Ends)' : 'DNA Plasmid Bakteri E. coli', px, cy - 82);
        }

        // KANAN (Tahap 4): Sel Bakteri E. coli Transgenik memproduksi Insulin!
        if (s.step === 3) {
          const bx = cx + 115;
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.roundRect(bx - 88, cy - 54, 176, 108, 54); ctx.stroke();
          ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
          ctx.fill();

          // Plasmid rekombinan di dalam sel bakteri
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(bx - 35, cy, 24, 0.5, Math.PI * 2 - 0.5); ctx.stroke();
          ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(bx - 35, cy, 24, -0.5, 0.5); ctx.stroke();

          // Molekul hormon insulin yang disintesis
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 11px Segoe UI';
          ctx.fillText('E. coli Transgenik', bx, cy - 68);
          ctx.fillText('💊 Insulin', bx + 32, cy - 8);
          ctx.fillText('💊 Insulin', bx + 32, cy + 16);
        }
      } else {
        helpers.drawGlassVessel(ctx, cx, cy, 130, 180, 0.3, 'rgba(56, 189, 248, 0.25)');
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 12.5px Segoe UI';
        if (s.step === 0) {
          ctx.beginPath(); ctx.arc(cx, cy + 28, 8, 0, Math.PI * 2); ctx.fill();
          ctx.fillText('Eksplan Meristem Steril', cx, cy + 112);
        } else if (s.step === 1) {
          ctx.beginPath(); ctx.arc(cx, cy + 24, 21, 0, Math.PI * 2); ctx.fill();
          ctx.fillText('Kalus (Massa Sel Belum Terdiferensiasi)', cx, cy + 112);
        } else {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(cx, cy + 30); ctx.lineTo(cx, cy - 24); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(cx - 16, cy - 14, 15, 7, -0.4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(cx + 16, cy - 19, 15, 7, 0.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillText(s.step === 2 ? 'Planlet (Tunas & Akar Tumbuh)' : 'Bibit Siap Aklimatisasi ke Tanah', cx, cy + 112);
        }
      }
    }
  },

  // ==========================================================================
  // 3. FOTOSINTESIS INGENHOUSZ (HYDRILLA VERTICILLATA)
  // ==========================================================================
  photosynthesis: {
    category: 'biotech',
    title: '🌿 Percobaan Ingenhousz (Fotosintesis Hydrilla)',
    state: {
      lampDist: 20,
      nahco3: 2.0,
      spectrum: 'white',
      o2Volume: 0,
      bubbles: []
    },
    init(s) {
      s.o2Volume = 0;
      s.bubbles = [];
    },
    onPointer(s, x, y, w, h) {
      const beakerX = w * 0.58;
      if (x < beakerX - 60 && y > 80 && y < h - 160) {
        const distPx = Math.max(80, Math.min(340, beakerX - x));
        s.lampDist = Math.round(10 + ((distPx - 80) / 260) * 50);
      }
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Variabel Fotosintesis</div>
        <div class="control-label"><span>Jarak Lampu (Geser Lampu / Slider)</span><span class="val-tag">${s.lampDist} cm</span></div>
        <input type="range" min="10" max="60" value="${s.lampDist}" oninput="setModProp('lampDist', +this.value)">
        <div class="control-label"><span>Kadar NaHCO₃ (Sumber CO₂)</span><span class="val-tag">${s.nahco3.toFixed(1)} g</span></div>
        <input type="range" min="0" max="5" step="0.5" value="${s.nahco3}" oninput="setModProp('nahco3', +this.value)">
        <div class="section-title" style="margin-top:4px;">Filter Spektrum Cahaya</div>
        <div class="btn-row">
          <button class="ui-btn ${s.spectrum === 'white' ? 'active' : ''}" onclick="setModProp('spectrum','white')">⚪ Putih</button>
          <button class="ui-btn ${s.spectrum === 'red' ? 'danger-active' : ''}" onclick="setModProp('spectrum','red')">🔴 Merah</button>
          <button class="ui-btn ${s.spectrum === 'blue' ? 'active' : ''}" onclick="setModProp('spectrum','blue')">🔵 Biru</button>
          <button class="ui-btn ${s.spectrum === 'green' ? 'green-active' : ''}" onclick="setModProp('spectrum','green')">🟢 Hijau</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const lightIntensity = Math.pow(25 / s.lampDist, 1.5);
      const co2Factor = 0.35 + (s.nahco3 / 5) * 0.9;
      const specMap = { white: 1.0, red: 0.92, blue: 0.96, green: 0.14 };
      const rate = Math.min(120, lightIntensity * co2Factor * specMap[s.spectrum] * 38);

      s.o2Volume = Math.min(10, s.o2Volume + (rate / 60) * dt * 0.15);

      if (Math.random() < (rate / 60) * dt * 12) {
        s.bubbles.push({ y: 42, vy: 55 + Math.random() * 25, xOff: (Math.random() - 0.5) * 10 });
      }
      for (let i = s.bubbles.length - 1; i >= 0; i--) {
        const b = s.bubbles[i];
        b.y -= b.vy * dt;
        if (b.y < -118 + s.o2Volume * 6) s.bubbles.splice(i, 1);
      }

      helpers.setMeters(
        'Intensitas & CO₂', `${(lightIntensity * 100).toFixed(0)}% | ${s.nahco3.toFixed(1)}g`,
        'Laju Gelembung O₂', `${rate.toFixed(0)} gelembung/mnt`,
        'Gas O₂ Terkumpul', `${s.o2Volume.toFixed(2)} mL`,
        s.spectrum === 'green' ? 'Klorofil Memantulkan Hijau' : 'Fotosintesis Aktif'
      );
      helpers.pushChart(rate, s.o2Volume * 10);
      helpers.setFeedback(
        'Percobaan Ingenhousz: 6CO₂ + 6H₂O + Cahaya → C₆H₁₂O₆ + 6O₂↑',
        s.spectrum === 'green'
          ? `<b>Spektrum Hijau (500–570 nm):</b> Pigmen <b>klorofil a</b> dan <b>klorofil b</b> di membran tilakoid memantulkan cahaya hijau sehingga fotolisis air (reaksi terang) berlangsung sangat lambat.`
          : `<b>Asal Gas Oksigen (O₂):</b> Gas oksigen yang naik ke puncak tabung reaksi berasal dari <b>fotolisis air (2H₂O → 4H⁺ + 4e⁻ + O₂↑)</b> pada reaksi terang di grana kloroplas. Penambahan <b>NaHCO₃</b> terurai dalam air menyuplai CO₂ untuk siklus Calvin (reaksi gelap) di stroma.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const bx = w * 0.58, by = h * 0.44;
      const distPx = 80 + ((s.lampDist - 10) / 50) * 260;
      const lampX = bx - distPx;
      const lampY = by - 20;

      const beamColors = {
        white: 'rgba(254, 249, 195, 0.18)',
        red: 'rgba(244, 63, 94, 0.22)',
        blue: 'rgba(56, 189, 248, 0.22)',
        green: 'rgba(52, 211, 153, 0.18)'
      };
      ctx.fillStyle = beamColors[s.spectrum];
      ctx.beginPath();
      ctx.moveTo(lampX + 25, lampY - 18);
      ctx.lineTo(bx + 85, by - 90);
      ctx.lineTo(bx + 85, by + 90);
      ctx.lineTo(lampX + 25, lampY + 18);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(lampX - 25, lampY - 24, 52, 48, 8);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 10px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText(`💡 ${s.lampDist}cm`, lampX, lampY + 38);

      helpers.drawGlassVessel(ctx, bx, by, 175, 190, 0.85, 'rgba(56, 189, 248, 0.18)');

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(bx + k * 11, by + 80);
        ctx.quadraticCurveTo(bx + k * 14, by + 48, bx + k * 6, by + 26);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 50, by + 78);
      ctx.lineTo(bx - 12, by + 8);
      ctx.lineTo(bx - 12, by - 120);
      ctx.arc(bx, by - 120, 12, Math.PI, 0);
      ctx.lineTo(bx + 12, by + 8);
      ctx.lineTo(bx + 50, by + 78);
      ctx.stroke();

      const gasH = s.o2Volume * 6;
      if (gasH > 1) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.fillRect(bx - 11, by - 120, 22, gasH);
      }

      s.bubbles.forEach(b => {
        ctx.beginPath();
        ctx.arc(bx + b.xOff, by + b.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#fde047';
        ctx.fill();
      });
    }
  },

  // ==========================================================================
  // 4. UJI AKTIVITAS ENZIM KATALASE (EKSTRAK HATI + H2O2 + UJI BARA API DETAIL)
  // ==========================================================================
  enzyme: {
    category: 'biotech',
    title: '🧪 Uji Aktivitas Enzim Katalase (Hati + H₂O₂ + Bara Api)',
    state: {
      temp: 37,
      reagent: 'neutral',
      emberTest: false,
      foamHeight: 0,
      bubbles: []
    },
    init(s) {
      s.foamHeight = 0;
      s.bubbles = [];
      s.emberTest = false;
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Kondisi Uji Enzim Katalase</div>
        <div class="control-label"><span>Suhu Perlakuan Ekstrak Hati</span><span class="val-tag">${s.temp}°C</span></div>
        <input type="range" min="5" max="85" value="${s.temp}" oninput="setModProp('temp', +this.value)">
        <div class="section-title" style="margin-top:4px;">Variasi pH Larutan</div>
        <div class="btn-row" style="margin-bottom:6px;">
          <button class="ui-btn ${s.reagent === 'acid' ? 'danger-active' : ''}" onclick="setModProp('reagent','acid')">🍋 + HCl (Asam)</button>
          <button class="ui-btn ${s.reagent === 'neutral' ? 'green-active' : ''}" onclick="setModProp('reagent','neutral')">💧 Netral (pH 7)</button>
          <button class="ui-btn ${s.reagent === 'base' ? 'active' : ''}" onclick="setModProp('reagent','base')">🧼 + NaOH (Basa)</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn ${s.emberTest ? 'danger-active' : 'amber-active'}" onclick="setModProp('emberTest', !${s.emberTest})">🔥 ${s.emberTest ? 'Angkat Lidi Bara Api' : 'Masukkan Bara Api ke Mulut Tabung!'}</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const tempEff = s.temp > 60 ? 0 : Math.exp(-Math.pow(s.temp - 37, 2) / 260);
      const phEff = s.reagent === 'neutral' ? 1.0 : 0.18;
      const activity = tempEff * phEff;

      const targetFoam = activity * 85;
      s.foamHeight += (targetFoam - s.foamHeight) * dt * 2.2;

      if (activity > 0.08 && Math.random() < activity * 0.9) {
        s.bubbles.push({
          x: (Math.random() - 0.5) * 44,
          y: 72,
          r: Math.random() * 4 + 2,
          vy: 45 + Math.random() * 40
        });
      }
      for (let i = s.bubbles.length - 1; i >= 0; i--) {
        s.bubbles[i].y -= s.bubbles[i].vy * dt;
        if (s.bubbles[i].y < 52 - s.foamHeight) s.bubbles.splice(i, 1);
      }

      const emberStatus = !s.emberTest
        ? 'Belum Diuji'
        : activity > 0.6
        ? '🔥 MENYALA TERANG (Banyak Gas O₂!)'
        : activity > 0.1
        ? '✨ Redup / Nyala Kecil (O₂ Sedikit)'
        : '💨 PADAM / TIDAK MENYALA (Tidak Ada O₂)';

      helpers.setMeters(
        'Suhu & pH', `${s.temp}°C | ${s.reagent === 'acid' ? 'Asam (HCl)' : s.reagent === 'base' ? 'Basa (NaOH)' : 'Netral'}`,
        'Tinggi Buih O₂', `${(s.foamHeight / 10).toFixed(1)} cm`,
        'Reaksi Bara Api', emberStatus,
        s.temp > 60 ? 'Enzim Denaturasi' : (activity > 0.6 ? 'Katalisis Optimal' : 'Enzim Terhambat')
      );
      helpers.pushChart(activity * 100, s.foamHeight);

      // Penjelasan komprehensif baik saat uji bara api maupun perubahan suhu/pH
      let titleTxt = 'Mekanisme Enzim Katalase: 2H₂O₂ → 2H₂O + O₂↑';
      let descTxt = '';

      if (s.emberTest) {
        titleTxt = `Hasil Uji Nyala Bara Api: ${emberStatus}`;
        if (activity > 0.6) {
          descTxt = `<b>Mengapa Bara Api Menyala Terang?</b> Pada suhu optimal (<b>${s.temp}°C</b>) dan pH netral, enzim katalase bekerja sangat cepat menguraikan hidrogen peroksida (<b>H₂O₂</b>) menjadi air dan <b>gas oksigen (O₂) murni dalam jumlah melimpah</b>. Karena oksigen bersifat oksidator pembakar utama, bara api pada lidi langsung menyala terang membara ketika dimasukkan ke mulut tabung!`;
        } else if (s.temp > 60) {
          descTxt = `<b>Mengapa Bara Api Padam / Tidak Menyala (${s.temp}°C)?</b> Pemanasan di atas 60°C menyebabkan <b>denaturasi protein</b>—ikatan hidrogen penyusun struktur tersier enzim katalase putus sehingga bentuk sisi aktifnya rusak permanen. Akibatnya H₂O₂ tidak terurai, tidak ada gelembung gas O₂ yang terbentuk, dan bara api tidak mendapat suplai oksigen untuk menyala.`;
        } else {
          descTxt = `<b>Mengapa Bara Api Redup (${s.reagent !== 'neutral' ? 'pH Ekstrem' : 'Suhu Dingin ' + s.temp + '°C'})?</b> ${s.reagent !== 'neutral' ? 'Penambahan HCl (asam) atau NaOH (basa) mengubah muatan ionik asam amino di sisi aktif katalase' : 'Suhu rendah menurunkan energi kinetik tumbukan enzim-substrat'}. Laju penguraian H₂O₂ sangat lambat sehingga gas O₂ yang dihasilkan hanya sedikit dan nyala bara api tampak redup.`;
        }
      } else {
        descTxt = s.temp > 60
          ? `<b>Pengaruh Suhu Tinggi (${s.temp}°C — Denaturasi):</b> Enzim katalase adalah protein. Panas tinggi merusak struktur tiga dimensi sisi aktif sehingga enzim kehilangan kemampuan mengikat substrat H₂O₂ dan gelembung gas O₂ berhenti terbentuk.`
          : s.reagent !== 'neutral'
          ? `<b>Pengaruh Perubahan pH (${s.reagent === 'acid' ? '+ HCl Asam' : '+ NaOH Basa'}):</b> Enzim katalase bekerja optimal pada pH netral (~7). Perubahan konsentrasi ion H⁺ atau OH⁻ mengganggu ikatan ionik pada sisi aktif enzim sehingga pembentukan gelembung O₂ menurun drastis.`
          : `<b>Katalisis Optimal (${s.temp}°C, pH Netral):</b> Enzim katalase di organel <b>peroksisom</b> sel hati mempercepat penguraian racun metabolik H₂O₂ menjadi H₂O dan gelembung gas O₂. Klik tombol <b>"Masukkan Bara Api ke Mulut Tabung!"</b> untuk membuktikan bahwa gelembung tersebut adalah gas oksigen (O₂).`;
      }

      helpers.setFeedback(titleTxt, descTxt);
    },
    draw(ctx, w, h, s, helpers) {
      const tx = w * 0.5, ty = h * 0.43;
      helpers.drawGlassVessel(ctx, tx, ty, 64, 215, 0.25, 'rgba(185, 28, 28, 0.55)');

      if (s.foamHeight > 1) {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.82)';
        ctx.beginPath();
        ctx.roundRect(tx - 29, ty + 52 - s.foamHeight, 58, s.foamHeight, 6);
        ctx.fill();
      }

      s.bubbles.forEach(b => {
        ctx.beginPath();
        ctx.arc(tx + b.x, ty + b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      });

      if (s.emberTest) {
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(tx + 38, ty - 140);
        ctx.lineTo(tx, ty - 34);
        ctx.stroke();

        const glow = s.foamHeight > 45 ? 24 : (s.foamHeight > 10 ? 10 : 4);
        const grad = ctx.createRadialGradient(tx, ty - 34, 1, tx, ty - 34, glow);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, s.foamHeight > 45 ? '#fbbf24' : '#94a3b8');
        grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(tx, ty - 34, glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = s.foamHeight > 45 ? '#fbbf24' : '#94a3b8';
        ctx.font = 'bold 11px Segoe UI';
        ctx.textAlign = 'left';
        ctx.fillText(s.foamHeight > 45 ? '🔥 Menyala Terang (O₂ Tinggi)' : '💨 Bara Redup / Padam', tx + 22, ty - 42);
      }
    }
  },

  // ==========================================================================
  // 4B. EKSPLORASI ANATOMI REALISTIS VIRUS, BAKTERI & JAMUR (KONTROL GESTUR TANGAN)
  // ==========================================================================
  micro_anatomy: {
    category: 'micro',
    title: '🖐️ Anatomi 3D Virus, Bakteri & Jamur (Gestur Tangan)',
    state: {
      specimen: 'virus_t4', // 'virus_t4' | 'virus_covid' | 'bacteria_ecoli' | 'fungi_rhizopus'
      rotX: 0.15,
      rotY: 0.25,
      zoom: 1.0,
      explode: 0.0,
      selectedPart: 0,
      handModeInfo: 'Gerakkan tangan/mouse untuk memutar; Cubit/Buka jari untuk Zoom & Bedah Organel'
    },
    init(s) {
      s.rotX = 0.15;
      s.rotY = 0.25;
      s.zoom = 1.0;
      s.explode = 0.0;
      s.selectedPart = 0;
    },
    onPointer(s, x, y, w, h) {
      s.rotY = ((x / w) - 0.5) * Math.PI * 2;
      s.rotX = ((y / h) - 0.5) * Math.PI;
    },
    onHand(s, hc) {
      // Gerakan posisi telapak/jari mengontrol rotasi 3D spesimen secara real-time
      s.rotY = (hc.normX - 0.5) * Math.PI * 2.2;
      s.rotX = (hc.normY - 0.5) * Math.PI * 1.4;

      // Kode Gestur Jari Tangan:
      // - Cubit (Pinch): Zoom In & Bedah Struktur (Exploded View)
      // - 1 Jari (Telunjuk): Bagian 1 | 2 Jari: Bagian 2 | 3 Jari: Bagian 3 | 4 Jari (Tangan Terbuka): Normal/Zoom Out
      if (hc.isPinching) {
        s.zoom = Math.min(1.48, s.zoom + 0.03);
        s.explode = Math.min(1.0, s.explode + 0.05);
        s.handModeInfo = '🤏 Gestur Cubit: Zoom In & Bedah Lapisan Struktur';
      } else if (hc.openFingers === 1) {
        s.selectedPart = 0;
        s.explode = Math.max(0.35, s.explode);
        s.handModeInfo = '☝️ Gestur 1 Jari: Sorot Struktur Utama (Bagian 1)';
      } else if (hc.openFingers === 2) {
        s.selectedPart = 1;
        s.explode = Math.max(0.45, s.explode);
        s.handModeInfo = '✌️ Gestur 2 Jari: Sorot Struktur Tengah (Bagian 2)';
      } else if (hc.openFingers === 3) {
        s.selectedPart = 2;
        s.explode = Math.max(0.55, s.explode);
        s.handModeInfo = '🤟 Gestur 3 Jari: Sorot Struktur Dalam (Bagian 3)';
      } else if (hc.openFingers >= 4) {
        s.zoom = Math.max(0.88, s.zoom - 0.03);
        s.explode = Math.max(0.0, s.explode - 0.05);
        s.handModeInfo = '🖐️ Gestur 4-5 Jari Terbuka: Tampilan Utuh & Putar Bebas';
      }
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Pilih Spesimen Mikroorganisme</div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.specimen === 'virus_t4' ? 'active' : ''}" onclick="setModProp('specimen','virus_t4')">🦠 Bakteriofag T4</button>
          <button class="ui-btn ${s.specimen === 'virus_covid' ? 'danger-active' : ''}" onclick="setModProp('specimen','virus_covid')">🧬 Virus Bersampul</button>
        </div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.specimen === 'bacteria_ecoli' ? 'green-active' : ''}" onclick="setModProp('specimen','bacteria_ecoli')">🧫 Bakteri (E. coli)</button>
          <button class="ui-btn ${s.specimen === 'fungi_rhizopus' ? 'amber-active' : ''}" onclick="setModProp('specimen','fungi_rhizopus')">🍄 Zygomycota</button>
        </div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.specimen === 'fungi_ascomycota' ? 'amber-active' : ''}" onclick="setModProp('specimen','fungi_ascomycota')">🧪 Ascomycota</button>
          <button class="ui-btn ${s.specimen === 'fungi_basidiomycota' ? 'amber-active' : ''}" onclick="setModProp('specimen','fungi_basidiomycota')">🍄 Basidiomycota</button>
        </div>

        <div class="control-label"><span>Perbesaran (Zoom / Cubit Tangan)</span><span class="val-tag">${Math.round(s.zoom * 100)}%</span></div>
        <input type="range" min="0.75" max="1.5" step="0.05" value="${s.zoom}" oninput="setModProp('zoom', +this.value)">

        <div class="control-label"><span>Bedah Lapisan Struktur (Explode)</span><span class="val-tag">${Math.round(s.explode * 100)}%</span></div>
        <input type="range" min="0" max="1" step="0.05" value="${s.explode}" oninput="setModProp('explode', +this.value)">

        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.selectedPart === 0 ? 'active' : ''}" onclick="setModProp('selectedPart',0)">☝️ Bagian 1</button>
          <button class="ui-btn ${s.selectedPart === 1 ? 'active' : ''}" onclick="setModProp('selectedPart',1)">✌️ Bagian 2</button>
          <button class="ui-btn ${s.selectedPart === 2 ? 'active' : ''}" onclick="setModProp('selectedPart',2)">🤟 Bagian 3</button>
        </div>

        <div class="guide-card">
          <b>🖐️ Kode Gestur Kamera:</b><br>
          • <b>Geser Tangan / Drag Mouse:</b> Putar 3D spesimen<br>
          • <b>🤏 Cubit (Pinch):</b> Zoom In & Bedah Organel<br>
          • <b>☝️ 1 / ✌️ 2 / 🤟 3 Jari:</b> Sorot Bagian 1, 2, 3<br>
          • <b>🖐️ Tangan Terbuka:</b> Kembalikan struktur utuh
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const specs = {
        virus_t4: {
          name: 'Bakteriofag T4 (Virus Kompleks)',
          parts: [
            ['1. Kepala Ikosahedral & DNA', 'Kapsid protein polihedral melindungi materi genetik DNA untai ganda di dalamnya.'],
            ['2. Selubung Ekor Kontraktil', 'Tabung berongga dikelilingi selubung protein yang dapat berkontraksi untuk menyuntikkan DNA.'],
            ['3. Lempeng Dasar & Serabut Ekor', 'Mengenali reseptor spesifik pada dinding sel bakteri Escherichia coli saat adsorpsi.']
          ]
        },
        virus_covid: {
          name: 'Virus Bersampul (Coronavirus / HIV)',
          parts: [
            ['1. Glikoprotein Spike (Paku)', 'Protein mahkota di permukaan amplop lipid yang berikatan dengan reseptor sel inang (mis. ACE2).'],
            ['2. Amplop Lipid & Kapsid', 'Membran fosfolipid lapis ganda yang membungkus kapsid protein pelindung materi genetik.'],
            ['3. Materi Genetik RNA + Enzim', 'Untai tunggal RNA beserta enzim polimerase / reverse transcriptase untuk replikasi di sel inang.']
          ]
        },
        bacteria_ecoli: {
          name: 'Sel Bakteri Prokariotik (E. coli)',
          parts: [
            ['1. Kapsul, Dinding Peptidoglikan & Flagela', 'Pelindung luar dari fagositosis, pemberi bentuk sel, dan alat gerak cambuk (flagela).'],
            ['2. Membran Plasma, Sitoplasma & Ribosom 70S', 'Tempat respirasi seluler (mesosom) dan sintesis protein pada ribosom berukuran 70S.'],
            ['3. Nukleoid (DNA Sirkuler) & Plasmid', 'Kromosom utama tanpa membran inti serta DNA cincin kecil (plasmid) pembawa gen resistensi.']
          ]
        },
        fungi_rhizopus: {
          name: 'Jamur Zygomycota (Rhizopus oryzae)',
          parts: [
            ['1. Sporangium & Sporangiospora', 'Kotak spora bulat di puncak sporangiofor yang menghasilkan ribuan spora aseksual haploid.'],
            ['2. Sporangiofor & Stolon (Hifa Senositik)', 'Hifa tidak bersekat (senositik) berdinding zat kitin dengan banyak inti sel tersebar di sitoplasma.'],
            ['3. Rizoid (Akar Semu Penyerap Nutrisi)', 'Hifa bercabang yang menembus substrat untuk menyekresikan enzim pencerna dan menyerap sari makanan.']
          ]
        },
        fungi_ascomycota: {
          name: 'Jamur Ascomycota (Penicillium notatum)',
          parts: [
            ['1. Konidiospora (Rantai Spora Aseksual)', 'Spora aseksual berderet seperti untaian mutiara di ujung fialid (menghasilkan antibiotik penisilin).'],
            ['2. Konidiofor, Metula & Fialid (Cabang Kuas)', 'Tangkai pembawa konidia bercabang menyerupai sapu/kuas (penicillus) tempat terbentuknya konidiospora.'],
            ['3. Hifa Bersepta (Bersekat) & Inti Haploid', 'Hifa memiliki sekat melintang (septum) berpori yang memisahkan sel-sel hifa berinti satu/dua.']
          ]
        },
        fungi_basidiomycota: {
          name: 'Jamur Basidiomycota (Volvariella volvacea)',
          parts: [
            ['1. Tudung (Pileus) & Lamela (Bilah Spora)', 'Struktur payung pelindung bilah-bilah lamela di bawah tudung tempat basidium memproduksi basidiospora.'],
            ['2. Tangkai Tubuh Buah (Stipe) & Cincin (Annulus)', 'Penopang tudung basidiokarp yang tersusun atas jalinan rapat hifa dikariotik (n + n).'],
            ['3. Volva (Cawan Dasar) & Miselium Substrat', 'Sisa selubung universal di pangkal tangkai serta hifa bersekat di dalam media organik.']
          ]
        }
      };

      const cur = specs[s.specimen];
      const activePart = cur.parts[s.selectedPart];

      helpers.setMeters(
        'Spesimen Aktif', cur.name,
        'Fokus Bagian', activePart[0],
        'Sudut Rotasi & Zoom', `${Math.round((s.rotY * 180) / Math.PI)}° | ${Math.round(s.zoom * 100)}%`,
        s.handModeInfo.slice(0, 26)
      );
      helpers.pushChart(s.zoom * 65, s.explode * 100);
      helpers.setFeedback(
        `${cur.name} — ${activePart[0]}`,
        `<b>Fungsi Struktur:</b> ${activePart[1]} <br><i>(${s.handModeInfo})</i>`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.41;
      const tiltX = Math.sin(s.rotX) * 28;
      const spinY = Math.cos(s.rotY);
      const sideY = Math.sin(s.rotY);
      const ex = s.explode * 42;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s.zoom, s.zoom);

      // Cincin orbit 3D interaktif di latar belakang
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 145, 42 + Math.abs(tiltX) * 0.6, sideY * 0.25, 0, Math.PI * 2);
      ctx.stroke();

      if (s.specimen === 'virus_t4') {
        const headY = -58 - ex * 0.8;
        const sheathY = 8;
        const baseY = 54 + ex * 0.8;

        // 1. Kepala Ikosahedral 3D dengan efek kedalaman rotasi + DNA dalam
        ctx.save();
        ctx.translate(sideY * 10, headY + tiltX * 0.3);
        const hw = 36 * (0.85 + Math.abs(spinY) * 0.2);
        const grad = ctx.createRadialGradient(-10, -12, 4, 0, 0, 46);
        grad.addColorStop(0, s.selectedPart === 0 ? '#a855f7' : '#6366f1');
        grad.addColorStop(1, '#1e1b4b');

        ctx.fillStyle = grad;
        ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#c084fc';
        ctx.lineWidth = s.selectedPart === 0 ? 3.5 : 2;
        ctx.beginPath();
        ctx.moveTo(0, -42); ctx.lineTo(hw, -20); ctx.lineTo(hw, 20);
        ctx.lineTo(0, 42); ctx.lineTo(-hw, 20); ctx.lineTo(-hw, -20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Faset 3D ikosahedron
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-hw, -20); ctx.lineTo(hw, -20);
        ctx.moveTo(-hw, 20); ctx.lineTo(hw, 20);
        ctx.moveTo(0, -42); ctx.lineTo(sideY * 12, -20); ctx.lineTo(sideY * 12, 20); ctx.lineTo(0, 42);
        ctx.stroke();

        // Untai DNA bergulung di dalam kapsid (terlihat jelas saat dibedah/zoom)
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = -14; i <= 14; i += 2) {
          const dx = Math.sin(i * 0.45 + s.rotY * 2) * 14;
          if (i === -14) ctx.moveTo(dx, i); else ctx.lineTo(dx, i);
        }
        ctx.stroke();
        ctx.restore();

        // 2. Selubung Ekor Kontraktil 3D (Cincin protein bertumpuk)
        ctx.save();
        ctx.translate(0, sheathY);
        for (let r = -3; r <= 3; r++) {
          const ry = r * 8;
          ctx.fillStyle = s.selectedPart === 1 ? '#38bdf8' : '#4f46e5';
          ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#a5b4fc';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(0, ry, 13, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();

        // 3. Lempeng Dasar & 6 Serabut Ekor 3D
        ctx.save();
        ctx.translate(-sideY * 8, baseY - tiltX * 0.2);
        ctx.fillStyle = s.selectedPart === 2 ? '#34d399' : '#7c3aed';
        ctx.beginPath(); ctx.ellipse(0, 0, 22, 6, 0, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#c4b5fd';
        ctx.lineWidth = 2.5;
        [-1, 1].forEach(dir => {
          [0, 1, 2].forEach(idx => {
            const depthScale = 0.7 + idx * 0.18;
            ctx.beginPath();
            ctx.moveTo(dir * 12, 0);
            ctx.lineTo(dir * (34 + idx * 10) * depthScale, -10 + idx * 4);
            ctx.lineTo(dir * (48 + idx * 14) * depthScale, 36 + idx * 5);
            ctx.stroke();
          });
        });
        ctx.restore();
      } else if (s.specimen === 'virus_covid') {
        // Virus Bersampul 3D (Amplop Lipid, Glikoprotein Spike, Kapsid & RNA)
        const rad = 64 + ex * 18;
        const envGrad = ctx.createRadialGradient(-18, -18, 8, 0, 0, rad);
        envGrad.addColorStop(0, 'rgba(244, 63, 94, 0.45)');
        envGrad.addColorStop(1, 'rgba(136, 19, 55, 0.85)');
        ctx.fillStyle = envGrad;
        ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#fb7185';
        ctx.lineWidth = s.selectedPart === 1 ? 4 : 2.5;
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Glikoprotein Spike 3D mengelilingi bola virus
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2 + s.rotY;
          const sx1 = Math.cos(ang) * rad;
          const sy1 = Math.sin(ang) * rad;
          const sx2 = Math.cos(ang) * (rad + 20);
          const sy2 = Math.sin(ang) * (rad + 20);
          ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#fda4af';
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke();
          ctx.fillStyle = s.selectedPart === 0 ? '#fbbf24' : '#f43f5e';
          ctx.beginPath(); ctx.arc(sx2, sy2, 6, 0, Math.PI * 2); ctx.fill();
        }

        // Inti Kapsid & Heliks RNA di dalam
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let t = -22; t <= 22; t += 2) {
          const rx = Math.sin(t * 0.35 + s.rotY * 2) * 18;
          if (t === -22) ctx.moveTo(rx, t); else ctx.lineTo(rx, t);
        }
        ctx.stroke();
      } else if (s.specimen === 'bacteria_ecoli') {
        // Sel Bakteri Prokariotik 3D (Kapsul, Dinding Sel, Sitoplasma, Ribosom, Nukleoid, Plasmid & Flagela)
        const bw = 210, bh = 96;

        // Flagela bergerak gelombang
        ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#34d399';
        ctx.lineWidth = 3;
        [-22, 0, 22].forEach((fy, idx) => {
          ctx.beginPath();
          ctx.moveTo(-bw / 2 - ex * 0.4, fy);
          for (let fx = 0; fx <= 85; fx += 5) {
            ctx.lineTo(-bw / 2 - ex * 0.4 - fx, fy + Math.sin(fx * 0.12 + s.rotY * 3 + idx) * 11);
          }
          ctx.stroke();
        });

        // Lapisan Kapsul & Dinding Sel Peptidoglikan
        ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#10b981';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(-bw / 2 - ex * 0.3, -bh / 2 - ex * 0.2, bw + ex * 0.6, bh + ex * 0.4, 52); ctx.stroke();

        // Membran Plasma & Sitoplasma
        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
        ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-bw / 2 + 8, -bh / 2 + 8, bw - 16, bh - 16, 44); ctx.fill(); ctx.stroke();

        // Ribosom 70S tersebar
        ctx.fillStyle = s.selectedPart === 1 ? '#fbbf24' : '#94a3b8';
        for (let i = 0; i < 14; i++) {
          const rx = -70 + (i % 7) * 23;
          const ry = (i < 7 ? -22 : 22) + Math.sin(i + s.rotY) * 4;
          ctx.beginPath(); ctx.arc(rx, ry, 2.5, 0, Math.PI * 2); ctx.fill();
        }

        // Nukleoid (DNA Kromosom Kusut) & Plasmid Sirkuler
        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#f43f5e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 6; a += 0.25) {
          const nx = -22 + Math.cos(a + s.rotY) * (24 + Math.sin(a * 2) * 8);
          const ny = Math.sin(a * 1.3) * 18;
          if (a === 0) ctx.moveTo(nx, ny); else ctx.lineTo(nx, ny);
        }
        ctx.stroke();

        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(54, 0, 14, 0, Math.PI * 2); ctx.stroke();
      } else if (s.specimen === 'fungi_ascomycota') {
        // Jamur Ascomycota 3D (Penicillium: Konidiospora berantai, Konidiofor bercabang kuas & Hifa Bersepta)
        const topY = -52 - ex * 0.6;
        const botY = 66 + ex * 0.5;

        // 3. Hifa Bersepta (Bersekat) di bagian bawah
        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#38bdf8';
        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(-110, botY - 12); ctx.lineTo(110, botY - 12); ctx.stroke();
        // Sekat melintang (Septum) & inti sel tiap kompartemen
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.5;
        for (let sx = -80; sx <= 80; sx += 40) {
          ctx.beginPath(); ctx.moveTo(sx, botY - 17); ctx.lineTo(sx, botY - 7); ctx.stroke();
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath(); ctx.arc(sx - 20, botY - 12, 2.3, 0, Math.PI * 2); ctx.fill();
        }

        // 2. Konidiofor & Percabangan Metula/Fialid menyerupai kuas
        ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#cbd5e1';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0, botY - 12); ctx.lineTo(sideY * 10, topY + 38); ctx.stroke();

        const branches = [-28, -10, 10, 28];
        branches.forEach((bx, idx) => {
          const tipX = bx + sideY * 14;
          const tipY = topY + 6;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(sideY * 10, topY + 38);
          ctx.lineTo(tipX, tipY);
          ctx.stroke();

          // 1. Untaian Rantai Konidiospora di setiap ujung fialid
          for (let k = 0; k < 5; k++) {
            const cySpore = tipY - 8 - k * (10 + ex * 0.25);
            const cxSpore = tipX + Math.sin(k * 0.5 + s.rotY * 2) * 3;
            ctx.fillStyle = s.selectedPart === 0 ? '#fbbf24' : '#34d399';
            ctx.beginPath();
            ctx.arc(cxSpore, cySpore, 4.2, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      } else if (s.specimen === 'fungi_basidiomycota') {
        // Jamur Basidiomycota 3D (Basidiokarp: Pileus/Tudung + Lamela, Stipe + Annulus, Volva & Miselium)
        const capY = -36 - ex * 0.85;
        const stipeTop = -28;
        const botY = 66 + ex * 0.6;

        // 3. Miselium & Volva (Cawan Dasar)
        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#94a3b8';
        ctx.lineWidth = 2.2;
        for (let m = -3; m <= 3; m++) {
          ctx.beginPath();
          ctx.moveTo(0, botY);
          ctx.quadraticCurveTo(m * 24, botY + 14, m * 42 + sideY * 8, botY + 26);
          ctx.stroke();
        }
        ctx.fillStyle = s.selectedPart === 2 ? '#fbbf24' : '#cbd5e1';
        ctx.beginPath();
        ctx.arc(0, botY - 4, 22, 0, Math.PI, false);
        ctx.fill();

        // 2. Tangkai Tubuh Buah (Stipe) & Cincin (Annulus)
        ctx.fillStyle = s.selectedPart === 1 ? '#fde68a' : '#f8fafc';
        ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-13 + sideY * 4, stipeTop, 26, botY - stipeTop - 4, 6);
        ctx.fill();
        ctx.stroke();

        // Annulus (cincin tangkai)
        ctx.strokeStyle = s.selectedPart === 1 ? '#f59e0b' : '#cbd5e1';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(sideY * 4, stipeTop + 34, 21, 5, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 1. Tudung (Pileus), Bilah Lamela & Basidiospora
        const cxCap = sideY * 8;
        ctx.fillStyle = s.selectedPart === 0 ? '#f97316' : '#c2410c';
        ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#fdba74';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(cxCap, capY, 82, 42, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Bagian bawah tudung (Lamela / insang jamur)
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.ellipse(cxCap, capY, 80, 12 + Math.abs(tiltX) * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.4;
        for (let l = -68; l <= 68; l += 12) {
          ctx.beginPath();
          ctx.moveTo(cxCap + l * 0.2, capY);
          ctx.lineTo(cxCap + l, capY + 6);
          ctx.stroke();
        }
      } else {
        // Jamur Rhizopus oryzae 3D (Sporangium, Sporangiofor Senositik, Stolon & Rizoid)
        const topY = -68 - ex * 0.7;
        const botY = 62 + ex * 0.6;

        // 3. Rizoid & Stolon di bagian bawah
        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#d97706';
        ctx.lineWidth = 3;
        for (let r = -3; r <= 3; r++) {
          ctx.beginPath();
          ctx.moveTo(0, botY - 12);
          ctx.quadraticCurveTo(r * 18, botY + 12, r * 34 + sideY * 10, botY + 34);
          ctx.stroke();
        }
        // Stolon mendatar
        ctx.beginPath(); ctx.moveTo(-125, botY - 12); ctx.lineTo(125, botY - 12); ctx.stroke();

        // 2. Sporangiofor (Hifa Senositik Multi-inti)
        ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#e2e8f0';
        ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(0, botY - 12); ctx.lineTo(sideY * 14, topY + 24); ctx.stroke();

        // Inti-inti sel di dalam hifa senositik
        ctx.fillStyle = '#38bdf8';
        for (let y = botY - 26; y > topY + 34; y -= 18) {
          ctx.beginPath(); ctx.arc(sideY * 6, y, 2.5, 0, Math.PI * 2); ctx.fill();
        }

        // 1. Sporangium & Kolumela + Spora
        const sx = sideY * 14, sy = topY;
        const spGrad = ctx.createRadialGradient(sx - 10, sy - 10, 4, sx, sy, 34);
        spGrad.addColorStop(0, s.selectedPart === 0 ? '#c084fc' : '#64748b');
        spGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = spGrad;
        ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#94a3b8';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx, sy, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Spora berhamburan saat dibedah
        ctx.fillStyle = '#fbbf24';
        for (let i = 0; i < 14; i++) {
          const ang = (i / 14) * Math.PI * 2 + s.rotY;
          const dist = 12 + ex * 0.9 + (i % 3) * 6;
          ctx.beginPath();
          ctx.arc(sx + Math.cos(ang) * dist, sy + Math.sin(ang) * dist, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  },

  // ==========================================================================
  // 5. REPLIKASI VIRUS: SIKLUS LITIK & LISOGENIK (BAKTERIOFAG T4)
  // ==========================================================================
  virus: {
    category: 'micro',
    title: '🦠 Replikasi Virus Bakteriofag T4 (Litik & Lisogenik)',
    state: {
      cycle: 'lytic',
      phaseProgress: 0,
      virions: 1,
      bacteriaAlive: 100
    },
    init(s) {
      s.phaseProgress = 0;
      s.virions = 1;
      s.bacteriaAlive = 100;
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Jalur Replikasi Bakteriofag T4</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.cycle === 'lytic' ? 'danger-active' : ''}" onclick="setModProp('cycle','lytic'); setModProp('phaseProgress',0)">💥 Siklus Litik (Virulen)</button>
          <button class="ui-btn ${s.cycle === 'lysogenic' ? 'active' : ''}" onclick="setModProp('cycle','lysogenic'); setModProp('phaseProgress',0)">🧬 Siklus Lisogenik (Profag)</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn amber-active" onclick="setModProp('cycle','lytic'); setModProp('phaseProgress',42)">☀️ Paparan UV (Induksi Profag → Litik!)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      s.phaseProgress = (s.phaseProgress + dt * 9.5) % 100;
      const stageIdx = Math.floor(s.phaseProgress / 20);

      const lyticTitles = [
        '1. Adsorpsi (Pengikatan Reseptor & Paku Dasar)',
        '2. Penetrasi (Kontraksi Selubung Ekor & Injeksi DNA)',
        '3. Sintesis & Eklifase (Replikasi DNA & Protein Kapsid)',
        '4. Perakitan / Pematangan (Assembly Virion T4)',
        '5. Lisis (Enzim Lisozim Merobek Dinding Sel Bakteri)'
      ];
      const lysoTitles = [
        '1. Adsorpsi & Penetrasi DNA Bakteriofag ke E. coli',
        '2. Penggabungan / Integrasi (DNA Virus Membentuk Profag)',
        '3. Pembelahan Biner Sel Inang (Replikasi Kromosom + Profag)',
        '4. Pewarisan Profag pada Generasi Bakteri Anakan',
        '5. Keadaan Lisogenik Stabil (Siap Terinduksi Sinar UV)'
      ];

      if (s.cycle === 'lytic') {
        s.virions = stageIdx >= 3 ? Math.round((s.phaseProgress - 60) * 4) + 1 : (stageIdx === 2 ? 0 : 1);
        s.bacteriaAlive = stageIdx === 4 ? 0 : 100;
      } else {
        s.virions = 0;
        s.bacteriaAlive = 100;
      }

      helpers.setMeters(
        'Jalur Replikasi', s.cycle === 'lytic' ? 'Siklus Litik' : 'Siklus Lisogenik',
        'Tahap Aktif', `Tahap ${stageIdx + 1} dari 5`,
        'Virion Baru', s.cycle === 'lytic' ? `${s.virions} partikel T4` : '0 (Profag)',
        s.cycle === 'lytic' && stageIdx === 4 ? 'SEL BAKTERI LISIS!' : 'Sel Inang E. coli'
      );
      helpers.pushChart(s.bacteriaAlive, Math.min(100, s.virions));
      helpers.setFeedback(
        s.cycle === 'lytic' ? lyticTitles[stageIdx] : lysoTitles[stageIdx],
        s.cycle === 'lytic'
          ? '<b>Siklus Litik:</b> Adsorpsi serabut ekor pada reseptor → kontraksi selubung ekor & injeksi DNA → sintesis komponen fag → perakitan (assembly) → enzim <b>lisozim</b> melisiskan dinding sel bakteri.'
          : '<b>Siklus Lisogenik:</b> DNA virus menyisip ke kromosom bakteri membentuk <b>profag</b> dan ikut diwariskan saat bakteri membelah tanpa mematikan sel inang.'
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.44;
      const stageIdx = Math.floor(s.phaseProgress / 20);
      const subP = (s.phaseProgress % 20) / 20;
      const isLysed = (s.cycle === 'lytic' && stageIdx === 4);

      function drawBacteriophageT4(fx, fy, scale, opts = {}) {
        const { contract = 0, legBend = 0, dnaFill = 1, injectDepth = 0 } = opts;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(scale, scale);

        const sheathLen = 36 - contract * 15;
        const sheathWidth = 10 + contract * 5;
        const baseY = 12 + sheathLen;

        if (injectDepth > 0) {
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(-2.2, baseY, 4.4, 24 * injectDepth);
        }

        ctx.fillStyle = '#7c3aed';
        ctx.strokeStyle = '#c4b5fd';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-sheathWidth / 2, 12, sheathWidth, sheathLen, 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 2.2;
        [-1, 1].forEach(dir => {
          [0, 1, 2].forEach(idx => {
            const kneeX = dir * (18 + idx * 5 + legBend * 6);
            const kneeY = baseY - 6 - legBend * 8;
            const footX = dir * (24 + idx * 7);
            const footY = baseY + 18 - legBend * 14;
            ctx.beginPath();
            ctx.moveTo(dir * 7, baseY + 2);
            ctx.lineTo(kneeX, kneeY);
            ctx.lineTo(footX, footY);
            ctx.stroke();
          });
        });

        const headTop = -34, headBot = 9, hw = 19;
        ctx.beginPath();
        ctx.moveTo(0, headTop); ctx.lineTo(hw, headTop + 11); ctx.lineTo(hw, headBot - 11);
        ctx.lineTo(0, headBot); ctx.lineTo(-hw, headBot - 11); ctx.lineTo(-hw, headTop + 11);
        ctx.closePath();
        ctx.fillStyle = dnaFill > 0.2 ? 'rgba(139, 92, 246, 0.45)' : 'rgba(148, 163, 184, 0.15)';
        ctx.fill();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        if (dnaFill > 0.05) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let t = 0; t <= 14; t++) {
            const px = Math.sin(t * 1.1) * 8;
            const py = headBot - 8 - (t / 14) * 22 * dnaFill;
            if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      const cellTopY = cy - 35;
      const cellW = 310, cellH = 130;
      const splitOffset = (s.cycle === 'lysogenic' && stageIdx >= 2) ? Math.min(45, (s.phaseProgress - 40) * 0.9) : 0;

      [-1, 1].forEach((side, idx) => {
        if (splitOffset === 0 && idx === 1) return;
        const bx = cx + (splitOffset > 0 ? side * (85 + splitOffset * 0.4) : 0);
        const bw = splitOffset > 0 ? 175 : cellW;

        ctx.save();
        ctx.strokeStyle = isLysed ? '#fb7185' : '#10b981';
        ctx.lineWidth = 6;
        if (isLysed) ctx.setLineDash([16, 14]);
        ctx.beginPath();
        ctx.roundRect(bx - bw / 2, cellTopY, bw, cellH, 65);
        ctx.stroke();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = (s.cycle === 'lytic' && stageIdx >= 2) ? 'rgba(56, 189, 248, 0.25)' : '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(bx - 42, cellTopY + 70, 34, 24, 0.2, 0, Math.PI * 2);
        ctx.stroke();

        if (s.cycle === 'lysogenic' && stageIdx >= 1) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(bx - 42, cellTopY + 70, 34, 24, 0.2, -0.5, 0.8);
          ctx.stroke();
        }
        ctx.restore();
      });

      if (!isLysed && splitOffset === 0) {
        const contract = stageIdx >= 1 ? 1 : 0;
        const fagY = stageIdx === 0 ? cellTopY - 95 + subP * 47 : cellTopY - 33;
        drawBacteriophageT4(cx, fagY, 1.05, {
          contract,
          legBend: stageIdx === 0 ? subP : 1,
          dnaFill: stageIdx === 0 ? 1 : (stageIdx === 1 ? 1 - subP : 0),
          injectDepth: stageIdx >= 1 ? 1 : 0
        });
      }

      if (s.cycle === 'lytic' && stageIdx === 4) {
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + 0.3;
          const dist = 35 + subP * 85;
          drawBacteriophageT4(cx + Math.cos(ang) * dist, (cellTopY + 65) + Math.sin(ang) * dist * 0.75, 0.62);
        }
      }
    }
  },

  // ==========================================================================
  // 6. KULTUR BAKTERI, PEWARNAAN GRAM & UJI ANTIBIOTIK (GERAK SEL REALISTIS!)
  // ==========================================================================
  bacteria: {
    category: 'micro',
    title: '🔬 Kultur Bakteri, Pewarnaan Gram & Antibiotik (Live)',
    state: {
      species: 'gram_pos',
      gramStep: 4,
      antibiotic: 'penicillin',
      petriCells: [],
      scopeCells: []
    },
    init(s) {
      s.gramStep = 4;
      // Populasi bakteri di cawan petri & lensa mikroskop dengan gerak acak/flagela nyata
      s.petriCells = Array.from({ length: 42 }, (_, i) => {
        const ang = (i / 42) * Math.PI * 2 + Math.random() * 0.3;
        const r = 14 + (i % 7) * 11;
        return { ang, r, phase: Math.random() * Math.PI * 2 };
      });
      s.scopeCells = Array.from({ length: 18 }, (_, i) => ({
        x: (Math.random() - 0.5) * 130,
        y: (Math.random() - 0.5) * 130,
        vx: (Math.random() - 0.5) * 28,
        vy: (Math.random() - 0.5) * 28,
        rot: Math.random() * Math.PI * 2,
        wiggle: Math.random() * Math.PI * 2
      }));
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Spesies & Tahap Pewarnaan Gram</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.species === 'gram_pos' ? 'active' : ''}" onclick="setModProp('species','gram_pos')">Gram + (S. aureus)</button>
          <button class="ui-btn ${s.species === 'gram_neg' ? 'danger-active' : ''}" onclick="setModProp('species','gram_neg')">Gram - (E. coli)</button>
        </div>
        <div class="btn-row" style="margin-bottom:6px;">
          <button class="ui-btn ${s.gramStep === 1 ? 'active' : ''}" onclick="setModProp('gramStep',1)">1. Kristal Ungu</button>
          <button class="ui-btn ${s.gramStep === 2 ? 'active' : ''}" onclick="setModProp('gramStep',2)">2. Lugol</button>
          <button class="ui-btn ${s.gramStep === 3 ? 'active' : ''}" onclick="setModProp('gramStep',3)">3. Alkohol</button>
          <button class="ui-btn ${s.gramStep === 4 ? 'green-active' : ''}" onclick="setModProp('gramStep',4)">4. Safranin</button>
        </div>
        <div class="section-title">Teteskan / Pasang Cakram Antibiotik</div>
        <div class="btn-row">
          <button class="ui-btn ${s.antibiotic === 'none' ? 'active' : ''}" onclick="setModProp('antibiotic','none')">Kontrol (Tanpa Obat)</button>
          <button class="ui-btn ${s.antibiotic === 'penicillin' ? 'active' : ''}" onclick="setModProp('antibiotic','penicillin')">💊 Penisilin</button>
          <button class="ui-btn ${s.antibiotic === 'tetracycline' ? 'active' : ''}" onclick="setModProp('antibiotic','tetracycline')">💊 Tetrasiklin</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      let zoneMm = 0;
      if (s.antibiotic === 'penicillin') zoneMm = s.species === 'gram_pos' ? 28 : 9;
      if (s.antibiotic === 'tetracycline') zoneMm = 24;

      const isKilledByAb = (s.antibiotic === 'penicillin' && s.species === 'gram_pos') || s.antibiotic === 'tetracycline';

      // Animasi pergerakan bakteri di lensa mikroskop:
      // E. coli (Gram-) punya flagela peritrik sehingga berenang aktif; S. aureus (Gram+) gerak Brown;
      // Jika diberi antibiotik efektif, sel lisis/membengkak & berhenti bergerak!
      s.scopeCells.forEach(c => {
        c.wiggle += dt * 10;
        if (!isKilledByAb) {
          const speedMult = s.species === 'gram_neg' ? 1.35 : 0.25;
          c.x += c.vx * dt * speedMult;
          c.y += c.vy * dt * speedMult;
          c.rot += dt * (s.species === 'gram_neg' ? 1.5 : 0.3);
          if (Math.abs(c.x) > 66) c.vx *= -1;
          if (Math.abs(c.y) > 66) c.vy *= -1;
        }
      });

      const stainColorName = s.gramStep <= 2
        ? 'Ungu (Semua Sel)'
        : s.species === 'gram_pos'
        ? 'Ungu (Peptidoglikan Tebal)'
        : s.gramStep === 3 ? 'Tak Berwarna (Luntur)' : 'Merah Muda (Safranin)';

      helpers.setMeters(
        'Motilitas & Bentuk', s.species === 'gram_pos' ? 'Kokus Bergrombol (Non-motil)' : 'Basil Berflagela (Motil Aktif)',
        'Hasil Pewarnaan', stainColorName,
        'Zona Bening (Kirby)', `${zoneMm} mm`,
        isKilledByAb ? 'BAKTERISIDAL / LISIS!' : (zoneMm > 0 ? 'Resisten (Membran LPS)' : 'Koloni Hidup Aktif')
      );
      helpers.pushChart(zoneMm * 3, isKilledByAb ? 10 : 90);

      helpers.setFeedback(
        s.species === 'gram_pos' ? 'Bakteri Gram-Positif (Staphylococcus aureus)' : 'Bakteri Gram-Negatif (Escherichia coli)',
        isKilledByAb
          ? `<b>Efek Antibiotik (${s.antibiotic === 'penicillin' ? 'Penisilin' : 'Tetrasiklin'}):</b> Perhatikan pada cawan petri terbentuk <b>zona hambat (zona bening)</b> luas karena koloni bakteri di sekitar cakram mengalami kematian. Di lensa mikroskop, ${s.antibiotic === 'penicillin' ? '<b>Penisilin</b> menghambat sintesis ikatan silang peptidoglikan sehingga dinding sel pecah (<b>bakteriolisis</b>) dan sel berhenti bergerak' : '<b>Tetrasiklin</b> berikatan dengan subunit <b>ribosom 30S</b> bakteri sehingga sintesis protein terhenti (bakteriostatik)'}.`
          : s.species === 'gram_neg' && s.antibiotic === 'penicillin'
          ? `<b>Resistensi Gram-Negatif terhadap Penisilin:</b> Di mikroskop terlihat bakteri basil berflagela (<i>E. coli</i>) tetap berenang aktif dan zona bening cawan petri sangat sempit (9 mm). Hal ini karena <b>membran luar lipopolisakarida (LPS)</b> menghalangi molekul Penisilin mencapai lapisan peptidoglikan tipis di dalamnya.`
          : `<b>Dinamika Pewarnaan Gram:</b> ${s.gramStep === 3 ? 'Bilasan <b>Alkohol 96%</b> melarutkan lapisan lipid pada dinding sel Gram-negatif sehingga warna ungu luntur, sedangkan peptidoglikan tebal Gram-positif menyusut dan mengunci warna ungu.' : 'Klik tahapan pewarnaan (1–4) dan uji cakram antibiotik untuk mengamati perubahan warna serta motilitas bakteri di lensa mikroskop.'}`
      );
    },
    draw(ctx, w, h, s, helpers) {
      // KIRI: Cawan Petri dengan Koloni Hidup vs Zona Hambat Antibiotik
      const px = w * 0.34, py = h * 0.42;
      ctx.beginPath();
      ctx.arc(px, py, 92, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(234, 179, 8, 0.25)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.stroke();

      let zoneRadius = 0;
      if (s.antibiotic === 'penicillin') zoneRadius = s.species === 'gram_pos' ? 56 : 20;
      if (s.antibiotic === 'tetracycline') zoneRadius = 48;

      // Koloni bakteri di cawan petri (hanya tumbuh di luar zona bening!)
      s.petriCells.forEach(c => {
        if (c.r > zoneRadius + 4) {
          const cx = px + Math.cos(c.ang) * c.r;
          const cy = py + Math.sin(c.ang) * c.r;
          ctx.fillStyle = s.species === 'gram_pos' ? 'rgba(250, 204, 21, 0.85)' : 'rgba(248, 250, 252, 0.8)';
          ctx.beginPath();
          ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      if (zoneRadius > 0) {
        ctx.beginPath();
        ctx.arc(px, py, zoneRadius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (s.antibiotic !== 'none') {
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 11.5px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText(`Cawan Petri (Zona Hambat: ${zoneRadius > 0 ? (zoneRadius === 56 ? '28' : zoneRadius === 48 ? '24' : '9') : '0'} mm)`, px, py + 112);

      // KANAN: Lensa Mikroskop 1000x (Motilitas Flagela & Lisis Sel)
      const mx = w * 0.71, my = h * 0.42;
      const cellCol = s.gramStep <= 2
        ? '#9333ea'
        : s.species === 'gram_pos'
        ? '#9333ea'
        : s.gramStep === 3 ? 'rgba(148,163,184,0.35)' : '#f43f5e';
      const isKilledByAb = (s.antibiotic === 'penicillin' && s.species === 'gram_pos') || s.antibiotic === 'tetracycline';

      helpers.drawMicroscopeLens(ctx, mx, my, 92, 'Mikroskop 1000x (Pewarnaan & Motilitas)', () => {
        s.scopeCells.forEach(c => {
          ctx.save();
          ctx.translate(mx + c.x, my + c.y);
          ctx.rotate(c.rot);
          ctx.fillStyle = cellCol;
          ctx.strokeStyle = cellCol;

          if (isKilledByAb) {
            // Visual sel lisis / terfragmentasi akibat antibiotik
            ctx.setLineDash([3, 3]);
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.stroke();
          } else if (s.species === 'gram_pos') {
            // Kokus bergerombol seperti anggur
            ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(7, 3, 5.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(2, 8, 5.5, 0, Math.PI * 2); ctx.fill();
          } else {
            // Basil berflagela yang bergetar/berenang aktif
            ctx.beginPath(); ctx.roundRect(-11, -3.5, 22, 7, 3.5); ctx.fill();
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-11, 0);
            ctx.quadraticCurveTo(-18, Math.sin(c.wiggle) * 7, -25, 0);
            ctx.stroke();
          }
          ctx.restore();
        });
      });
    }
  },

  // ==========================================================================
  // 7. PERTUMBUHAN HIFA, SPORA & SIMBIOSIS FUNGI
  // ==========================================================================
  fungi: {
    category: 'micro',
    title: '🍄 Struktur Hifa, Spora & Simbiosis Fungi',
    state: {
      division: 'zygomycota',
      humidity: 80,
      hyphaeLen: 20
    },
    init(s) { s.hyphaeLen = 20; },
    renderControls(s) {
      return `
        <div class="section-title">3. Divisi Jamur (Fungi) & Kelembapan</div>
        <div class="btn-row" style="margin-bottom:6px;">
          <button class="ui-btn ${s.division === 'zygomycota' ? 'active' : ''}" onclick="setModProp('division','zygomycota'); setModProp('hyphaeLen',20)">Zygomycota</button>
          <button class="ui-btn ${s.division === 'ascomycota' ? 'active' : ''}" onclick="setModProp('division','ascomycota'); setModProp('hyphaeLen',20)">Ascomycota</button>
          <button class="ui-btn ${s.division === 'basidiomycota' ? 'active' : ''}" onclick="setModProp('division','basidiomycota'); setModProp('hyphaeLen',20)">Basidiomycota</button>
        </div>
        <div class="control-label"><span>Kelembapan Substrat</span><span class="val-tag">${s.humidity}%</span></div>
        <input type="range" min="20" max="100" value="${s.humidity}" oninput="setModProp('humidity', +this.value)">
      `;
    },
    update(s, dt, simTime, helpers) {
      const rate = s.humidity > 45 ? (s.humidity / 100) * 18 : 1;
      s.hyphaeLen = Math.min(100, s.hyphaeLen + rate * dt);

      const infoMap = {
        zygomycota: ['Hifa Senositik (Tanpa Sekat)', 'Sporangiospora & Zigospora', 'Rhizopus oryzae'],
        ascomycota: ['Hifa Bersepta (Bersekat)', 'Askospora & Konidiospora', 'Penicillium / Neurospora'],
        basidiomycota: ['Tubuh Buah (Basidiokarp)', 'Basidiospora (di Basidium)', 'Volvariella volvacea']
      };
      const cur = infoMap[s.division];
      helpers.setMeters('Struktur Hifa', cur[0], 'Alat Reproduksi', cur[1], 'Pertumbuhan Miselium', `${s.hyphaeLen.toFixed(0)}%`, cur[2]);
      helpers.pushChart(s.hyphaeLen, s.humidity);
      helpers.setFeedback(
        `Divisi ${s.division.toUpperCase()} (${cur[2]})`,
        `<b>Karakteristik Divisi:</b> ${cur[0]} dengan alat reproduksi utama berupa <b>${cur[1]}</b>. Kelembapan tinggi mempercepat sekresi enzim hidrolitik ekstraseluler dan pemanjangan ujung hifa.`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.47;
      const scale = s.hyphaeLen / 100;

      ctx.fillStyle = 'rgba(120, 53, 15, 0.45)';
      ctx.fillRect(cx - 180, cy + 48, 360, 30);

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + 48);
        ctx.lineTo(cx + i * 32 * scale, cy + 74);
        ctx.stroke();
      }

      if (s.division === 'zygomycota') {
        const topY = cy + 48 - 112 * scale;
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx, cy + 48); ctx.lineTo(cx, topY); ctx.stroke();
        ctx.fillStyle = '#9333ea';
        ctx.beginPath(); ctx.arc(cx, topY, 18 * scale + 4, 0, Math.PI * 2); ctx.fill();
      } else if (s.division === 'ascomycota') {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        const topY = cy + 48 - 92 * scale;
        ctx.beginPath(); ctx.moveTo(cx, cy + 48); ctx.lineTo(cx, topY); ctx.stroke();
        for (let b = -2; b <= 2; b++) {
          ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx + b * 22 * scale, topY - 28 * scale); ctx.stroke();
        }
      } else {
        const topY = cy + 48 - 105 * scale;
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(cx - 10 * scale, topY, 20 * scale, 105 * scale);
        ctx.fillStyle = '#fb923c';
        ctx.beginPath(); ctx.ellipse(cx, topY, 68 * scale + 10, 26 * scale + 6, 0, Math.PI, 0); ctx.fill();
      }
    }
  }
};
