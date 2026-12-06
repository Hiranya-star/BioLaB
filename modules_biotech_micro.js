// Bab 1 (Bioteknologi Konvensional, Modern & Metabolisme) + Bab 2 (Mikrobiologi)

window.MODULES_BIOTECH_MICRO = {
  // ==========================================================================
  // 1. BIOTEKNOLOGI PANGAN KONVENSIONAL: PENCAMPURAN SUBSTRAT & MIKROBA (GESTUR TUANG WEBCAM!)
  // ==========================================================================
  fermentation: {
    category: 'biotech',
    title: '🧫 Lab Fermentasi Pangan (Tuang Webcam + Mikroskop)',
    state: {
      substrate: 'kedelai',       // 'kedelai' | 'singkong' | 'susu' | 'air_kelapa' | 'kubis' | 'jus_anggur'
      microbe: 'rhizopus',        // 'rhizopus' | 'saccharomyces' | 'lactobacillus' | 'acetobacter' | 'leuconostoc' | 'aspergillus'
      pourAmount: 0,              // 0 - 100% tertuang ke wadah
      stirProgress: 0,            // 0 - 100% teraduk rata
      temp: 32,
      aerobic: true,
      progress: 0,
      bottleX: 0.25,
      bottleY: 0.22,
      isPouringNow: false,
      bubbles: [],
      drops: [],
      cells: []
    },
    init(s) {
      s.pourAmount = 0;
      s.stirProgress = 0;
      s.progress = 0;
      s.bottleX = 0.25;
      s.bottleY = 0.22;
      s.isPouringNow = false;
      s.bubbles = [];
      s.drops = [];
      s.cells = Array.from({ length: 24 }, () => ({
        x: (Math.random() - 0.5) * 140,
        y: (Math.random() - 0.5) * 140,
        vx: (Math.random() - 0.5) * 26,
        vy: (Math.random() - 0.5) * 26,
        rot: Math.random() * Math.PI * 2,
        alive: true
      }));
    },
    onPointer(s, x, y, w, h) {
      // Klik/seret tabung starter mendekati atas wadah untuk menuang, atau goyangkan di tengah wadah untuk mengaduk
      s.bottleX = Math.max(0.15, Math.min(0.55, x / w));
      s.bottleY = Math.max(0.12, Math.min(0.45, y / h));
      if (Math.abs(s.bottleX - 0.35) < 0.12) {
        s.isPouringNow = true;
        s.pourAmount = Math.min(100, s.pourAmount + 12);
        if (s.pourAmount >= 60) {
          s.stirProgress = Math.min(100, s.stirProgress + 15);
        }
      } else {
        s.isPouringNow = false;
      }
    },
    onHand(s, hc) {
      // Gerakan tangan dari kamera langsung menggerakkan botol inokulum mikroba!
      // Cubit (pinch) atau miringkan tangan di atas wadah untuk menuangkan mikroba & mengaduk!
      s.bottleX = Math.max(0.15, Math.min(0.55, hc.normX));
      s.bottleY = Math.max(0.12, Math.min(0.45, hc.normY));

      const overVessel = Math.abs(s.bottleX - 0.35) < 0.14;
      if (overVessel && (hc.isPinching || hc.tiltAngle > 0.25 || hc.openFingers <= 2)) {
        s.isPouringNow = true;
        s.pourAmount = Math.min(100, s.pourAmount + 1.8);
      } else {
        s.isPouringNow = false;
      }

      // Gerakan melambaikan tangan terbuka di atas wadah setelah menuang akan mengaduk campuran!
      if (overVessel && s.pourAmount >= 50 && hc.openFingers >= 3) {
        s.stirProgress = Math.min(100, s.stirProgress + 2.2);
      }
    },
    renderControls(s) {
      const guides = {
        kedelai: '📌 <b>Tempe:</b> Kedelai rebus + jamur <i>Rhizopus oryzae</i> (30°C, aerob berlubang).',
        singkong: '📌 <b>Tapai:</b> Singkong kukus dingin + ragi <i>Saccharomyces cerevisiae</i> (30°C, anaerob).',
        susu: '📌 <b>Yoghurt:</b> Susu pasteurisasi + <i>Lactobacillus bulgaricus</i> (40°C, anaerob).',
        air_kelapa: '📌 <b>Nata de Coco:</b> Air kelapa + gula + <i>Acetobacter xylinum</i> (28°C, aerob).',
        kubis: '📌 <b>Sauerkraut / Kimchi:</b> Kubis garam + <i>Leuconostoc mesenteroides</i> (22°C, anaerob).',
        jus_anggur: '📌 <b>Sari Buah Fermentasi / Cuka Apel:</b> Sari buah + <i>Saccharomyces</i> / <i>Acetobacter</i>.'
      };

      return `
        <div class="section-title">3. Pilih Bahan Pangan (Substrat)</div>
        <div class="btn-row" style="margin-bottom:3px;">
          <button class="ui-btn ${s.substrate === 'kedelai' ? 'active' : ''}" onclick="setModProp('substrate','kedelai'); setModProp('pourAmount',0); setModProp('stirProgress',0); setModProp('progress',0)">🫘 Kedelai</button>
          <button class="ui-btn ${s.substrate === 'singkong' ? 'active' : ''}" onclick="setModProp('substrate','singkong'); setModProp('pourAmount',0); setModProp('stirProgress',0); setModProp('progress',0)">🍠 Singkong</button>
          <button class="ui-btn ${s.substrate === 'susu' ? 'active' : ''}" onclick="setModProp('substrate','susu'); setModProp('pourAmount',0); setModProp('stirProgress',0); setModProp('progress',0)">🥛 Susu</button>
        </div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.substrate === 'air_kelapa' ? 'active' : ''}" onclick="setModProp('substrate','air_kelapa'); setModProp('pourAmount',0); setModProp('stirProgress',0); setModProp('progress',0)">🥥 Air Kelapa</button>
          <button class="ui-btn ${s.substrate === 'kubis' ? 'active' : ''}" onclick="setModProp('substrate','kubis'); setModProp('pourAmount',0); setModProp('stirProgress',0); setModProp('progress',0)">🥬 Kubis</button>
          <button class="ui-btn ${s.substrate === 'jus_anggur' ? 'active' : ''}" onclick="setModProp('substrate','jus_anggur'); setModProp('pourAmount',0); setModProp('stirProgress',0); setModProp('progress',0)">🍇 Sari Buah</button>
        </div>

        <div class="section-title">Pilih Starter Mikroorganisme</div>
        <div class="btn-row" style="margin-bottom:3px;">
          <button class="ui-btn ${s.microbe === 'rhizopus' ? 'green-active' : ''}" onclick="setModProp('microbe','rhizopus'); setModProp('progress',0)">🍄 Rhizopus</button>
          <button class="ui-btn ${s.microbe === 'saccharomyces' ? 'green-active' : ''}" onclick="setModProp('microbe','saccharomyces'); setModProp('progress',0)">🍞 Ragi</button>
          <button class="ui-btn ${s.microbe === 'lactobacillus' ? 'green-active' : ''}" onclick="setModProp('microbe','lactobacillus'); setModProp('progress',0)">🦠 Lactobac.</button>
        </div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.microbe === 'acetobacter' ? 'green-active' : ''}" onclick="setModProp('microbe','acetobacter'); setModProp('progress',0)">🧫 Acetobac.</button>
          <button class="ui-btn ${s.microbe === 'leuconostoc' ? 'green-active' : ''}" onclick="setModProp('microbe','leuconostoc'); setModProp('progress',0)">🥒 Leuconos.</button>
          <button class="ui-btn ${s.microbe === 'aspergillus' ? 'green-active' : ''}" onclick="setModProp('microbe','aspergillus'); setModProp('progress',0)">🍶 Aspergillus</button>
        </div>

        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.pourAmount >= 100 && s.stirProgress >= 100 ? 'amber-active' : 'active'}" onclick="setModProp('pourAmount', 100); setModProp('stirProgress', 100)">🧪 Tuang & Aduk Instan</button>
          <button class="ui-btn ${s.aerobic ? 'active' : 'green-active'}" onclick="setModProp('aerobic', !${s.aerobic})">${s.aerobic ? '💨 Aerob' : '🔒 Anaerob'}</button>
        </div>

        <div class="control-label"><span>Suhu Inkubator (Cek Viabilitas)</span><span class="val-tag">${s.temp}°C</span></div>
        <input type="range" min="5" max="80" value="${s.temp}" oninput="setModProp('temp', +this.value)">

        <div class="guide-card">
          ${guides[s.substrate]}<br>
          <b>🖐️ Kontrol Webcam:</b> Geser tangan ke atas wadah lalu <b>cubit/miringkan tangan</b> untuk menuang mikroba, lalu <b>buka telapak tangan</b> untuk mengaduk!
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const recipeMap = {
        'kedelai_rhizopus': { product: 'Tempe Kedelai (Miselium Putih)', optTemp: 30, needO2: true },
        'singkong_saccharomyces': { product: 'Tapai Singkong (Manis-Alkohol)', optTemp: 30, needO2: false },
        'susu_lactobacillus': { product: 'Yoghurt (Asam Laktat Kental)', optTemp: 40, needO2: false },
        'air_kelapa_acetobacter': { product: 'Nata de Coco (Selulosa Bakteri)', optTemp: 28, needO2: true },
        'kubis_leuconostoc': { product: 'Sauerkraut / Asinan Kubis Fermentasi', optTemp: 22, needO2: false },
        'jus_anggur_saccharomyces': { product: 'Sari Buah Fermentasi (Bioetanol & CO₂)', optTemp: 28, needO2: false },
        'jus_anggur_acetobacter': { product: 'Cuka Apel / Asam Asetat Alami', optTemp: 30, needO2: true },
        'kedelai_aspergillus': { product: 'Kecap / Tauco (Koji Aspergillus)', optTemp: 32, needO2: true }
      };
      const comboKey = `${s.substrate}_${s.microbe}`;
      const match = recipeMap[comboKey];
      const isMixed = s.pourAmount >= 50 && s.stirProgress >= 40;

      // Animasi tetesan inokulum saat botol dituang
      if (s.isPouringNow && s.pourAmount < 100 && Math.random() < 0.75) {
        s.drops.push({ x: s.bottleX, y: s.bottleY + 0.06, vy: 0.35 });
      }
      for (let i = s.drops.length - 1; i >= 0; i--) {
        s.drops[i].y += s.drops[i].vy * dt;
        if (s.drops[i].y > 0.42) s.drops.splice(i, 1);
      }

      const isDeadHeat = s.temp > 58;
      const isDormantCold = s.temp < 15;
      const cellState = isDeadHeat ? 'MATI (Denaturasi >58°C)' : isDormantCold ? 'DORMAN (<15°C)' : 'HIDUP & AKTIF';

      let rate = 0;
      if (isMixed && !isDeadHeat && !isDormantCold) {
        const tempScore = Math.exp(-Math.pow(s.temp - (match ? match.optTemp : 30), 2) / 240);
        const o2Score = match ? (s.aerobic === match.needO2 ? 1.0 : 0.25) : 0.3;
        rate = tempScore * o2Score * (match ? 15 : 3);
        s.progress = Math.min(100, s.progress + rate * dt);
      }

      s.cells.forEach(c => {
        c.alive = !isDeadHeat;
        if (!isDeadHeat) {
          const speed = isDormantCold ? 0.08 : Math.max(0.3, s.temp / 35);
          c.x += c.vx * dt * speed;
          c.y += c.vy * dt * speed;
          c.rot += dt * speed * 1.4;
          if (Math.abs(c.x) > 66) c.vx *= -1;
          if (Math.abs(c.y) > 66) c.vy *= -1;
        }
      });

      if (isMixed && rate > 2 && Math.random() < 0.6) {
        s.bubbles.push({ x: (Math.random() - 0.5) * 140, y: 75, r: 2 + Math.random() * 2.5, vy: 30 + Math.random() * 25 });
      }
      for (let i = s.bubbles.length - 1; i >= 0; i--) {
        s.bubbles[i].y -= s.bubbles[i].vy * dt;
        if (s.bubbles[i].y < -75) s.bubbles.splice(i, 1);
      }

      helpers.setMeters(
        'Tuang & Aduk', `${Math.round(s.pourAmount)}% | ${Math.round(s.stirProgress)}%`,
        'Viabilitas Mikroba', cellState,
        'Kematangan Produk', `${s.progress.toFixed(0)}%`,
        !isMixed ? 'Tuang & Aduk Mikroba' : (match && s.progress > 65 ? match.product : cellState)
      );
      helpers.pushChart(s.progress, isDeadHeat ? 0 : isDormantCold ? 15 : 85);

      helpers.setFeedback(
        match ? `Bioteknologi Pangan: ${match.product}` : 'Eksplorasi Pencampuran Substrat & Mikroorganisme',
        isDeadHeat
          ? `<b>Peringatan Suhu Tinggi (${s.temp}°C — Mikroba Mati):</b> Sel mikroba mengalami denaturasi protein (tampak merah pucat dan berhenti bergerak di mikroskop). Turunkan suhu inkubator ke 22–40°C!`
          : !isMixed
          ? `<b>Langkah Praktikum:</b> Arahkan tangan ke atas wadah di kamera lalu <b>cubit/miringkan jari</b> (atau seret botol dengan mouse) untuk menuangkan starter <b>${s.microbe}</b> (Tuang: ${Math.round(s.pourAmount)}%, Aduk: ${Math.round(s.stirProgress)}%).`
          : match
          ? `<b>Fermentasi Aktif (${match.product}):</b> Starter <b>${s.microbe}</b> telah tercampur merata pada substrat <b>${s.substrate}</b> dan menjalankan reaksi enzimatis menghasilkan produk bioteknologi konvensional.`
          : `<b>Catatan Praktikum:</b> Pasangan <b>${s.substrate} + ${s.microbe}</b> bukan resep standar. Coba pasangkan: <b>Kedelai + Rhizopus/Aspergillus</b>, <b>Singkong/Sari Buah + Ragi</b>, <b>Susu + Lactobacillus</b>, <b>Air Kelapa + Acetobacter</b>, atau <b>Kubis + Leuconostoc</b>.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const bx = w * 0.35, by = h * 0.44;
      const subColors = {
        kedelai: 'rgba(253, 224, 71, 0.32)',
        singkong: 'rgba(254, 240, 138, 0.35)',
        susu: 'rgba(248, 250, 252, 0.42)',
        air_kelapa: 'rgba(186, 230, 253, 0.28)',
        kubis: 'rgba(134, 239, 172, 0.32)',
        jus_anggur: 'rgba(192, 132, 252, 0.36)'
      };
      helpers.drawGlassVessel(ctx, bx, by, 176, 192, 0.70, subColors[s.substrate]);

      // Botol Starter Mikroba Interaktif (mengikuti tangan webcam / mouse)
      const botX = w * s.bottleX;
      const botY = h * s.bottleY;
      ctx.save();
      ctx.translate(botX, botY);
      ctx.rotate(s.isPouringNow ? 0.95 : 0.15);
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-14, -26, 28, 44, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-7, -34, 14, 8);
      ctx.restore();

      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 10px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`Starter ${s.microbe}`, botX, botY - 38);

      // Tetesan inokulum yang dituang
      s.drops.forEach(d => {
        ctx.fillStyle = '#34d399';
        ctx.beginPath(); ctx.arc(w * d.x, h * d.y, 4, 0, Math.PI * 2); ctx.fill();
      });

      // Butiran bahan pangan di wadah
      if (s.substrate === 'kedelai' || s.substrate === 'singkong' || s.substrate === 'kubis') {
        ctx.fillStyle = s.substrate === 'kubis' ? '#4ade80' : '#facc15';
        for (let i = 0; i < 16; i++) {
          const gx = bx - 56 + (i % 6) * 22;
          const gy = by + 46 - Math.floor(i / 6) * 21;
          ctx.beginPath(); ctx.ellipse(gx, gy, 8, 5, (i % 3) * 0.4, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (s.progress > 15) {
        ctx.fillStyle = s.microbe === 'rhizopus' ? `rgba(255,255,255,${s.progress / 120})` : 'rgba(52, 211, 153, 0.34)';
        ctx.fillRect(bx - 82, by - 40, 164, 15);
      }

      s.bubbles.forEach(b => {
        ctx.beginPath(); ctx.arc(bx + b.x, by + b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
      });

      ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 11px Segoe UI';
      ctx.fillText(`Wadah Fermentasi (${s.temp}°C)`, bx, by + 114);

      // KANAN: Lensa Mikroskop Viabilitas Mikroba
      const mx = w * 0.72, my = h * 0.43;
      helpers.drawMicroscopeLens(ctx, mx, my, 92, `Mikroskop 1000x (${s.microbe})`, () => {
        s.cells.forEach(c => {
          ctx.save();
          ctx.translate(mx + c.x, my + c.y);
          ctx.rotate(c.rot);
          const col = !c.alive ? '#f43f5e' : (s.temp < 15 ? '#94a3b8' : '#34d399');
          ctx.fillStyle = col; ctx.strokeStyle = col;
          if (s.microbe === 'saccharomyces') {
            ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
          } else if (s.microbe === 'rhizopus' || s.microbe === 'aspergillus') {
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(15, 0); ctx.moveTo(0, 0); ctx.lineTo(9, -11); ctx.stroke();
          } else {
            ctx.beginPath(); ctx.roundRect(-11, -3.5, 22, 7, 3.5); ctx.fill();
          }
          ctx.restore();
        });
      });
    }
  },

  // ==========================================================================
  // 2. BIOTEKNOLOGI MODERN: REKAYASA GENETIKA, KLONING & PCR ELEKTROFORESIS
  // ==========================================================================
  genetic_eng: {
    category: 'biotech',
    title: '🧬 Bioteknologi Modern (Plasmid, Kloning, Kultur & PCR)',
    state: {
      topic: 'plasmid', // 'plasmid' | 'tissue' | 'cloning' | 'pcr'
      step: 0
    },
    init(s) { s.step = 0; },
    onHand(s, hc) {
      // Gestur 1, 2, 3, 4 jari memilih tahapan bioteknologi modern secara langsung!
      if (hc.openFingers >= 1 && hc.openFingers <= 4) {
        s.step = hc.openFingers - 1;
      }
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Pilih Teknik Bioteknologi Modern</div>
        <div class="btn-row" style="margin-bottom:3px;">
          <button class="ui-btn ${s.topic === 'plasmid' ? 'active' : ''}" onclick="setModProp('topic','plasmid'); setModProp('step',0)">💉 DNA Rekombinan</button>
          <button class="ui-btn ${s.topic === 'tissue' ? 'active' : ''}" onclick="setModProp('topic','tissue'); setModProp('step',0)">🌱 Kultur Jaringan</button>
        </div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.topic === 'cloning' ? 'amber-active' : ''}" onclick="setModProp('topic','cloning'); setModProp('step',0)">🐑 Kloning Transfer Inti</button>
          <button class="ui-btn ${s.topic === 'pcr' ? 'green-active' : ''}" onclick="setModProp('topic','pcr'); setModProp('step',0)">🧬 PCR & Elektroforesis</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn green-active" onclick="setModProp('step', (${s.step} + 1) % 4)">⏭️ Tahap Berikutnya (${s.step + 1}/4)</button>
          <button class="ui-btn" onclick="setModProp('step', 0)">🔄 Awal</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const stagesMap = {
        plasmid: [
          '1. Isolasi Gen Insulin Manusia & Plasmid E. coli',
          '2. Pemotongan dengan Enzim Restriksi (EcoRI)',
          '3. Penyambungan (Ligasi) oleh Enzim DNA Ligase',
          '4. Transformasi ke E. coli & Sintesis Hormon Insulin'
        ],
        tissue: [
          '1. Pengambilan Eksplan Meristem & Sterilisasi',
          '2. Pembentukan Kalus (Induksi Auksin-Sitokinin)',
          '3. Organogenesis Tunas & Akar (Planlet)',
          '4. Aklimatisasi Bibit Unggul ke Media Tanah'
        ],
        cloning: [
          '1. Isolasi Sel Somatik Donor (2n) & Sel Telur Tanpa Inti',
          '2. Fusi Sel / Transfer Inti Somatik (SCNT) dengan Kejutan Listrik',
          '3. Pembelahan Zigot Rekonstruksi Menjadi Embrio (Blastokista)',
          '4. Implantasi ke Rahim Induk Betina & Lahir Klon Identik'
        ],
        pcr: [
          '1. Denaturasi DNA Untai Ganda (Suhu 95°C)',
          '2. Annealing / Penempelan Primer Spesifik (Suhu 55°C)',
          '3. Elongasi / Pemanjangan Untai oleh Taq Polimerase (72°C)',
          '4. Elektroforesis Gel Agarosa (Pemisahan Pita DNA)'
        ]
      };
      const label = stagesMap[s.topic][s.step];
      helpers.setMeters('Teknik Modern', s.topic.toUpperCase(), 'Tahap Aktif', `Langkah ${s.step + 1}/4`, 'Prinsip Utama', s.topic === 'cloning' ? 'Transfer Inti (2n)' : s.topic === 'pcr' ? 'Amplifikasi DNA' : 'Rekayasa Sel/Gen', label);
      helpers.pushChart((s.step + 1) * 25, s.step * 33);
      helpers.setFeedback(
        `Bioteknologi Modern — ${label}`,
        s.topic === 'cloning'
          ? `<b>Kloning Transfer Inti Sel Somatik (Domba Dolly):</b> Inti sel kelenjar susu donor (diploid 2n) dimasukkan ke dalam sel telur (ovum) yang telah dibuang intinya (enukleasi), dirangsang membelah menjadi embrio, lalu diimplantasikan ke induk pengganti sehingga menghasilkan individu yang 100% identik secara genetik dengan pendonor inti.`
          : s.topic === 'pcr'
          ? `<b>Polymerase Chain Reaction (PCR) & Sidik Jari DNA:</b> Siklus termal berulang (95°C Denaturasi → 55°C Annealing → 72°C Elongasi enzim <i>Taq Polymerase</i>) menggandakan segmen DNA secara eksponensial ($2^n$), lalu dipisahkan berdasarkan ukuran basa pada gel elektroforesis.`
          : s.topic === 'plasmid'
          ? `<b>Teknologi Plasmid Rekombinan:</b> Gen insulin manusia dan plasmid <i>E. coli</i> dipotong enzim <b>endonuklease restriksi</b> yang sama agar memiliki ujung lengket komplementer, disambung dengan <b>DNA ligase</b>, lalu dimasukkan ke bakteri untuk produksi massal insulin.`
          : `<b>Kultur Jaringan (Totipotensi Sel):</b> Potongan jaringan meristem (eksplan) ditumbuhkan pada media agar steril berisi hormon auksin & sitokinin membentuk kalus hingga planlet lengkap.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const cx = w * 0.5, cy = h * 0.42;
      ctx.textAlign = 'center';

      if (s.topic === 'plasmid') {
        if (s.step <= 2) {
          const dnaX = cx - 155;
          ctx.fillStyle = '#f43f5e'; ctx.font = 'bold 11px Segoe UI';
          ctx.fillText(s.step === 0 ? 'Kromosom Sel Pankreas' : 'Gen Insulin (Sticky Ends)', dnaX, cy - 82);
          for (let i = -3; i <= 3; i++) {
            const yy = cy + i * 16, wave = Math.sin(i * 0.7) * 18;
            ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(dnaX - 18 + wave, yy); ctx.lineTo(dnaX + 18 - wave, yy); ctx.stroke();
            ctx.fillStyle = i >= -1 && i <= 1 ? '#fbbf24' : '#94a3b8';
            ctx.beginPath(); ctx.arc(dnaX - 18 + wave, yy, 4.5, 0, Math.PI * 2); ctx.arc(dnaX + 18 - wave, yy, 4.5, 0, Math.PI * 2); ctx.fill();
          }
          if (s.step === 1) { ctx.fillStyle = '#38bdf8'; ctx.fillText('✂️ Enzim Restriksi (EcoRI)', dnaX, cy + 78); }
        }
        const px = s.step === 3 ? cx - 95 : cx + 35;
        const gap = s.step === 1 ? 0.52 : 0;
        ctx.lineWidth = 4; ctx.strokeStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(px, cy, 62, gap, Math.PI * 2 - gap); ctx.stroke();
        ctx.strokeStyle = '#0284c7';
        ctx.beginPath(); ctx.arc(px, cy, 52, gap, Math.PI * 2 - gap); ctx.stroke();

        if (s.step >= 2) {
          ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(px, cy, 62, -0.52, 0.52); ctx.stroke();
          ctx.fillStyle = '#34d399'; ctx.font = 'bold 11px Segoe UI';
          ctx.fillText(s.step === 2 ? '🔗 Disambung DNA Ligase' : 'Plasmid Rekombinan', px, cy - 82);
        } else {
          ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 11px Segoe UI';
          ctx.fillText('DNA Plasmid E. coli', px, cy - 82);
        }
        if (s.step === 3) {
          const bx = cx + 115;
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.roundRect(bx - 88, cy - 54, 176, 108, 54); ctx.stroke();
          ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 11px Segoe UI';
          ctx.fillText('E. coli Transgenik → 💊 Insulin', bx, cy + 4);
        }
      } else if (s.topic === 'cloning') {
        // Diagram Kloning Transfer Inti
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx - 110, cy, 42, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(cx - 110, cy, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 10.5px Segoe UI';
        ctx.fillText('Sel Somatik Donor (2n)', cx - 110, cy + 60);

        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx + 110, cy, 48, 0, Math.PI * 2); ctx.stroke();
        if (s.step >= 1) {
          ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(cx + 110, cy, 15, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(s.step === 0 ? 'Ovum Tanpa Inti (Enukleasi)' : s.step === 1 ? '⚡ Fusi Inti 2n ke Ovum' : s.step === 2 ? 'Embrio Blastokista (2n)' : '🐑 Klon Identik Donor!', cx + 110, cy + 66);
      } else if (s.topic === 'pcr') {
        if (s.step < 3) {
          const split = s.step === 0 ? 28 : 18;
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(cx - 140, cy - split); ctx.lineTo(cx + 140, cy - split); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx - 140, cy + split); ctx.lineTo(cx + 140, cy + split); ctx.stroke();
          if (s.step >= 1) {
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(cx - 130, cy - split + 5, 36, 6);
            ctx.fillRect(cx + 94, cy + split - 11, 36, 6);
          }
          if (s.step === 2) {
            ctx.strokeStyle = '#34d399'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(cx - 94, cy - split + 8); ctx.lineTo(cx + 135, cy - split + 8); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx + 94, cy + split - 8); ctx.lineTo(cx - 135, cy + split - 8); ctx.stroke();
          }
          ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Segoe UI';
          ctx.fillText(['Suhu 95°C: Ikatan Hidrogen Putus', 'Suhu 55°C: Primer Menempel', 'Suhu 72°C: Taq Polimerase Menyalin DNA'][s.step], cx, cy + 68);
        } else {
          // Gel Elektroforesis
          ctx.fillStyle = 'rgba(30, 41, 59, 0.9)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
          ctx.fillRect(cx - 130, cy - 82, 260, 160); ctx.strokeRect(cx - 130, cy - 82, 260, 160);
          const lanes = ['Marker', 'Tersangka A', 'Bukti TKP', 'Tersangka B'];
          lanes.forEach((ln, i) => {
            const lx = cx - 95 + i * 62;
            ctx.fillStyle = '#94a3b8'; ctx.font = '10px Segoe UI'; ctx.fillText(ln, lx, cy - 66);
            ctx.fillStyle = '#34d399';
            ctx.fillRect(lx - 14, cy - 35 + (i % 2) * 18, 28, 5);
            if (i === 1 || i === 2) {
              ctx.fillStyle = '#fbbf24';
              ctx.fillRect(lx - 14, cy + 12, 28, 6);
              ctx.fillRect(lx - 14, cy + 42, 28, 6);
            }
          });
        }
      } else {
        helpers.drawGlassVessel(ctx, cx, cy, 130, 180, 0.3, 'rgba(56, 189, 248, 0.25)');
        ctx.fillStyle = '#34d399'; ctx.font = 'bold 12px Segoe UI';
        if (s.step === 0) { ctx.beginPath(); ctx.arc(cx, cy + 28, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillText('Eksplan Meristem Steril', cx, cy + 112); }
        else if (s.step === 1) { ctx.beginPath(); ctx.arc(cx, cy + 24, 21, 0, Math.PI * 2); ctx.fill(); ctx.fillText('Kalus (Massa Sel)', cx, cy + 112); }
        else {
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(cx, cy + 30); ctx.lineTo(cx, cy - 24); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(cx - 16, cy - 14, 15, 7, -0.4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(cx + 16, cy - 19, 15, 7, 0.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillText(s.step === 2 ? 'Planlet Lengkap' : 'Siap Aklimatisasi', cx, cy + 112);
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
    state: { lampDist: 20, nahco3: 2.0, spectrum: 'white', o2Volume: 0, bubbles: [] },
    init(s) { s.o2Volume = 0; s.bubbles = []; },
    onPointer(s, x, y, w, h) {
      const beakerX = w * 0.58;
      if (x < beakerX - 60 && y > 80 && y < h - 160) {
        const distPx = Math.max(80, Math.min(340, beakerX - x));
        s.lampDist = Math.round(10 + ((distPx - 80) / 260) * 50);
      }
    },
    onHand(s, hc) {
      if (hc.isPinching) {
        s.lampDist = Math.round(10 + Math.min(1, Math.max(0, 0.65 - hc.normX) * 2) * 50);
      }
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Variabel Fotosintesis</div>
        <div class="control-label"><span>Jarak Lampu (Geser Lampu / Tangan)</span><span class="val-tag">${s.lampDist} cm</span></div>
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
        s.bubbles[i].y -= s.bubbles[i].vy * dt;
        if (s.bubbles[i].y < -118 + s.o2Volume * 6) s.bubbles.splice(i, 1);
      }

      helpers.setMeters('Intensitas & CO₂', `${(lightIntensity * 100).toFixed(0)}% | ${s.nahco3.toFixed(1)}g`, 'Laju Gelembung O₂', `${rate.toFixed(0)} /mnt`, 'Gas O₂ Terkumpul', `${s.o2Volume.toFixed(2)} mL`, s.spectrum === 'green' ? 'Cahaya Hijau Dipantulkan' : 'Fotolisis Air Aktif');
      helpers.pushChart(rate, s.o2Volume * 10);
      helpers.setFeedback(
        'Percobaan Ingenhousz: 6CO₂ + 6H₂O + Cahaya → C₆H₁₂O₆ + 6O₂↑',
        s.spectrum === 'green'
          ? `<b>Spektrum Hijau:</b> Klorofil memantulkan cahaya hijau sehingga fotolisis air berlangsung sangat lambat.`
          : `<b>Asal Gas O₂:</b> Gelembung gas oksigen dihasilkan dari <b>fotolisis air (2H₂O → 4H⁺ + 4e⁻ + O₂↑)</b> pada reaksi terang di grana kloroplas.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const bx = w * 0.58, by = h * 0.44;
      const distPx = 80 + ((s.lampDist - 10) / 50) * 260;
      const lampX = bx - distPx, lampY = by - 20;
      const beamColors = { white: 'rgba(254, 249, 195, 0.18)', red: 'rgba(244, 63, 94, 0.22)', blue: 'rgba(56, 189, 248, 0.22)', green: 'rgba(52, 211, 153, 0.18)' };
      ctx.fillStyle = beamColors[s.spectrum];
      ctx.beginPath(); ctx.moveTo(lampX + 25, lampY - 18); ctx.lineTo(bx + 85, by - 90); ctx.lineTo(bx + 85, by + 90); ctx.lineTo(lampX + 25, lampY + 18); ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(lampX - 25, lampY - 24, 52, 48, 8); ctx.fill();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 10px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText(`💡 ${s.lampDist}cm`, lampX, lampY + 38);

      helpers.drawGlassVessel(ctx, bx, by, 175, 190, 0.85, 'rgba(56, 189, 248, 0.18)');
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(bx + k * 11, by + 80); ctx.quadraticCurveTo(bx + k * 14, by + 48, bx + k * 6, by + 26); ctx.stroke(); }

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx - 50, by + 78); ctx.lineTo(bx - 12, by + 8); ctx.lineTo(bx - 12, by - 120); ctx.arc(bx, by - 120, 12, Math.PI, 0); ctx.lineTo(bx + 12, by + 8); ctx.lineTo(bx + 50, by + 78); ctx.stroke();

      const gasH = s.o2Volume * 6;
      if (gasH > 1) { ctx.fillStyle = 'rgba(251, 191, 36, 0.35)'; ctx.fillRect(bx - 11, by - 120, 22, gasH); }
      s.bubbles.forEach(b => { ctx.beginPath(); ctx.arc(bx + b.xOff, by + b.y, 3, 0, Math.PI * 2); ctx.fillStyle = '#fde047'; ctx.fill(); });
    }
  },

  // ==========================================================================
  // 4. UJI AKTIVITAS ENZIM KATALASE (EKSTRAK HATI + H2O2 + BARA API)
  // ==========================================================================
  enzyme: {
    category: 'biotech',
    title: '🧪 Uji Enzim Katalase (Hati + H₂O₂ + Bara Api)',
    state: { temp: 37, reagent: 'neutral', emberTest: false, foamHeight: 0, bubbles: [] },
    init(s) { s.foamHeight = 0; s.bubbles = []; s.emberTest = false; },
    onHand(s, hc) {
      if (hc.isPinching) s.emberTest = true;
      else if (hc.openFingers >= 4) s.emberTest = false;
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Kondisi Uji Enzim Katalase</div>
        <div class="control-label"><span>Suhu Perlakuan Ekstrak Hati</span><span class="val-tag">${s.temp}°C</span></div>
        <input type="range" min="5" max="85" value="${s.temp}" oninput="setModProp('temp', +this.value)">
        <div class="section-title" style="margin-top:4px;">Variasi pH Larutan</div>
        <div class="btn-row" style="margin-bottom:5px;">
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
      s.foamHeight += (activity * 85 - s.foamHeight) * dt * 2.2;

      if (activity > 0.08 && Math.random() < activity * 0.9) {
        s.bubbles.push({ x: (Math.random() - 0.5) * 44, y: 72, r: Math.random() * 4 + 2, vy: 45 + Math.random() * 40 });
      }
      for (let i = s.bubbles.length - 1; i >= 0; i--) {
        s.bubbles[i].y -= s.bubbles[i].vy * dt;
        if (s.bubbles[i].y < 52 - s.foamHeight) s.bubbles.splice(i, 1);
      }

      const emberStatus = !s.emberTest ? 'Belum Diuji' : activity > 0.6 ? '🔥 MENYALA TERANG (Banyak O₂!)' : activity > 0.1 ? '✨ Redup (O₂ Sedikit)' : '💨 PADAM (Tidak Ada O₂)';
      helpers.setMeters('Suhu & pH', `${s.temp}°C | ${s.reagent === 'acid' ? 'Asam' : s.reagent === 'base' ? 'Basa' : 'Netral'}`, 'Tinggi Buih O₂', `${(s.foamHeight / 10).toFixed(1)} cm`, 'Reaksi Bara Api', emberStatus, s.temp > 60 ? 'Enzim Denaturasi' : (activity > 0.6 ? 'Katalisis Optimal' : 'Enzim Terhambat'));
      helpers.pushChart(activity * 100, s.foamHeight);

      let titleTxt = 'Mekanisme Enzim Katalase: 2H₂O₂ → 2H₂O + O₂↑';
      let descTxt = '';
      if (s.emberTest) {
        titleTxt = `Hasil Uji Nyala Bara Api: ${emberStatus}`;
        descTxt = activity > 0.6
          ? `<b>Mengapa Bara Api Menyala Terang?</b> Pada suhu optimal (<b>${s.temp}°C</b>) dan pH netral, enzim katalase menguraikan H₂O₂ menjadi air dan <b>gas oksigen (O₂) murni dalam jumlah melimpah</b> sehingga bara api menyala terang!`
          : s.temp > 60
          ? `<b>Mengapa Bara Api Padam (${s.temp}°C)?</b> Suhu >60°C merusak struktur tersier enzim (<b>denaturasi protein</b>) sehingga H₂O₂ tidak terurai dan tidak ada gas O₂ untuk menyalakan bara api.`
          : `<b>Mengapa Bara Api Redup?</b> ${s.reagent !== 'neutral' ? 'Perubahan pH ekstrem mengganggu ikatan ionik sisi aktif enzim' : 'Suhu dingin menurunkan energi kinetik tumbukan enzim-substrat'} sehingga produksi gas O₂ sangat sedikit.`;
      } else {
        descTxt = s.temp > 60
          ? `<b>Denaturasi Suhu Tinggi (${s.temp}°C):</b> Struktur sisi aktif enzim katalase rusak permanen sehingga gelembung gas O₂ berhenti terbentuk.`
          : s.reagent !== 'neutral'
          ? `<b>Pengaruh Perubahan pH:</b> Ion H⁺/OH⁻ berlebih mengubah muatan sisi aktif katalase sehingga laju penguraian H₂O₂ menurun drastis.`
          : `<b>Katalisis Optimal (${s.temp}°C, pH Netral):</b> Enzim katalase di peroksisom hati menguraikan H₂O₂ menjadi H₂O dan gelembung gas O₂. Klik tombol <b>"Masukkan Bara Api"</b> (atau cubit jari di kamera) untuk membuktikan keberadaan gas O₂!`;
      }
      helpers.setFeedback(titleTxt, descTxt);
    },
    draw(ctx, w, h, s, helpers) {
      const tx = w * 0.5, ty = h * 0.43;
      helpers.drawGlassVessel(ctx, tx, ty, 64, 215, 0.25, 'rgba(185, 28, 28, 0.55)');
      if (s.foamHeight > 1) {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.82)';
        ctx.beginPath(); ctx.roundRect(tx - 29, ty + 52 - s.foamHeight, 58, s.foamHeight, 6); ctx.fill();
      }
      s.bubbles.forEach(b => { ctx.beginPath(); ctx.arc(tx + b.x, ty + b.y, b.r, 0, Math.PI * 2); ctx.strokeStyle = '#ffffff'; ctx.stroke(); });
      if (s.emberTest) {
        ctx.strokeStyle = '#b45309'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(tx + 38, ty - 140); ctx.lineTo(tx, ty - 34); ctx.stroke();
        const glow = s.foamHeight > 45 ? 24 : (s.foamHeight > 10 ? 10 : 4);
        const grad = ctx.createRadialGradient(tx, ty - 34, 1, tx, ty - 34, glow);
        grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.45, s.foamHeight > 45 ? '#fbbf24' : '#94a3b8'); grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(tx, ty - 34, glow, 0, Math.PI * 2); ctx.fill();
      }
    }
  },

  // ==========================================================================
  // 5. ANATOMI 3D VIRUS, BAKTERI & JAMUR (3 DIVISI) — KONTROL GESTUR TANGAN
  // ==========================================================================
  micro_anatomy: {
    category: 'micro',
    title: '🖐️ Anatomi 3D Virus, Bakteri & Jamur (Gestur Tangan)',
    state: {
      specimen: 'virus_t4',
      rotX: 0.15,
      rotY: 0.25,
      zoom: 1.0,
      explode: 0.0,
      selectedPart: 0,
      handModeInfo: 'Gerakkan tangan/mouse untuk memutar; Cubit/Buka jari untuk Zoom & Bedah Organel'
    },
    init(s) { s.rotX = 0.15; s.rotY = 0.25; s.zoom = 1.0; s.explode = 0.0; s.selectedPart = 0; },
    onPointer(s, x, y, w, h) {
      s.rotY = ((x / w) - 0.5) * Math.PI * 2;
      s.rotX = ((y / h) - 0.5) * Math.PI;
    },
    onHand(s, hc) {
      s.rotY = (hc.normX - 0.5) * Math.PI * 2.2;
      s.rotX = (hc.normY - 0.5) * Math.PI * 1.4;
      if (hc.isPinching) {
        s.zoom = Math.min(1.48, s.zoom + 0.03);
        s.explode = Math.min(1.0, s.explode + 0.05);
        s.handModeInfo = '🤏 Gestur Cubit: Zoom In & Bedah Lapisan Struktur';
      } else if (hc.openFingers === 1) {
        s.selectedPart = 0; s.explode = Math.max(0.35, s.explode);
        s.handModeInfo = '☝️ Gestur 1 Jari: Sorot Struktur Utama (Bagian 1)';
      } else if (hc.openFingers === 2) {
        s.selectedPart = 1; s.explode = Math.max(0.45, s.explode);
        s.handModeInfo = '✌️ Gestur 2 Jari: Sorot Struktur Tengah (Bagian 2)';
      } else if (hc.openFingers === 3) {
        s.selectedPart = 2; s.explode = Math.max(0.55, s.explode);
        s.handModeInfo = '🤟 Gestur 3 Jari: Sorot Struktur Dalam (Bagian 3)';
      } else if (hc.openFingers >= 4) {
        s.zoom = Math.max(0.88, s.zoom - 0.03);
        s.explode = Math.max(0.0, s.explode - 0.05);
        s.handModeInfo = '🖐️ Gestur Tangan Terbuka: Tampilan Utuh & Putar Bebas';
      }
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Pilih Spesimen Mikroorganisme</div>
        <div class="btn-row" style="margin-bottom:3px;">
          <button class="ui-btn ${s.specimen === 'virus_t4' ? 'active' : ''}" onclick="setModProp('specimen','virus_t4')">🦠 Bakteriofag T4</button>
          <button class="ui-btn ${s.specimen === 'virus_covid' ? 'danger-active' : ''}" onclick="setModProp('specimen','virus_covid')">🧬 Virus Bersampul</button>
        </div>
        <div class="btn-row" style="margin-bottom:3px;">
          <button class="ui-btn ${s.specimen === 'bacteria_ecoli' ? 'green-active' : ''}" onclick="setModProp('specimen','bacteria_ecoli')">🧫 Bakteri (E. coli)</button>
          <button class="ui-btn ${s.specimen === 'fungi_rhizopus' ? 'amber-active' : ''}" onclick="setModProp('specimen','fungi_rhizopus')">🍄 Zygomycota</button>
        </div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.specimen === 'fungi_ascomycota' ? 'amber-active' : ''}" onclick="setModProp('specimen','fungi_ascomycota')">🧪 Ascomycota</button>
          <button class="ui-btn ${s.specimen === 'fungi_basidiomycota' ? 'amber-active' : ''}" onclick="setModProp('specimen','fungi_basidiomycota')">🍄 Basidiomycota</button>
        </div>
        <div class="control-label"><span>Perbesaran (Zoom / Cubit)</span><span class="val-tag">${Math.round(s.zoom * 100)}%</span></div>
        <input type="range" min="0.75" max="1.5" step="0.05" value="${s.zoom}" oninput="setModProp('zoom', +this.value)">
        <div class="control-label"><span>Bedah Struktur (Explode)</span><span class="val-tag">${Math.round(s.explode * 100)}%</span></div>
        <input type="range" min="0" max="1" step="0.05" value="${s.explode}" oninput="setModProp('explode', +this.value)">
        <div class="btn-row">
          <button class="ui-btn ${s.selectedPart === 0 ? 'active' : ''}" onclick="setModProp('selectedPart',0)">☝️ Bagian 1</button>
          <button class="ui-btn ${s.selectedPart === 1 ? 'active' : ''}" onclick="setModProp('selectedPart',1)">✌️ Bagian 2</button>
          <button class="ui-btn ${s.selectedPart === 2 ? 'active' : ''}" onclick="setModProp('selectedPart',2)">🤟 Bagian 3</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const specs = {
        virus_t4: { name: 'Bakteriofag T4 (Virus Kompleks)', parts: [['1. Kepala Ikosahedral & DNA', 'Kapsid protein polihedral melindungi materi genetik DNA untai ganda.'], ['2. Selubung Ekor Kontraktil', 'Berkontraksi menyuntikkan DNA virus menembus dinding sel bakteri.'], ['3. Lempeng Dasar & Serabut Ekor', 'Mengenali reseptor spesifik pada permukaan dinding sel E. coli.']] },
        virus_covid: { name: 'Virus Bersampul (Coronavirus / HIV)', parts: [['1. Glikoprotein Spike (Paku)', 'Berikatan dengan reseptor membran sel inang untuk memulai infeksi.'], ['2. Amplop Lipid & Kapsid', 'Membran fosfolipid lapis ganda membungkus kapsid pelindung.'], ['3. Materi Genetik RNA + Enzim', 'Untai RNA dan enzim polimerase untuk replikasi di dalam sel inang.']] },
        bacteria_ecoli: { name: 'Sel Bakteri Prokariotik (E. coli)', parts: [['1. Kapsul, Peptidoglikan & Flagela', 'Pelindung luar dari fagositosis, pembentuk sel, dan alat gerak flagela.'], ['2. Membran Plasma & Ribosom 70S', 'Tempat respirasi seluler (mesosom) dan sintesis protein ribosom 70S.'], ['3. Nukleoid (DNA Sirkuler) & Plasmid', 'Kromosom utama tanpa membran inti serta DNA cincin kecil plasmid.']] },
        fungi_rhizopus: { name: 'Jamur Zygomycota (Rhizopus oryzae)', parts: [['1. Sporangium & Sporangiospora', 'Kotak spora bulat penghasil ribuan spora aseksual haploid.'], ['2. Sporangiofor (Hifa Senositik)', 'Hifa tidak bersekat berdinding zat kitin dengan banyak inti sel.'], ['3. Rizoid & Stolon', 'Hifa penyerap nutrisi dari substrat organik melalui enzim ekstraseluler.']] },
        fungi_ascomycota: { name: 'Jamur Ascomycota (Penicillium notatum)', parts: [['1. Konidiospora (Rantai Spora)', 'Spora aseksual berderet seperti untaian mutiara di ujung fialid.'], ['2. Konidiofor, Metula & Fialid', 'Tangkai bercabang menyerupai kuas (penicillus) pembawa konidia.'], ['3. Hifa Bersepta (Bersekat)', 'Hifa dengan sekat melintang (septum) berpori yang memisahkan sel hifa.']] },
        fungi_basidiomycota: { name: 'Jamur Basidiomycota (Volvariella volvacea)', parts: [['1. Tudung (Pileus) & Lamela', 'Bilah-bilah lamela di bawah tudung tempat basidium membentuk basidiospora.'], ['2. Tangkai (Stipe) & Annulus', 'Penopang tubuh buah basidiokarp tersusun atas hifa dikariotik (n+n).'], ['3. Volva & Miselium Substrat', 'Cawan dasar sisa selubung universal serta jaringan hifa di media tumbuh.']] }
      };
      const cur = specs[s.specimen], activePart = cur.parts[s.selectedPart];
      helpers.setMeters('Spesimen Aktif', cur.name, 'Fokus Bagian', activePart[0], 'Rotasi & Zoom', `${Math.round((s.rotY * 180) / Math.PI)}° | ${Math.round(s.zoom * 100)}%`, s.handModeInfo.slice(0, 26));
      helpers.pushChart(s.zoom * 65, s.explode * 100);
      helpers.setFeedback(`${cur.name} — ${activePart[0]}`, `<b>Fungsi Struktur:</b> ${activePart[1]} <br><i>(${s.handModeInfo})</i>`);
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.41;
      const tiltX = Math.sin(s.rotX) * 28, spinY = Math.cos(s.rotY), sideY = Math.sin(s.rotY), ex = s.explode * 42;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(s.zoom, s.zoom);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 145, 42 + Math.abs(tiltX) * 0.6, sideY * 0.25, 0, Math.PI * 2); ctx.stroke();

      if (s.specimen === 'virus_t4') {
        const headY = -58 - ex * 0.8, baseY = 54 + ex * 0.8;
        ctx.save(); ctx.translate(sideY * 10, headY + tiltX * 0.3);
        const hw = 36 * (0.85 + Math.abs(spinY) * 0.2);
        ctx.fillStyle = s.selectedPart === 0 ? '#7c3aed' : '#312e81'; ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#c084fc'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(hw, -20); ctx.lineTo(hw, 20); ctx.lineTo(0, 42); ctx.lineTo(-hw, 20); ctx.lineTo(-hw, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5; ctx.beginPath();
        for (let i = -14; i <= 14; i += 2) { const dx = Math.sin(i * 0.45 + s.rotY * 2) * 14; if (i === -14) ctx.moveTo(dx, i); else ctx.lineTo(dx, i); }
        ctx.stroke(); ctx.restore();

        for (let r = -3; r <= 3; r++) {
          ctx.fillStyle = s.selectedPart === 1 ? '#38bdf8' : '#4f46e5'; ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#a5b4fc'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(0, 8 + r * 8, 13, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.save(); ctx.translate(-sideY * 8, baseY - tiltX * 0.2);
        ctx.fillStyle = s.selectedPart === 2 ? '#34d399' : '#7c3aed'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#c4b5fd'; ctx.lineWidth = 2.5;
        [-1, 1].forEach(dir => [0, 1, 2].forEach(idx => {
          ctx.beginPath(); ctx.moveTo(dir * 12, 0); ctx.lineTo(dir * (34 + idx * 10), -10 + idx * 4); ctx.lineTo(dir * (48 + idx * 14), 36 + idx * 5); ctx.stroke();
        }));
        ctx.restore();
      } else if (s.specimen === 'virus_covid') {
        const rad = 64 + ex * 18;
        ctx.fillStyle = 'rgba(244, 63, 94, 0.35)'; ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#fb7185'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2 + s.rotY;
          ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#fda4af'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad); ctx.lineTo(Math.cos(ang) * (rad + 20), Math.sin(ang) * (rad + 20)); ctx.stroke();
          ctx.fillStyle = s.selectedPart === 0 ? '#fbbf24' : '#f43f5e'; ctx.beginPath(); ctx.arc(Math.cos(ang) * (rad + 20), Math.sin(ang) * (rad + 20), 6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'; ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#38bdf8'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3; ctx.beginPath();
        for (let t = -22; t <= 22; t += 2) { const rx = Math.sin(t * 0.35 + s.rotY * 2) * 18; if (t === -22) ctx.moveTo(rx, t); else ctx.lineTo(rx, t); }
        ctx.stroke();
      } else if (s.specimen === 'bacteria_ecoli') {
        const bw = 210, bh = 96;
        ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#34d399'; ctx.lineWidth = 3;
        [-22, 0, 22].forEach((fy, idx) => {
          ctx.beginPath(); ctx.moveTo(-bw / 2 - ex * 0.4, fy);
          for (let fx = 0; fx <= 85; fx += 5) ctx.lineTo(-bw / 2 - ex * 0.4 - fx, fy + Math.sin(fx * 0.12 + s.rotY * 3 + idx) * 11);
          ctx.stroke();
        });
        ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#10b981'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(-bw / 2 - ex * 0.3, -bh / 2 - ex * 0.2, bw + ex * 0.6, bh + ex * 0.4, 52); ctx.stroke();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)'; ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-bw / 2 + 8, -bh / 2 + 8, bw - 16, bh - 16, 44); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#f43f5e'; ctx.lineWidth = 3; ctx.beginPath();
        for (let a = 0; a < Math.PI * 6; a += 0.25) {
          const nx = -22 + Math.cos(a + s.rotY) * (24 + Math.sin(a * 2) * 8), ny = Math.sin(a * 1.3) * 18;
          if (a === 0) ctx.moveTo(nx, ny); else ctx.lineTo(nx, ny);
        }
        ctx.stroke();
        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#38bdf8'; ctx.beginPath(); ctx.arc(54, 0, 14, 0, Math.PI * 2); ctx.stroke();
      } else if (s.specimen === 'fungi_ascomycota') {
        const topY = -52 - ex * 0.6, botY = 66 + ex * 0.5;
        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#38bdf8'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(-110, botY - 12); ctx.lineTo(110, botY - 12); ctx.stroke();
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.5;
        for (let sx = -80; sx <= 80; sx += 40) { ctx.beginPath(); ctx.moveTo(sx, botY - 17); ctx.lineTo(sx, botY - 7); ctx.stroke(); }
        ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#cbd5e1'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0, botY - 12); ctx.lineTo(sideY * 10, topY + 38); ctx.stroke();
        [-28, -10, 10, 28].forEach(bx => {
          const tipX = bx + sideY * 14, tipY = topY + 6;
          ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(sideY * 10, topY + 38); ctx.lineTo(tipX, tipY); ctx.stroke();
          for (let k = 0; k < 5; k++) {
            ctx.fillStyle = s.selectedPart === 0 ? '#fbbf24' : '#34d399';
            ctx.beginPath(); ctx.arc(tipX + Math.sin(k * 0.5 + s.rotY * 2) * 3, tipY - 8 - k * (10 + ex * 0.25), 4.2, 0, Math.PI * 2); ctx.fill();
          }
        });
      } else if (s.specimen === 'fungi_basidiomycota') {
        const capY = -36 - ex * 0.85, stipeTop = -28, botY = 66 + ex * 0.6;
        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#94a3b8'; ctx.lineWidth = 2.2;
        for (let m = -3; m <= 3; m++) { ctx.beginPath(); ctx.moveTo(0, botY); ctx.quadraticCurveTo(m * 24, botY + 14, m * 42 + sideY * 8, botY + 26); ctx.stroke(); }
        ctx.fillStyle = s.selectedPart === 2 ? '#fbbf24' : '#cbd5e1'; ctx.beginPath(); ctx.arc(0, botY - 4, 22, 0, Math.PI, false); ctx.fill();
        ctx.fillStyle = s.selectedPart === 1 ? '#fde68a' : '#f8fafc'; ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#94a3b8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-13 + sideY * 4, stipeTop, 26, botY - stipeTop - 4, 6); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = s.selectedPart === 1 ? '#f59e0b' : '#cbd5e1'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(sideY * 4, stipeTop + 34, 21, 5, 0, 0, Math.PI * 2); ctx.stroke();
        const cxCap = sideY * 8;
        ctx.fillStyle = s.selectedPart === 0 ? '#f97316' : '#c2410c'; ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#fdba74'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(cxCap, capY, 82, 42, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#451a03'; ctx.beginPath(); ctx.ellipse(cxCap, capY, 80, 12 + Math.abs(tiltX) * 0.25, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        const topY = -68 - ex * 0.7, botY = 62 + ex * 0.6;
        ctx.strokeStyle = s.selectedPart === 2 ? '#fbbf24' : '#d97706'; ctx.lineWidth = 3;
        for (let r = -3; r <= 3; r++) { ctx.beginPath(); ctx.moveTo(0, botY - 12); ctx.quadraticCurveTo(r * 18, botY + 12, r * 34 + sideY * 10, botY + 34); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(-125, botY - 12); ctx.lineTo(125, botY - 12); ctx.stroke();
        ctx.strokeStyle = s.selectedPart === 1 ? '#fbbf24' : '#e2e8f0'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(0, botY - 12); ctx.lineTo(sideY * 14, topY + 24); ctx.stroke();
        const sx = sideY * 14, sy = topY;
        ctx.fillStyle = s.selectedPart === 0 ? '#9333ea' : '#475569'; ctx.strokeStyle = s.selectedPart === 0 ? '#fbbf24' : '#94a3b8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx, sy, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        for (let i = 0; i < 14; i++) {
          const ang = (i / 14) * Math.PI * 2 + s.rotY, dist = 12 + ex * 0.9 + (i % 3) * 6;
          ctx.beginPath(); ctx.arc(sx + Math.cos(ang) * dist, sy + Math.sin(ang) * dist, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }
  },

  // ==========================================================================
  // 6. REPLIKASI VIRUS: SIKLUS LITIK & LISOGENIK (DETAIL ASAM NUKLEAT & PENETRASI)
  // ==========================================================================
  virus: {
    category: 'micro',
    title: '🦠 Replikasi Virus Bakteriofag T4 (Litik & Lisogenik)',
    state: {
      cycle: 'lytic',
      phaseProgress: 0,
      virions: 1,
      bacteriaAlive: 100,
      manualStage: -1
    },
    init(s) {
      s.phaseProgress = 0;
      s.virions = 1;
      s.bacteriaAlive = 100;
      s.manualStage = -1;
    },
    renderControls(s) {
      const stageNames = s.cycle === 'lytic'
        ? ['1. Adsorpsi', '2. Penetrasi DNA', '3. Sintesis & Replikasi', '4. Perakitan', '5. Lisis Sel']
        : ['1. Adsorpsi', '2. Penetrasi DNA', '3. Integrasi Profag', '4. Pembelahan Sel', '5. Pewarisan Profag'];
      const curIdx = s.manualStage >= 0 ? s.manualStage : Math.floor(s.phaseProgress / 20);
      return `
        <div class="section-title">3. Jalur Replikasi Bakteriofag T4</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.cycle === 'lytic' ? 'danger-active' : ''}" onclick="setModProp('cycle','lytic'); setModProp('phaseProgress',0); setModProp('manualStage',-1)">💥 Siklus Litik (Virulen)</button>
          <button class="ui-btn ${s.cycle === 'lysogenic' ? 'active' : ''}" onclick="setModProp('cycle','lysogenic'); setModProp('phaseProgress',0); setModProp('manualStage',-1)">🧬 Siklus Lisogenik (Profag)</button>
        </div>
        <div class="section-title">Pilih Tahap Spesifik (atau Otomatis)</div>
        <div class="btn-row" style="margin-bottom:4px;">
          ${stageNames.map((nm, i) => `<button class="ui-btn ${curIdx === i ? 'green-active' : ''}" onclick="setModProp('manualStage',${i}); setModProp('phaseProgress',${i * 20 + 10})">${nm}</button>`).join('')}
        </div>
        <div class="btn-row">
          <button class="ui-btn ${s.manualStage === -1 ? 'active' : ''}" onclick="setModProp('manualStage',-1)">▶️ Putar Otomatis</button>
          <button class="ui-btn amber-active" onclick="setModProp('cycle','lytic'); setModProp('manualStage',2); setModProp('phaseProgress',45)">☀️ Induksi UV (Profag → Litik)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      if (s.manualStage >= 0) {
        const base = s.manualStage * 20;
        s.phaseProgress = base + ((s.phaseProgress - base + dt * 12) % 19.5);
      } else {
        s.phaseProgress = (s.phaseProgress + dt * 7.2) % 100;
      }

      const stageIdx = s.manualStage >= 0 ? s.manualStage : Math.floor(s.phaseProgress / 20);
      const lyticTitles = [
        '1. Adsorpsi (Pengenalan Reseptor Dinding Sel)',
        '2. Penetrasi (Kontraksi Selubung Ekor & Injeksi Asam Nukleat DNA)',
        '3. Sintesis & Eklifase (Replikasi DNA Virus & Sintesis Kapsid)',
        '4. Perakitan / Maturasi (Pengemasan DNA ke Kepala Kapsid)',
        '5. Lisis (Enzim Lisozim Merobek Dinding Sel & Pelepasan Virion)'
      ];
      const lysoTitles = [
        '1. Adsorpsi (Penempelan Serabut Ekor pada Reseptor E. coli)',
        '2. Penetrasi (Penyuntikan Asam Nukleat DNA Virus ke Sitoplasma)',
        '3. Penggabungan / Integrasi (DNA Virus Menyisip Membentuk Profag)',
        '4. Pembelahan Biner (Kromosom + Profag Tereplikasi Bersama)',
        '5. Pewarisan Profag (Terbentuk Sel Anak Berisi Profag)'
      ];

      if (s.cycle === 'lytic') {
        s.virions = stageIdx >= 3 ? Math.round(((s.phaseProgress - 60) / 40) * 140) + 12 : (stageIdx === 2 ? 0 : 1);
        s.bacteriaAlive = stageIdx === 4 ? 0 : 100;
      } else {
        s.virions = 0;
        s.bacteriaAlive = 100;
      }

      const dnaLoc = stageIdx === 0
        ? 'Di Dalam Kepala Kapsid'
        : stageIdx === 1
        ? 'Mengalir Masuk via Jarum Inti Ekor'
        : s.cycle === 'lytic'
        ? (stageIdx === 2 ? 'Replikasi Masif & Hidrolisis DNA Inang' : 'Terkemas di Dalam Virion Baru')
        : 'Terintegrasi sebagai Profag';

      helpers.setMeters(
        'Jalur Replikasi', s.cycle === 'lytic' ? 'Siklus Litik' : 'Siklus Lisogenik',
        'Posisi Asam Nukleat', dnaLoc,
        'Virion Terbentuk', s.cycle === 'lytic' ? `${s.virions} partikel` : '0 (Dormansi Profag)',
        s.cycle === 'lytic' && stageIdx === 4 ? 'SEL BAKTERI LISIS!' : 'Sel Inang E. coli'
      );
      helpers.pushChart(s.bacteriaAlive, Math.min(100, s.virions * 0.7));

      const lyticDesc = [
        '<b>Tahap Adsorpsi:</b> Ujung serabut ekor (<i>tail fibers</i>) dan pin lempeng dasar bakteriofag T4 mengenali serta mengikat reseptor lipopolisakarida spesifik pada permukaan dinding sel <i>Escherichia coli</i>.',
        '<b>Tahap Penetrasi (Injeksi Asam Nukleat):</b> Selubung ekor kontraktil memendek seperti pegas dan mendorong tabung inti ekor berongga (<i>tail tube</i>) menembus lapisan peptidoglikan dan membran plasma. Untai <b>DNA virus (asam nukleat)</b> disuntikkan masuk ke sitoplasma sementara kapsid kosong tertinggal di luar sel.',
        '<b>Tahap Sintesis (Fase Eklifase):</b> DNA virus mengambil alih mesin ribosom dan enzim bakteri, menghancurkan kromosom bakteri, menggandakan puluhan salinan <b>DNA virus</b>, serta mensintesis protein kapsid, leher, dan serabut ekor.',
        '<b>Tahap Perakitan (Maturasi):</b> Protein kapsid dirakit membentuk kepala ikosahedral, selubung ekor, dan serabut ekor, kemudian setiap untai <b>asam nukleat DNA virus</b> dikemas rapat ke dalam kepala kapsid.',
        '<b>Tahap Lisis:</b> Virus memproduksi enzim <b>lisozim</b> yang merusak dinding peptidoglikan hingga sel bakteri pecah (lisis) dan melepaskan ratusan bakteriofag baru yang siap menginfeksi bakteri lain.'
      ];
      const lysoDesc = [
        '<b>Tahap Adsorpsi:</b> Serabut ekor bakteriofag menempel erat pada reseptor spesifik dinding sel <i>E. coli</i>.',
        '<b>Tahap Penetrasi (Injeksi DNA):</b> Selubung ekor berkontraksi menyuntikkan untai <b>asam nukleat DNA virus</b> melewati dinding sel dan membran plasma ke dalam sitoplasma bakteri.',
        '<b>Tahap Penggabungan (Integrasi Profag):</b> DNA virus membentuk cincin dan menyisip (rekombinasi) ke dalam kromosom sirkuler bakteri dengan bantuan enzim <i>integrase</i>, membentuk <b>profag</b> yang tidak aktif (virulensi ditekan protein represor).',
        '<b>Tahap Pembelahan Biner:</b> Sel bakteri tetap hidup normal dan membelah diri. Setiap kali kromosom bakteri bereplikasi, <b>DNA profag</b> ikut digandakan.',
        '<b>Tahap Pewarisan Profag:</b> Terbentuk sel-sel anakan bakteri yang masing-masing mewarisi gen profag di dalam kromosomnya. Jika terkena radiasi UV atau zat kimia, profag dapat terlepas dan masuk ke siklus litik.'
      ];

      helpers.setFeedback(
        s.cycle === 'lytic' ? lyticTitles[stageIdx] : lysoTitles[stageIdx],
        s.cycle === 'lytic' ? lyticDesc[stageIdx] : lysoDesc[stageIdx]
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.44;
      const stageIdx = s.manualStage >= 0 ? s.manualStage : Math.floor(s.phaseProgress / 20);
      const subP = (s.phaseProgress % 20) / 20;
      const isLysed = (s.cycle === 'lytic' && stageIdx === 4);

      function drawHelixSegment(x1, y1, x2, y2, color1, color2, amp = 5) {
        const dx = x2 - x1, dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 2) return;
        const ang = Math.atan2(dy, dx);
        ctx.save();
        ctx.translate(x1, y1);
        ctx.rotate(ang);
        for (let strand = 0; strand < 2; strand++) {
          ctx.strokeStyle = strand === 0 ? color1 : color2;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let t = 0; t <= len; t += 3) {
            const yy = Math.sin(t * 0.35 + strand * Math.PI) * amp;
            if (t === 0) ctx.moveTo(t, yy);
            else ctx.lineTo(t, yy);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      function drawFag(fx, fy, scale, contract = 0, dnaFill = 1, injectDepth = 0) {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(scale, scale);

        const sheathLen = 38 - contract * 16;
        const baseY = 12 + sheathLen;

        // 1. Tabung inti ekor (hollow tail core) yang menusuk dinding sel
        if (injectDepth > 0) {
          const needleLen = 36 * injectDepth;
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(-3.5, baseY, 7, needleLen);
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 1;
          ctx.strokeRect(-3.5, baseY, 7, needleLen);

          // Untai Asam Nukleat (DNA Virus) mengalir turun melewati tabung ekor ke dalam sitoplasma!
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let py = 4; py <= baseY + needleLen + 18 * injectDepth; py += 3) {
            const wave = Math.sin(py * 0.45 - subP * 14) * (py > baseY + needleLen ? 6 : 1.6);
            if (py === 4) ctx.moveTo(wave, py);
            else ctx.lineTo(wave, py);
          }
          ctx.stroke();
        }

        // 2. Kerah leher (collar)
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-8, 9, 16, 4);

        // 3. Selubung ekor kontraktil (cincin-cincin protein)
        const rings = 6;
        const ringH = sheathLen / rings;
        for (let r = 0; r < rings; r++) {
          ctx.fillStyle = r % 2 === 0 ? '#7c3aed' : '#6d28d9';
          ctx.strokeStyle = '#c4b5fd';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(-6 - contract * 2.5, 13 + r * ringH, 12 + contract * 5, ringH - 0.5, 2);
          ctx.fill();
          ctx.stroke();
        }

        // 4. Lempeng dasar (baseplate) & pin penancap
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.moveTo(-11, baseY);
        ctx.lineTo(11, baseY);
        ctx.lineTo(8, baseY + 5);
        ctx.lineTo(-8, baseY + 5);
        ctx.closePath();
        ctx.fill();

        // 5. Serabut ekor (6 kaki penempel reseptor)
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 2.2;
        [-1, 1].forEach(dir => {
          [0, 1, 2].forEach(idx => {
            const kneeX = dir * (18 + idx * 5 + contract * 4);
            const kneeY = baseY - 7 + contract * 6;
            const footX = dir * (25 + idx * 7);
            const footY = baseY + 18;
            ctx.beginPath();
            ctx.moveTo(dir * 7, baseY + 2);
            ctx.lineTo(kneeX, kneeY);
            ctx.lineTo(footX, footY);
            ctx.stroke();
          });
        });

        // 6. Kepala kapsid ikosahedral
        ctx.beginPath();
        ctx.moveTo(0, -36);
        ctx.lineTo(20, -24);
        ctx.lineTo(20, -2);
        ctx.lineTo(0, 9);
        ctx.lineTo(-20, -2);
        ctx.lineTo(-20, -24);
        ctx.closePath();
        ctx.fillStyle = dnaFill > 0.2 ? 'rgba(139, 92, 246, 0.35)' : 'rgba(148, 163, 184, 0.14)';
        ctx.fill();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.3;
        ctx.stroke();

        // Untai Asam Nukleat (DNA Virus) berpilin di dalam kepala kapsid
        if (dnaFill > 0.05) {
          ctx.save();
          ctx.clip();
          const topLimit = -30 + (1 - dnaFill) * 34;
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          for (let yy = topLimit; yy <= 5; yy += 2.5) {
            const xx = Math.sin(yy * 0.65) * 11;
            if (yy === topLimit) ctx.moveTo(xx, yy);
            else ctx.lineTo(xx, yy);
          }
          ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
      }

      // ================= GAMBAR SEL BAKTERI E. COLI (2 LAPIS DINDING & MEMBRAN) =================
      const cellTopY = cy - 30;
      const cellW = (s.cycle === 'lysogenic' && stageIdx === 3) ? 330 + subP * 40 : 320;
      const cellH = 136;

      // Dinding sel peptidoglikan (lapisan luar hijau)
      ctx.strokeStyle = isLysed ? '#fb7185' : '#10b981';
      ctx.lineWidth = 6;
      if (isLysed) ctx.setLineDash([16, 14]);
      ctx.beginPath();
      ctx.roundRect(cx - cellW / 2, cellTopY, cellW, cellH, 68);
      ctx.stroke();
      ctx.setLineDash([]);

      // Membran plasma (lapisan dalam biru muda)
      ctx.strokeStyle = isLysed ? 'rgba(251, 113, 133, 0.5)' : '#38bdf8';
      ctx.lineWidth = 2.2;
      if (isLysed) ctx.setLineDash([10, 12]);
      ctx.beginPath();
      ctx.roundRect(cx - cellW / 2 + 7, cellTopY + 7, cellW - 14, cellH - 14, 60);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.fill();

      // Label lapisan sel bakteri
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px Segoe UI';
      ctx.textAlign = 'left';
      ctx.fillText('Dinding Sel (Peptidoglikan)', cx - cellW / 2 + 24, cellTopY - 8);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('Membran Plasma', cx - cellW / 2 + 28, cellTopY + 21);

      // ================= KROMOSOM BAKTERI & ASAM NUKLEAT DI SITOPLASMA =================
      const chromX = cx - 64;
      const chromY = cellTopY + 72;

      if (s.cycle === 'lytic' && stageIdx >= 2 && !isLysed) {
        // Kromosom bakteri terhidrolisis (terpotong-potong) oleh enzim virus
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.lineWidth = 2.5;
        for (let f = 0; f < 6; f++) {
          const ang = (f / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(chromX, chromY, 26, ang, ang + 0.45);
          ctx.stroke();
        }
        ctx.fillStyle = '#fb7185';
        ctx.font = 'bold 9.5px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('DNA Bakteri Terhidrolisis', chromX, chromY + 40);
      } else if (!isLysed) {
        // Kromosom sirkuler bakteri utuh
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(chromX, chromY, 34, 24, 0.2, 0, Math.PI * 2);
        ctx.stroke();

        // Jika Siklus Lisogenik tahap >= 2: DNA virus menyisip menjadi PROFAG (segmen emas menyatu di kromosom)
        if (s.cycle === 'lysogenic' && stageIdx >= 2) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 5.5;
          ctx.beginPath();
          ctx.ellipse(chromX, chromY, 34, 24, 0.2, -0.55, 0.85);
          ctx.stroke();
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 10px Segoe UI';
          ctx.textAlign = 'center';
          ctx.fillText('DNA Profag (Terintegrasi)', chromX, chromY + 40);

          // Jika tahap pembelahan sel (stage 3-4), tampilkan kromosom + profag kedua di sisi kanan
          if (stageIdx >= 3) {
            const chrom2X = cx + 64;
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(chrom2X, chromY, 34, 24, -0.2, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 5.5;
            ctx.beginPath();
            ctx.ellipse(chrom2X, chromY, 34, 24, -0.2, -0.55, 0.85);
            ctx.stroke();
            ctx.fillText('Salinan Kromosom + Profag', chrom2X, chromY + 40);
          }
        } else {
          ctx.fillStyle = '#7dd3fc';
          ctx.font = 'bold 9.5px Segoe UI';
          ctx.textAlign = 'center';
          ctx.fillText('Kromosom E. coli', chromX, chromY + 40);
        }
      }

      // ================= VISUALISASI TIAP TAHAP REPLIKASI =================
      if (!isLysed) {
        // Posisi bakteriofag di atas permukaan dinding sel
        const fagY = stageIdx === 0 ? cellTopY - 102 + subP * 34 : cellTopY - 68;
        const contract = stageIdx === 1 ? subP : (stageIdx >= 2 ? 1 : 0);
        const dnaInHead = stageIdx === 0 ? 1 : (stageIdx === 1 ? Math.max(0, 1 - subP * 1.15) : 0);
        const injectDepth = stageIdx === 1 ? subP : (stageIdx >= 2 ? 1 : 0);

        drawFag(cx + 15, fagY, 1.05, contract, dnaInHead, injectDepth);

        // Label detail saat Penetrasi (Tahap 2)
        if (stageIdx === 1) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 11px Segoe UI';
          ctx.textAlign = 'left';
          ctx.fillText('⬅️ Selubung Ekor Berkontraksi', cx + 52, cellTopY - 36);
          ctx.fillText('💉 Injeksi DNA Virus ke Sitoplasma', cx + 32, cellTopY + 38);
        }

        // Untai DNA virus bebas di sitoplasma saat akhir penetrasi atau tahap sintesis
        if (stageIdx === 1 && subP > 0.45) {
          drawHelixSegment(cx + 15, cellTopY + 34, cx - 12, cellTopY + 58, '#fbbf24', '#f59e0b', 4);
        }

        // Tahap 3 Litik: Replikasi DNA Virus & Sintesis Komponen Kapsid di Sitoplasma
        if (s.cycle === 'lytic' && stageIdx === 2) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 10px Segoe UI';
          ctx.textAlign = 'center';
          ctx.fillText('Replikasi Asam Nukleat DNA Virus & Kapsid Baru', cx + 48, cellTopY + 32);

          // Gambar beberapa salinan untai DNA virus & bagian kapsid yang sedang disintesis
          drawHelixSegment(cx + 10, cellTopY + 48, cx + 46, cellTopY + 48, '#fbbf24', '#f97316', 4);
          drawHelixSegment(cx + 18, cellTopY + 68, cx + 54, cellTopY + 68, '#fbbf24', '#f97316', 4);

          // Kepala kapsid kosong & serabut ekor terpisah sebelum dirakit
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 2;
          ctx.strokeRect(cx + 72, cellTopY + 44, 18, 22);
          ctx.strokeRect(cx + 102, cellTopY + 52, 18, 22);
          ctx.strokeStyle = '#34d399';
          ctx.beginPath();
          ctx.moveTo(cx + 75, cellTopY + 86);
          ctx.lineTo(cx + 95, cellTopY + 86);
          ctx.stroke();
        }

        // Tahap 4 Litik: Perakitan Virion Lengkap di Dalam Sel
        if (s.cycle === 'lytic' && stageIdx === 3) {
          ctx.fillStyle = '#34d399';
          ctx.font = 'bold 10px Segoe UI';
          ctx.textAlign = 'center';
          ctx.fillText('Perakitan DNA + Kapsid → Virion Matang', cx + 55, cellTopY + 26);
          drawFag(cx + 35, cellTopY + 66, 0.56, 0, 1, 0);
          drawFag(cx + 88, cellTopY + 62, 0.56, 0, 1, 0);
          drawFag(cx + 62, cellTopY + 95, 0.56, 0, 1, 0);
        }

        // Garis sekat pembelahan biner pada siklus lisogenik tahap 4-5
        if (s.cycle === 'lysogenic' && stageIdx >= 3) {
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(cx, cellTopY + 4);
          ctx.lineTo(cx, cellTopY + cellH - 4);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        // Tahap 5 Litik: Sel Lisis & Ratusan Virion Baru Berhamburan Keluar
        ctx.fillStyle = '#fb7185';
        ctx.font = 'bold 12px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('💥 Enzim Lisozim Merobek Dinding Sel — Virion Baru Keluar!', cx, cellTopY + 68);
        for (let i = 0; i < 7; i++) {
          const ang = (i / 7) * Math.PI * 2 + 0.25;
          const dist = 42 + subP * 88;
          drawFag(cx + Math.cos(ang) * dist, (cellTopY + 68) + Math.sin(ang) * dist * 0.75, 0.62, 0, 1, 0);
        }
      }
    }
  },

  // ==========================================================================
  // 7. KULTUR BAKTERI, PEWARNAAN GRAM, ANTIBIOTIK & ARCHAEBACTERIA (DINDING SEL & REAKSI NYATA!)
  // ==========================================================================
  bacteria: {
    category: 'micro',
    title: '🔬 Kultur Bakteri (Eubacteria vs Archaebacteria, Gram & Antibiotik)',
    state: {
      species: 'gram_pos',   // 'gram_pos' | 'gram_neg' | 'archaea_halo' | 'archaea_methano'
      gramStep: 4,
      antibiotic: 'none',
      reactionPulse: 0,
      lastEventText: 'Kultur bakteri aktif membelah diri di atas media agar nutrisi.',
      petriCells: [],
      scopeCells: []
    },
    init(s) {
      s.gramStep = 4;
      s.antibiotic = 'none';
      s.reactionPulse = 1.0;
      s.lastEventText = 'Kultur bakteri awal diinkubasi pada cawan petri.';
      s.petriCells = Array.from({ length: 48 }, (_, i) => ({
        ang: (i / 48) * Math.PI * 2 + Math.random() * 0.3,
        r: 12 + (i % 8) * 10
      }));
      s.scopeCells = Array.from({ length: 18 }, () => ({
        x: (Math.random() - 0.5) * 125,
        y: (Math.random() - 0.5) * 125,
        vx: (Math.random() - 0.5) * 32,
        vy: (Math.random() - 0.5) * 32,
        rot: Math.random() * Math.PI * 2,
        wiggle: Math.random() * Math.PI * 2,
        divPhase: Math.random() * Math.PI * 2
      }));
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Domain Eubacteria vs. Archaebacteria</div>
        <div class="btn-row" style="margin-bottom:3px;">
          <button class="ui-btn ${s.species === 'gram_pos' ? 'active' : ''}" onclick="triggerBacteriaEvent('species','gram_pos','Memilih Eubacteria Gram+ (Staphylococcus aureus) dengan peptidoglikan tebal.')">Eubac Gram+ (Kokus)</button>
          <button class="ui-btn ${s.species === 'gram_neg' ? 'danger-active' : ''}" onclick="triggerBacteriaEvent('species','gram_neg','Memilih Eubacteria Gram- (Escherichia coli) berflagela & membran luar LPS.')">Eubac Gram- (Basil)</button>
        </div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.species === 'archaea_halo' ? 'amber-active' : ''}" onclick="triggerBacteriaEvent('species','archaea_halo','Memilih Archaebacteria Halofil Ekstrem (Halobacterium) tanpa peptidoglikan.')">Archaea Halofil (S-Layer)</button>
          <button class="ui-btn ${s.species === 'archaea_methano' ? 'amber-active' : ''}" onclick="triggerBacteriaEvent('species','archaea_methano','Memilih Archaebacteria Metanogen (Methanobacterium) berdinding pseudopeptidoglikan.')">Archaea Metanogen</button>
        </div>

        <div class="section-title">Tahapan Pewarnaan Gram (Tetes Reagen)</div>
        <div class="btn-row" style="margin-bottom:4px;">
          <button class="ui-btn ${s.gramStep === 1 ? 'active' : ''}" onclick="triggerBacteriaEvent('gramStep',1,'Tetes 1 (Kristal Ungu): Seluruh sel menyerap zat warna ungu.')">1. Ungu</button>
          <button class="ui-btn ${s.gramStep === 2 ? 'active' : ''}" onclick="triggerBacteriaEvent('gramStep',2,'Tetes 2 (Lugol Iodin): Terbentuk kompleks kristal ungu-iodin di dinding sel.')">2. Lugol</button>
          <button class="ui-btn ${s.gramStep === 3 ? 'active' : ''}" onclick="triggerBacteriaEvent('gramStep',3,'Tetes 3 (Alkohol 96%): Lipid Gram- larut (warna luntur), sedangkan peptidoglikan Gram+ menyusut mengunci warna ungu.')">3. Alkohol</button>
          <button class="ui-btn ${s.gramStep === 4 ? 'green-active' : ''}" onclick="triggerBacteriaEvent('gramStep',4,'Tetes 4 (Safranin): Sel yang luntur menyerap warna merah muda.')">4. Safranin</button>
        </div>

        <div class="section-title">Pasang Cakram Antibiotik di Cawan Petri</div>
        <div class="btn-row">
          <button class="ui-btn ${s.antibiotic === 'none' ? 'active' : ''}" onclick="triggerBacteriaEvent('antibiotic','none','Cakram kontrol steril tanpa antibiotik: koloni tumbuh merata dan membelah aktif.')">Kontrol</button>
          <button class="ui-btn ${s.antibiotic === 'penicillin' ? 'active' : ''}" onclick="triggerBacteriaEvent('antibiotic','penicillin','Cakram Penisilin dipasang: menghambat sintesis peptidoglikan Eubacteria Gram+.')">💊 Penisilin</button>
          <button class="ui-btn ${s.antibiotic === 'tetracycline' ? 'active' : ''}" onclick="triggerBacteriaEvent('antibiotic','tetracycline','Cakram Tetrasiklin dipasang: menghambat ribosom bakteri.')">💊 Tetrasiklin</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      s.reactionPulse = Math.max(0, s.reactionPulse - dt * 1.4);

      const isArchaea = s.species.startsWith('archaea');
      let zoneMm = 0;
      if (s.antibiotic === 'penicillin') {
        zoneMm = s.species === 'gram_pos' ? 30 : (s.species === 'gram_neg' ? 8 : 0);
      } else if (s.antibiotic === 'tetracycline') {
        zoneMm = isArchaea ? 4 : 25;
      }

      const isLysing = (s.antibiotic === 'penicillin' && s.species === 'gram_pos');
      const isStopped = (s.antibiotic === 'tetracycline' && !isArchaea);

      s.scopeCells.forEach(c => {
        c.wiggle += dt * 12;
        c.divPhase += dt * 2.5;
        if (!isLysing && !isStopped) {
          const speedMult = s.species === 'gram_neg' ? 1.4 : (isArchaea ? 0.85 : 0.35);
          c.x += c.vx * dt * speedMult;
          c.y += c.vy * dt * speedMult;
          c.rot += dt * (s.species === 'gram_neg' ? 1.6 : 0.45);
          if (Math.abs(c.x) > 64) c.vx *= -1;
          if (Math.abs(c.y) > 64) c.vy *= -1;
        }
      });

      const wallType = s.species === 'gram_pos'
        ? 'Peptidoglikan Tebal (20–80 nm)'
        : s.species === 'gram_neg'
        ? 'Peptidoglikan Tipis + Membran Luar LPS'
        : s.species === 'archaea_halo'
        ? 'Glikoprotein S-Layer (Tanpa Peptidoglikan)'
        : 'Pseudopeptidoglikan (Tanpa Asam Muramat)';

      helpers.setMeters(
        'Struktur Dinding Sel', wallType,
        'Zona Bening Cawan', `${zoneMm} mm`,
        'Perilaku Sel Mikroskop', isLysing ? 'MEMBENGKAK & LISIS!' : isStopped ? 'TERHENTI (Bakteriostatik)' : 'MEMBELAH & BERGERAK AKTIF',
        isArchaea ? 'Kebal Penisilin (Archaea)' : (zoneMm >= 25 ? 'Sensitif Antibiotik' : 'Resisten / Kontrol')
      );
      helpers.pushChart(zoneMm * 3, isLysing || isStopped ? 12 : 92);

      helpers.setFeedback(
        `Aksi Terakhir: ${s.lastEventText}`,
        isLysing
          ? `<b>Mekanisme Bakteriolisis (Penisilin pada Gram+):</b> Gelombang difusi Penisilin merusak ikatan silang <b>peptidoglikan tebal</b>. Di cawan petri terbentuk zona bening 30 mm, dan di lensa mikroskop sel kokus tampak <b>membengkak lalu pecah lisis</b> akibat tekanan osmotik internal!`
          : isArchaea && s.antibiotic === 'penicillin'
          ? `<b>Mengapa Archaebacteria Kebal Penisilin (Zona 0 mm)?</b> Dinding sel <i>Archaebacteria</i> tersusun atas <b>pseudopeptidoglikan</b> atau lapisan protein <b>S-layer</b> (tidak memiliki peptidoglikan dengan asam N-asetilmuramat). Oleh karena itu, Penisilin tidak dapat merusak dinding selnya dan sel di mikroskop tetap berenang serta membelah diri!`
          : s.species === 'gram_neg' && s.antibiotic === 'penicillin'
          ? `<b>Resistensi Eubacteria Gram-Negatif:</b> Membran luar <b>lipopolisakarida (LPS)</b> menyaring molekul Penisilin sehingga <i>E. coli</i> berflagela di mikroskop tetap berenang aktif dan hanya menyisakan zona hambat sempit (8 mm).`
          : `<b>Perbandingan Dinding Sel & Dinamika Mikroskop:</b> Perhatikan diagram penampang dinding sel di bawah cawan petri serta pergerakan sel hidup di lensa mikroskop 1000x (flagela bergelombang dan pembelahan biner aktif).`
      );
    },
    draw(ctx, w, h, s, helpers) {
      // 1. KIRI ATAS: Cawan Petri + Gelombang Difusi Reagen/Antibiotik
      const px = w * 0.30, py = h * 0.31;
      ctx.beginPath(); ctx.arc(px, py, 74, 0, Math.PI * 2);
      ctx.fillStyle = s.species.startsWith('archaea') ? 'rgba(245, 158, 11, 0.24)' : 'rgba(234, 179, 8, 0.22)';
      ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)'; ctx.stroke();

      const isArchaea = s.species.startsWith('archaea');
      let zoneRadius = 0;
      if (s.antibiotic === 'penicillin') zoneRadius = s.species === 'gram_pos' ? 46 : (s.species === 'gram_neg' ? 16 : 0);
      if (s.antibiotic === 'tetracycline') zoneRadius = isArchaea ? 10 : 40;

      s.petriCells.forEach(c => {
        if (c.r > zoneRadius + 3) {
          ctx.fillStyle = isArchaea ? '#fb923c' : (s.species === 'gram_pos' ? '#facc15' : '#f8fafc');
          ctx.beginPath(); ctx.arc(px + Math.cos(c.ang) * c.r, py + Math.sin(c.ang) * c.r, 2.8, 0, Math.PI * 2); ctx.fill();
        }
      });

      if (zoneRadius > 0) {
        ctx.beginPath(); ctx.arc(px, py, zoneRadius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'; ctx.fill();
        ctx.strokeStyle = '#38bdf8'; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      }
      if (s.reactionPulse > 0) {
        ctx.beginPath(); ctx.arc(px, py, (1 - s.reactionPulse) * 72, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(52, 211, 153, ${s.reactionPulse})`; ctx.lineWidth = 3; ctx.stroke();
      }
      if (s.antibiotic !== 'none') {
        ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
      }
      ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 10.5px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`Cawan Petri (Zona: ${zoneRadius > 0 ? Math.round(zoneRadius * 0.65) : 0} mm)`, px, py + 90);

      // 2. KIRI BAWAH: Diagram Penampang Molekuler Dinding Sel (Peptidoglikan vs LPS vs S-Layer)
      const wx = w * 0.30, wy = h * 0.57;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(wx - 115, wy - 32, 230, 66, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 10px Segoe UI';
      ctx.fillText('Penampang Lapisan Dinding Sel:', wx, wy - 18);

      // Membran plasma dasar
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(wx - 95, wy + 16, 190, 6);
      if (s.species === 'gram_pos') {
        ctx.fillStyle = '#9333ea'; ctx.fillRect(wx - 95, wy - 6, 190, 18);
        ctx.fillStyle = '#ffffff'; ctx.fillText('Peptidoglikan Tebal (Mengunci Ungu)', wx, wy + 6);
      } else if (s.species === 'gram_neg') {
        ctx.fillStyle = '#a855f7'; ctx.fillRect(wx - 95, wy + 7, 190, 5);
        ctx.fillStyle = '#f43f5e'; ctx.fillRect(wx - 95, wy - 6, 190, 9);
        ctx.fillStyle = '#ffffff'; ctx.fillText('Membran Luar LPS + Peptidoglikan Tipis', wx, wy + 2);
      } else {
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(wx - 95, wy - 5, 190, 16);
        ctx.fillStyle = '#0f172a'; ctx.fillText(s.species === 'archaea_halo' ? 'Protein S-Layer (Tanpa Peptidoglikan)' : 'Pseudopeptidoglikan (Archaea)', wx, wy + 6);
      }

      // 3. KANAN: Lensa Mikroskop 1000x (Motilitas, Pembelahan Biner & Bakteriolisis)
      const mx = w * 0.72, my = h * 0.42;
      const cellCol = isArchaea
        ? '#fb923c'
        : s.gramStep <= 2
        ? '#9333ea'
        : s.species === 'gram_pos'
        ? '#9333ea'
        : s.gramStep === 3 ? 'rgba(148,163,184,0.35)' : '#f43f5e';
      const isLysing = (s.antibiotic === 'penicillin' && s.species === 'gram_pos');

      helpers.drawMicroscopeLens(ctx, mx, my, 94, 'Mikroskop 1000x (Gerak & Integritas Sel)', () => {
        s.scopeCells.forEach(c => {
          ctx.save();
          ctx.translate(mx + c.x, my + c.y);
          ctx.rotate(c.rot);
          ctx.fillStyle = cellCol; ctx.strokeStyle = cellCol;

          if (isLysing) {
            // Efek visual sel membengkak dan pecah (bakteriolisis)
            ctx.setLineDash([3, 3]); ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(0, 0, 10 + Math.sin(c.wiggle) * 2, 0, Math.PI * 2); ctx.stroke();
            ctx.fillRect(-12, -8, 3, 3); ctx.fillRect(10, 6, 3, 3);
          } else if (s.species === 'gram_pos') {
            ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.arc(7, 3, 5.5, 0, Math.PI * 2); ctx.arc(2, 8, 5.5, 0, Math.PI * 2); ctx.fill();
          } else if (s.species === 'archaea_halo') {
            // Bentuk kotak / segitiga ekstremofil Halobacterium
            ctx.fillRect(-8, -6, 16, 12);
          } else {
            // Basil dengan efek pembelahan biner & flagela bergetar
            const pinch = Math.sin(c.divPhase) > 0.6 ? 2 : 0;
            ctx.beginPath(); ctx.roundRect(-12, -3.5, 24, 7, 3.5); ctx.fill();
            if (pinch > 0) { ctx.strokeStyle = '#0f172a'; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, 4); ctx.stroke(); }
            ctx.strokeStyle = cellCol; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(-19, Math.sin(c.wiggle) * 7, -26, 0); ctx.stroke();
          }
          ctx.restore();
        });
      });
    }
  },

  // ==========================================================================
  // 8. PERTUMBUHAN HIFA, SPORA & SIMBIOSIS FUNGI
  // ==========================================================================
  fungi: {
    category: 'micro',
    title: '🍄 Pertumbuhan Hifa & Spora 3 Divisi Fungi',
    state: { division: 'zygomycota', humidity: 80, hyphaeLen: 20 },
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
      helpers.setFeedback(`Divisi ${s.division.toUpperCase()} (${cur[2]})`, `<b>Karakteristik Divisi:</b> ${cur[0]} dengan alat reproduksi utama berupa <b>${cur[1]}</b>.`);
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.47, scale = s.hyphaeLen / 100;
      ctx.fillStyle = 'rgba(120, 53, 15, 0.45)'; ctx.fillRect(cx - 180, cy + 48, 360, 30);
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2;
      for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(cx, cy + 48); ctx.lineTo(cx + i * 32 * scale, cy + 74); ctx.stroke(); }

      if (s.division === 'zygomycota') {
        const topY = cy + 48 - 112 * scale;
        ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy + 48); ctx.lineTo(cx, topY); ctx.stroke();
        ctx.fillStyle = '#9333ea'; ctx.beginPath(); ctx.arc(cx, topY, 18 * scale + 4, 0, Math.PI * 2); ctx.fill();
      } else if (s.division === 'ascomycota') {
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5; const topY = cy + 48 - 92 * scale;
        ctx.beginPath(); ctx.moveTo(cx, cy + 48); ctx.lineTo(cx, topY); ctx.stroke();
        for (let b = -2; b <= 2; b++) { ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx + b * 22 * scale, topY - 28 * scale); ctx.stroke(); }
      } else {
        const topY = cy + 48 - 105 * scale;
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(cx - 10 * scale, topY, 20 * scale, 105 * scale);
        ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.ellipse(cx, topY, 68 * scale + 10, 26 * scale + 6, 0, Math.PI, 0); ctx.fill();
      }
    }
  }
};
