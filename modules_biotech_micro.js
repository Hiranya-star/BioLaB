// ============================================================================
// modules_biotech_micro.js
// Bab 1 (Bioteknologi & Metabolisme) dan Bab 2 (Mikrobiologi)
// ============================================================================

window.MODULES_BIOTECH_MICRO = {
  // ==========================================================================
  // 1. BIOREAKTOR FERMENTASI & PERTUMBUHAN MIKROBA
  // ==========================================================================
  fermentation: {
    category: 'biotech',
    title: '🧫 Bioreaktor Fermentasi & Pertumbuhan Mikroba',
    state: {
      microbe: 'saccharomyces', // 'saccharomyces' | 'lactobacillus' | 'rhizopus'
      temp: 35,
      ph: 5.5,
      aerobic: false,
      impellerAngle: 0,
      biomass: 15,
      productConc: 0,
      bubbles: [],
      cells: []
    },
    init(s) {
      s.biomass = 15;
      s.productConc = 0;
      s.bubbles = [];
      s.cells = Array.from({ length: 18 }, () => ({
        x: (Math.random() - 0.5) * 140,
        y: (Math.random() - 0.5) * 150,
        vx: (Math.random() - 0.5) * 20,
        vy: (Math.random() - 0.5) * 20,
        rot: Math.random() * Math.PI * 2
      }));
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Variabel Bioreaktor</div>
        <div class="btn-row" style="margin-bottom:5px;">
          <button class="ui-btn ${s.microbe === 'saccharomyces' ? 'active' : ''}" onclick="setModProp('microbe','saccharomyces')">Ragi (Tapai/Roti)</button>
          <button class="ui-btn ${s.microbe === 'lactobacillus' ? 'active' : ''}" onclick="setModProp('microbe','lactobacillus')">Lactobacillus (Yoghurt)</button>
          <button class="ui-btn ${s.microbe === 'rhizopus' ? 'active' : ''}" onclick="setModProp('microbe','rhizopus')">Rhizopus (Tempe)</button>
        </div>
        <div class="control-label"><span>Suhu Inkubator</span><span class="val-tag">${s.temp}°C</span></div>
        <input type="range" min="10" max="80" value="${s.temp}" oninput="setModProp('temp', +this.value)">
        <div class="control-label"><span>Derajat Keasaman (pH)</span><span class="val-tag">pH ${s.ph.toFixed(1)}</span></div>
        <input type="range" min="3" max="9" step="0.5" value="${s.ph}" oninput="setModProp('ph', +this.value)">
        <div class="btn-row" style="margin-top:4px;">
          <button class="ui-btn ${!s.aerobic ? 'green-active' : ''}" onclick="setModProp('aerobic', false)">🔒 Katup Anaerob (Tanpa O₂)</button>
          <button class="ui-btn ${s.aerobic ? 'amber-active' : ''}" onclick="setModProp('aerobic', true)">💨 Katup Aerob (O₂ Masuk)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      s.impellerAngle += dt * 4;
      // Hitung faktor aktivitas enzim berdasarkan suhu & pH optimal
      const optTemp = s.microbe === 'lactobacillus' ? 40 : 32;
      const optPh = s.microbe === 'lactobacillus' ? 5.0 : 5.5;
      const tempFactor = s.temp > 60 ? -0.4 : Math.exp(-Math.pow(s.temp - optTemp, 2) / 220);
      const phFactor = Math.exp(-Math.pow(s.ph - optPh, 2) / 4.5);
      const growthRate = tempFactor * phFactor;

      if (growthRate < 0) {
        s.biomass = Math.max(2, s.biomass + growthRate * dt * 18);
      } else {
        // Kurva logistik (Lag -> Log -> Stasioner)
        const carryCap = 100;
        const dB = growthRate * 0.45 * s.biomass * (1 - s.biomass / carryCap) * dt;
        s.biomass = Math.min(carryCap, s.biomass + dB);
      }

      // Produk fermentasi (Etanol / Asam Laktat) optimal saat anaerob
      const fermEfficiency = s.aerobic ? 0.15 : 1.0;
      const prodRate = Math.max(0, growthRate) * (s.biomass / 100) * fermEfficiency;
      s.productConc = Math.min(100, s.productConc + prodRate * dt * 8);

      // Update gelembung CO2
      if (prodRate > 0.05 && Math.random() < prodRate * 0.8) {
        s.bubbles.push({
          x: (Math.random() - 0.5) * 145,
          y: 95,
          r: Math.random() * 3 + 1.5,
          vy: 35 + Math.random() * 35
        });
      }
      for (let i = s.bubbles.length - 1; i >= 0; i--) {
        const b = s.bubbles[i];
        b.y -= b.vy * dt;
        b.x += Math.sin(simTime * 5 + i) * 0.4;
        b.r += dt * 1.2;
        if (b.y < -85) s.bubbles.splice(i, 1);
      }

      // Gerak sel mikroba di lensa mikroskop
      s.cells.forEach(c => {
        const speedMult = Math.max(0.1, growthRate);
        c.x += c.vx * dt * speedMult;
        c.y += c.vy * dt * speedMult;
        c.rot += dt * speedMult;
        if (Math.abs(c.x) > 68) c.vx *= -1;
        if (Math.abs(c.y) > 68) c.vy *= -1;
      });

      // Update Instrumen Digital & Grafik
      helpers.setMeters(
        'Suhu & pH', `${s.temp}°C | pH ${s.ph.toFixed(1)}`,
        'Populasi Sel', `${s.biomass.toFixed(1)}% (Kapasitas)`,
        s.microbe === 'lactobacillus' ? 'Asam Laktat' : 'Etanol & CO₂', `${s.productConc.toFixed(1)} g/L`,
        s.temp > 60 ? 'DENATURASI!' : (s.aerobic ? 'Respirasi Aerob' : 'Fermentasi Aktif')
      );
      helpers.pushChart(s.biomass, s.productConc);
      helpers.setFeedback(
        `Bioreaktor: ${s.microbe === 'saccharomyces' ? 'Saccharomyces cerevisiae' : s.microbe === 'lactobacillus' ? 'Lactobacillus bulgaricus' : 'Rhizopus oryzae'}`,
        s.temp > 60
          ? `Suhu ekstrem (${s.temp}°C) merusak struktur enzim mikroba (denaturasi) sehingga populasi menurun drastis.`
          : s.aerobic
          ? `Katup O₂ terbuka (Aerob): Mikroba melakukan respirasi aerob menghasilkan energi & CO₂, namun pembentukan etanol/asam laktat sangat rendah.`
          : `Kondisi Anaerob optimal: Glukosa/laktosa dipecah secara fermentatif menjadi ${s.microbe === 'lactobacillus' ? 'Asam Laktat' : 'Etanol + Gas CO₂'}.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const bx = w * 0.37, by = h * 0.46;
      const bw = 190, bh = 230;

      // Warna cairan kultur
      const liqColor = s.microbe === 'lactobacillus' ? 'rgba(241, 245, 249, 0.35)' : 'rgba(234, 179, 8, 0.25)';
      helpers.drawGlassVessel(ctx, bx, by, bw, bh, 0.78, liqColor);

      // Batang & Baling-baling Pengaduk (Impeller)
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx, by - bh / 2 - 18);
      ctx.lineTo(bx, by + 55);
      ctx.stroke();

      const bladeW = Math.cos(s.impellerAngle) * 42;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(bx - Math.abs(bladeW), by + 48, Math.abs(bladeW) * 2, 10);

      // Gelembung gas CO2 naik
      s.bubbles.forEach(b => {
        ctx.beginPath();
        ctx.arc(bx + b.x, by + b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 1.3;
        ctx.stroke();
      });

      // Sensor Probe pH & Suhu tercelup
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(bx - 62, by - bh / 2 - 12, 8, 120);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(bx + 54, by - bh / 2 - 12, 8, 120);

      // Lensa Mikroskop Realistis di sebelah kanan bioreaktor
      const mx = w * 0.72, my = h * 0.45;
      helpers.drawMicroscopeLens(ctx, mx, my, 95, `Mikroskop 1000x (${s.microbe})`, () => {
        const visibleCount = Math.max(2, Math.floor((s.biomass / 100) * s.cells.length));
        for (let i = 0; i < visibleCount; i++) {
          const c = s.cells[i];
          ctx.save();
          ctx.translate(mx + c.x, my + c.y);
          ctx.rotate(c.rot);
          if (s.microbe === 'saccharomyces') {
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath(); ctx.ellipse(0, 0, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(9, -3, 4.5, 0, Math.PI * 2); ctx.fill();
          } else if (s.microbe === 'lactobacillus') {
            ctx.fillStyle = '#34d399';
            ctx.beginPath(); ctx.roundRect(-11, -3.5, 22, 7, 3.5); ctx.fill();
          } else {
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.moveTo(0, 0); ctx.lineTo(8, -12); ctx.stroke();
          }
          ctx.restore();
        }
      });
    }
  },

  // ==========================================================================
  // 2. BIOTEKNOLOGI MODERN: REKAYASA GENETIKA & KULTUR JARINGAN
  // ==========================================================================
  genetic_eng: {
    category: 'biotech',
    title: '🧬 Rekayasa Genetika (Plasmid) & Kultur Jaringan',
    state: {
      topic: 'plasmid', // 'plasmid' | 'tissue'
      step: 0
    },
    init(s) { s.step = 0; },
    renderControls(s) {
      return `
        <div class="section-title">3. Teknik Bioteknologi Modern</div>
        <div class="btn-row" style="margin-bottom:6px;">
          <button class="ui-btn ${s.topic === 'plasmid' ? 'active' : ''}" onclick="setModProp('topic','plasmid'); setModProp('step',0)">💉 Teknologi Plasmid Insulin</button>
          <button class="ui-btn ${s.topic === 'tissue' ? 'active' : ''}" onclick="setModProp('topic','tissue'); setModProp('step',0)">🌱 Kultur Jaringan</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn green-active" onclick="setModProp('step', Math.min(3, ${s.step} + 1))">⏭️ Lanjut Tahap Berikutnya (${s.step + 1}/4)</button>
          <button class="ui-btn" onclick="setModProp('step', 0)">🔄 Ulang Tahap</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      const stagesPlasmid = ['1. Isolasi Gen & Plasmid', '2. Pemotongan Restriksi', '3. Penyambungan Ligase', '4. Transformasi E. coli'];
      const stagesTissue = ['1. Sterilisasi Eksplan', '2. Induksi Kalus (ZPT)', '3. Diferensiasi Planlet', '4. Aklimatisasi Bibit'];
      const label = s.topic === 'plasmid' ? stagesPlasmid[s.step] : stagesTissue[s.step];

      helpers.setMeters(
        'Teknik Modern', s.topic === 'plasmid' ? 'DNA Rekombinan' : 'Totipotensi Sel',
        'Tahapan Proses', `Tahap ${s.step + 1} dari 4`,
        'Produk Target', s.topic === 'plasmid' ? 'Hormon Insulin' : 'Bibit Unggul Identik',
        label
      );
      helpers.pushChart((s.step + 1) * 25, s.step * 33);
      helpers.setFeedback(
        `Bioteknologi Modern: ${label}`,
        s.topic === 'plasmid'
          ? 'Enzim restriksi memotong DNA pada urutan basa spesifik membentuk sticky ends, lalu enzim DNA ligase merekatkan gen insulin ke cincin plasmid bakteri E. coli.'
          : 'Memanfaatkan sifat totipotensi sel tumbuhan: potongan jaringan meristem (eksplan) ditumbuhkan pada medium agar steril + hormon auksin & sitokinin menjadi planlet.'
      );
    },
    draw(ctx, w, h, s, helpers) {
      const cx = w * 0.5, cy = h * 0.44;
      ctx.textAlign = 'center';

      if (s.topic === 'plasmid') {
        // Cincin Plasmid Bakteri
        ctx.lineWidth = 7;
        ctx.beginPath();
        const gap = s.step === 1 ? 0.45 : (s.step >= 2 ? 0.45 : 0);
        ctx.arc(cx - 75, cy, 68, gap, Math.PI * 2 - gap);
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 12px Segoe UI';
        ctx.fillText('DNA Plasmid Bakteri', cx - 75, cy + 92);

        // Sisipan Gen Insulin Manusia
        if (s.step >= 2) {
          ctx.beginPath();
          ctx.arc(cx - 75, cy, 68, -0.45, 0.45);
          ctx.strokeStyle = '#f43f5e';
          ctx.stroke();
          ctx.fillStyle = '#34d399';
          ctx.fillText('Plasmid Rekombinan Terbentuk!', cx - 75, cy - 88);
        } else {
          ctx.beginPath();
          ctx.moveTo(cx + 85, cy - 60);
          ctx.lineTo(cx + 85, cy + 60);
          ctx.strokeStyle = '#f43f5e';
          ctx.stroke();
          ctx.fillStyle = '#f43f5e';
          ctx.fillText(s.step === 1 ? 'Gen Insulin Terpotong' : 'Kromosom Sel Pankreas', cx + 85, cy + 92);
        }

        if (s.step === 3) {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.roundRect(cx + 35, cy - 55, 165, 110, 55);
          ctx.stroke();
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 13px Segoe UI';
          ctx.fillText('E. coli Transgenik', cx + 118, cy - 8);
          ctx.fillStyle = '#34d399';
          ctx.font = '11.5px Segoe UI';
          ctx.fillText('Mensintesis Insulin', cx + 118, cy + 14);
        }
      } else {
        // Tabung Kultur Jaringan Realistis
        helpers.drawGlassVessel(ctx, cx, cy, 140, 200, 0.3, 'rgba(56, 189, 248, 0.25)');
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 13px Segoe UI';
        if (s.step === 0) {
          ctx.beginPath(); ctx.arc(cx, cy + 32, 8, 0, Math.PI * 2); ctx.fill();
          ctx.fillText('Eksplan Meristem Steril', cx, cy + 125);
        } else if (s.step === 1) {
          ctx.beginPath(); ctx.arc(cx, cy + 28, 22, 0, Math.PI * 2); ctx.fill();
          ctx.fillText('Massa Sel Belum Terdiferensiasi (Kalus)', cx, cy + 125);
        } else {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(cx, cy + 35); ctx.lineTo(cx, cy - 25); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(cx - 16, cy - 15, 15, 7, -0.4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(cx + 16, cy - 20, 15, 7, 0.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillText(s.step === 2 ? 'Planlet (Tunas & Akar Tumbuh)' : 'Bibit Siap Aklimatisasi ke Tanah', cx, cy + 125);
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
      lampDist: 20,     // cm (10..60 cm) -> bisa digeser dengan tangan atau slider!
      nahco3: 2.0,      // gram NaHCO3 (sumber CO2)
      spectrum: 'white', // 'white' | 'red' | 'blue' | 'green'
      o2Volume: 0,
      bubbles: []
    },
    init(s) {
      s.o2Volume = 0;
      s.bubbles = [];
    },
    onPointer(s, x, y, w, h) {
      // Izinkan pengguna menggeser posisi lampu sorot secara langsung di layar
      const beakerX = w * 0.56;
      if (x < beakerX - 60 && y > 90 && y < h - 140) {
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
      // Hukum kuadrat terbalik intensitas cahaya & efisiensi klorofil a/b
      const lightIntensity = Math.pow(25 / s.lampDist, 1.5);
      const co2Factor = 0.35 + (s.nahco3 / 5) * 0.9;
      const specMap = { white: 1.0, red: 0.92, blue: 0.96, green: 0.14 }; // Hijau dipantulkan klorofil!
      const rate = Math.min(120, lightIntensity * co2Factor * specMap[s.spectrum] * 38);

      s.o2Volume = Math.min(10, s.o2Volume + (rate / 60) * dt * 0.15);

      if (Math.random() < (rate / 60) * dt * 12) {
        s.bubbles.push({ y: 45, vy: 55 + Math.random() * 25, xOff: (Math.random() - 0.5) * 10 });
      }
      for (let i = s.bubbles.length - 1; i >= 0; i--) {
        const b = s.bubbles[i];
        b.y -= b.vy * dt;
        if (b.y < -125 + s.o2Volume * 6) s.bubbles.splice(i, 1);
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
          ? 'Spektrum hijau paling tidak efektif karena pigmen klorofil memantulkan cahaya hijau dan menyerap kuat spektrum merah serta biru.'
          : 'Semakin dekat jarak lampu dan tinggi kadar NaHCO₃, semakin cepat gelembung gas O₂ naik ke puncak tabung reaksi terbalik.'
      );
    },
    draw(ctx, w, h, s, helpers) {
      const bx = w * 0.58, by = h * 0.48;
      const distPx = 80 + ((s.lampDist - 10) / 50) * 260;
      const lampX = bx - distPx;
      const lampY = by - 20;

      // Berkas cahaya lampu sorot
      const beamColors = {
        white: 'rgba(254, 249, 195, 0.18)',
        red: 'rgba(244, 63, 94, 0.22)',
        blue: 'rgba(56, 189, 248, 0.22)',
        green: 'rgba(52, 211, 153, 0.18)'
      };
      ctx.fillStyle = beamColors[s.spectrum];
      ctx.beginPath();
      ctx.moveTo(lampX + 25, lampY - 18);
      ctx.lineTo(bx + 85, by - 95);
      ctx.lineTo(bx + 85, by + 95);
      ctx.lineTo(lampX + 25, lampY + 18);
      ctx.closePath();
      ctx.fill();

      // Rumah Lampu Sorot (bisa digeser)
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

      // Gelas Piala Air
      helpers.drawGlassVessel(ctx, bx, by, 180, 210, 0.85, 'rgba(56, 189, 248, 0.18)');

      // Tumbuhan Air Hydrilla verticillata di bawah corong
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(bx + k * 11, by + 88);
        ctx.quadraticCurveTo(bx + k * 14, by + 55, bx + k * 6, by + 30);
        ctx.stroke();
      }

      // Corong Kaca Terbalik & Tabung Reaksi Penampung O2
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 52, by + 85);
      ctx.lineTo(bx - 12, by + 10);
      ctx.lineTo(bx - 12, by - 130);
      ctx.arc(bx, by - 130, 12, Math.PI, 0);
      ctx.lineTo(bx + 12, by + 10);
      ctx.lineTo(bx + 52, by + 85);
      ctx.stroke();

      // Ruang Gas O2 yang terkumpul di puncak tabung reaksi
      const gasH = s.o2Volume * 6;
      if (gasH > 1) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.fillRect(bx - 11, by - 130, 22, gasH);
      }

      // Gelembung O2 naik di dalam pipa corong
      s.bubbles.forEach(b => {
        ctx.beginPath();
        ctx.arc(bx + b.xOff, by + b.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#fde047';
        ctx.fill();
      });
    }
  },

  // ==========================================================================
  // 4. UJI AKTIVITAS ENZIM KATALASE (EKSTRAK HATI + H2O2)
  // ==========================================================================
  enzyme: {
    category: 'biotech',
    title: '🧪 Uji Aktivitas Enzim Katalase (Hati + H₂O₂)',
    state: {
      temp: 37,
      reagent: 'neutral', // 'acid' (HCl) | 'neutral' | 'base' (NaOH)
      h2o2Added: true,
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
          <button class="ui-btn amber-active" onclick="setModProp('emberTest', !${s.emberTest})">🔥 ${s.emberTest ? 'Angkat Bara Api' : 'Uji Nyala Bara Api (O₂)'}</button>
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
          y: 80,
          r: Math.random() * 4 + 2,
          vy: 45 + Math.random() * 40
        });
      }
      for (let i = s.bubbles.length - 1; i >= 0; i--) {
        s.bubbles[i].y -= s.bubbles[i].vy * dt;
        if (s.bubbles[i].y < 55 - s.foamHeight) s.bubbles.splice(i, 1);
      }

      helpers.setMeters(
        'Suhu & pH', `${s.temp}°C | ${s.reagent === 'acid' ? 'Asam (HCl)' : s.reagent === 'base' ? 'Basa (NaOH)' : 'Netral'}`,
        'Tinggi Buih O₂', `${(s.foamHeight / 10).toFixed(1)} cm`,
        'Nyala Bara Api', activity > 0.6 ? 'TERANG MEMBARA!' : (activity > 0.1 ? 'Redup' : 'Padam'),
        s.temp > 60 ? 'Enzim Denaturasi' : (activity > 0.6 ? 'Katalisis Optimal' : 'Enzim Terhambat')
      );
      helpers.pushChart(activity * 100, s.foamHeight);
      helpers.setFeedback(
        'Reaksi Enzim Katalase: 2H₂O₂ (Racun) → 2H₂O + O₂↑ (Gelembung Gas)',
        s.temp > 60
          ? 'Pemanasan >60°C merusak sisi aktif protein enzim katalase (denaturasi permanen) sehingga tidak terbentuk gelembung gas O₂.'
          : s.reagent !== 'neutral'
          ? 'Perubahan pH ekstrem (HCl atau NaOH) mengubah muatan asam amino sisi aktif enzim sehingga kerja katalase menurun drastis.'
          : 'Pada suhu tubuh (37°C) dan pH netral, katalase menguraikan H₂O₂ sangat cepat menghasilkan buih oksigen yang membuat bara api menyala terang.'
      );
    },
    draw(ctx, w, h, s, helpers) {
      const tx = w * 0.5, ty = h * 0.47;
      // Tabung Reaksi Kaca Panjang
      helpers.drawGlassVessel(ctx, tx, ty, 64, 240, 0.25, 'rgba(185, 28, 28, 0.55)');

      // Lapisan Busa Gelembung O2 di atas ekstrak hati
      if (s.foamHeight > 1) {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
        ctx.beginPath();
        ctx.roundRect(tx - 29, ty + 60 - s.foamHeight, 58, s.foamHeight, 6);
        ctx.fill();
      }

      s.bubbles.forEach(b => {
        ctx.beginPath();
        ctx.arc(tx + b.x, ty + b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      });

      // Lidi Bara Api jika diuji
      if (s.emberTest) {
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx + 35, ty - 145);
        ctx.lineTo(tx, ty - 35);
        ctx.stroke();

        const glow = s.foamHeight > 45 ? 18 : 6;
        const grad = ctx.createRadialGradient(tx, ty - 35, 1, tx, ty - 35, glow);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.4, '#fbbf24');
        grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(tx, ty - 35, glow, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  // ==========================================================================
  // 5. REPLIKASI VIRUS: SIKLUS LITIK & LISOGENIK
  // ==========================================================================
  virus: {
    category: 'micro',
    title: '🦠 Replikasi Virus Bakteriofag (Litik & Lisogenik)',
    state: {
      cycle: 'lytic', // 'lytic' | 'lysogenic'
      uvStress: false,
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
        <div class="btn-row" style="margin-bottom:6px;">
          <button class="ui-btn ${s.cycle === 'lytic' ? 'danger-active' : ''}" onclick="setModProp('cycle','lytic'); setModProp('phaseProgress',0)">💥 Siklus Litik (Virulen)</button>
          <button class="ui-btn ${s.cycle === 'lysogenic' ? 'active' : ''}" onclick="setModProp('cycle','lysogenic'); setModProp('phaseProgress',0)">🧬 Siklus Lisogenik (Profag)</button>
        </div>
        <div class="btn-row">
          <button class="ui-btn amber-active" onclick="setModProp('cycle','lytic'); setModProp('phaseProgress',45)">☀️ Paparan Sinar UV (Picu Litik!)</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      s.phaseProgress = (s.phaseProgress + dt * 14) % 100;
      const stageIdx = Math.floor(s.phaseProgress / 20); // 0..4

      const lyticNames = ['1. Adsorpsi (Menempel)', '2. Penetrasi (Injeksi DNA)', '3. Sintesis & Replikasi', '4. Perakitan Virion Baru', '5. Lisis (Sel Inang Pecah!)'];
      const lysoNames = ['1. Adsorpsi & Penetrasi', '2. Penggabungan Profag', '3. Pembelahan Sel Inang', '4. Pewarisan DNA Virus', '5. Bakteri Lisogenik Aktif'];

      if (s.cycle === 'lytic') {
        s.virions = stageIdx >= 3 ? Math.round((s.phaseProgress - 60) * 5) + 1 : 1;
        s.bacteriaAlive = stageIdx === 4 ? 10 : 100;
      } else {
        s.virions = 0;
        s.bacteriaAlive = 100;
      }

      helpers.setMeters(
        'Jalur Infeksi', s.cycle === 'lytic' ? 'Siklus Litik' : 'Siklus Lisogenik',
        'Tahap Replikasi', s.cycle === 'lytic' ? lyticNames[stageIdx] : lysoNames[stageIdx],
        'Virion Baru', `${s.virions} partikel`,
        s.cycle === 'lytic' && stageIdx === 4 ? 'SEL BAKTERI LISIS' : 'Sel Inang E. coli'
      );
      helpers.pushChart(s.bacteriaAlive, Math.min(100, s.virions));
      helpers.setFeedback(
        s.cycle === 'lytic' ? lyticNames[stageIdx] : lysoNames[stageIdx],
        s.cycle === 'lytic'
          ? 'Virus mengambil alih metabolisme bakteri untuk mensintesis kapsid dan DNA baru, lalu enzim lisozim memecah dinding sel bakteri (lisis).'
          : 'DNA virus menyisip ke kromosom bakteri menjadi Profag tanpa merusak sel inang, sehingga ikut terkopi setiap kali bakteri membelah diri.'
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.46;
      const stageIdx = Math.floor(s.phaseProgress / 20);
      const isLysed = (s.cycle === 'lytic' && stageIdx === 4);

      // Sel Bakteri E. coli
      ctx.save();
      ctx.strokeStyle = isLysed ? '#fb7185' : '#34d399';
      ctx.lineWidth = 5;
      if (isLysed) ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.roundRect(cx - 135, cy - 55, 270, 130, 65);
      ctx.stroke();
      ctx.restore();

      // Kromosom Sirkuler Bakteri + Profag (jika lisogenik)
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy + 15, 34, 0, Math.PI * 2);
      ctx.stroke();

      if (s.cycle === 'lysogenic' && stageIdx >= 1) {
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx, cy + 15, 34, -0.5, 0.7);
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 11px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('Profag Terintegrasi', cx, cy + 62);
      }

      // Bakteriofag T4 di atas dinding sel
      const fagY = stageIdx === 0 ? cy - 115 + (s.phaseProgress % 20) : cy - 95;
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(cx, fagY - 22, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - 3, fagY - 8, 6, 26);
      // Serabut ekor
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 3, fagY + 18); ctx.lineTo(cx - 18, fagY + 38);
      ctx.moveTo(cx + 3, fagY + 18); ctx.lineTo(cx + 18, fagY + 38);
      ctx.stroke();

      // Partikel virion baru di dalam sel saat tahap sintesis/perakitan
      if (s.cycle === 'lytic' && stageIdx >= 2) {
        for (let i = 0; i < 6; i++) {
          const vx = cx - 75 + i * 30 + (isLysed ? (i - 2.5) * 18 : 0);
          const vy = cy - 15 + (i % 2) * 28 - (isLysed ? 35 : 0);
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath(); ctx.arc(vx, vy, 7, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  },

  // ==========================================================================
  // 6. KULTUR BAKTERI, PEWARNAAN GRAM & UJI ANTIBIOTIK
  // ==========================================================================
  bacteria: {
    category: 'micro',
    title: '🔬 Kultur Bakteri, Pewarnaan Gram & Antibiotik',
    state: {
      species: 'gram_pos', // 'gram_pos' (Staphylococcus) | 'gram_neg' (E. coli)
      gramStep: 4,         // 1: Crystal Violet, 2: Lugol, 3: Alkohol, 4: Safranin
      antibiotic: 'penicillin' // 'penicillin' | 'tetracycline' | 'none'
    },
    init(s) {
      s.gramStep = 4;
    },
    renderControls(s) {
      return `
        <div class="section-title">3. Spesies & Pewarnaan Gram</div>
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
        <div class="section-title">Cakram Antibiotik (Cawan Petri)</div>
        <div class="btn-row">
          <button class="ui-btn ${s.antibiotic === 'none' ? 'active' : ''}" onclick="setModProp('antibiotic','none')">Kontrol</button>
          <button class="ui-btn ${s.antibiotic === 'penicillin' ? 'active' : ''}" onclick="setModProp('antibiotic','penicillin')">Penisilin</button>
          <button class="ui-btn ${s.antibiotic === 'tetracycline' ? 'active' : ''}" onclick="setModProp('antibiotic','tetracycline')">Tetrasiklin</button>
        </div>
      `;
    },
    update(s, dt, simTime, helpers) {
      // Hitung diameter zona hambat (mm)
      let zoneMm = 0;
      if (s.antibiotic === 'penicillin') zoneMm = s.species === 'gram_pos' ? 28 : 9; // Penisilin efektif pada dinding peptidoglikan tebal Gram+
      if (s.antibiotic === 'tetracycline') zoneMm = 24;

      const stainColorName = s.gramStep <= 2
        ? 'Ungu (Semua Sel)'
        : s.species === 'gram_pos'
        ? 'Ungu (Peptidoglikan Tebal)'
        : s.gramStep === 3 ? 'Tak Berwarna (Luntur)' : 'Merah Muda (Safranin)';

      helpers.setMeters(
        'Tipe Dinding Sel', s.species === 'gram_pos' ? 'Gram-Positif' : 'Gram-Negatif',
        'Hasil Pewarnaan', stainColorName,
        'Zona Bening', `${zoneMm} mm`,
        zoneMm >= 20 ? 'Sensitif Antibiotik' : (zoneMm > 0 ? 'Resisten Parsial' : 'Pertumbuhan Penuh')
      );
      helpers.pushChart(zoneMm * 3, s.species === 'gram_pos' ? 85 : 30);
      helpers.setFeedback(
        s.species === 'gram_pos' ? 'Bakteri Gram-Positif (Staphylococcus aureus - Kokus)' : 'Bakteri Gram-Negatif (Escherichia coli - Basil)',
        s.species === 'gram_pos'
          ? 'Memiliki lapisan peptidoglikan tebal yang mengikat kuat kompleks Kristal Ungu-Iodin meski dibilas alkohol, serta sangat sensitif terhadap Penisilin.'
          : 'Memiliki peptidoglikan tipis dan membran luar lipid; warna ungu luntur saat dibilas alkohol lalu menyerap pewarna tandingan Safranin (merah muda).'
      );
    },
    draw(ctx, w, h, s, helpers) {
      // Kiri: Cawan Petri & Zona Hambat Antibiotik
      const px = w * 0.34, py = h * 0.46;
      ctx.beginPath();
      ctx.arc(px, py, 95, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(234, 179, 8, 0.28)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.6)';
      ctx.stroke();

      // Zona bening di sekitar cakram kertas antibiotik
      let zoneRadius = 0;
      if (s.antibiotic === 'penicillin') zoneRadius = s.species === 'gram_pos' ? 56 : 20;
      if (s.antibiotic === 'tetracycline') zoneRadius = 48;

      if (zoneRadius > 0) {
        ctx.beginPath();
        ctx.arc(px, py, zoneRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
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
      ctx.fillText('Cawan Petri (Uji Kirby-Bauer)', px, py + 115);

      // Kanan: Lensa Mikroskop Pewarnaan Gram
      const mx = w * 0.71, my = h * 0.46;
      const cellCol = s.gramStep <= 2
        ? '#9333ea'
        : s.species === 'gram_pos'
        ? '#9333ea'
        : s.gramStep === 3 ? 'rgba(148,163,184,0.35)' : '#f43f5e';

      helpers.drawMicroscopeLens(ctx, mx, my, 95, 'Mikroskop Pewarnaan Gram (1000x)', () => {
        ctx.fillStyle = cellCol;
        for (let i = 0; i < 16; i++) {
          const ang = i * 2.1;
          const rad = (i % 4) * 18 + 12;
          const cx = mx + Math.cos(ang) * rad;
          const cy = my + Math.sin(ang) * rad;
          if (s.species === 'gram_pos') {
            // Kokus bergerombol (Stafilokokus)
            ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 8, cy + 4, 6, 0, Math.PI * 2); ctx.fill();
          } else {
            // Basil batang (E. coli)
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
            ctx.beginPath(); ctx.roundRect(-11, -3.5, 22, 7, 3.5); ctx.fill();
            ctx.restore();
          }
        }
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
      division: 'zygomycota', // 'zygomycota' | 'ascomycota' | 'basidiomycota'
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
        zygomycota: ['Hifa Senositik (Tanpa Sekat)', 'Sporangiospora', 'Rhizopus oryzae'],
        ascomycota: ['Hifa Bersepta (Bersekat)', 'Askospora (dalam Askus)', 'Penicillium / Saccharomyces'],
        basidiomycota: ['Tubuh Buah (Basidiokarp)', 'Basidiospora', 'Volvariella (Jamur Merang)']
      };
      const cur = infoMap[s.division];
      helpers.setMeters(
        'Struktur Hifa', cur[0],
        'Alat Reproduksi', cur[1],
        'Pertumbuhan Miselium', `${s.hyphaeLen.toFixed(0)}%`,
        cur[2]
      );
      helpers.pushChart(s.hyphaeLen, s.humidity);
      helpers.setFeedback(
        `Divisi ${s.division.toUpperCase()} (${cur[2]})`,
        'Fungi bersifat heterotrof saprofit/simbiotik dengan dinding sel dari zat kitin. Pada kelembapan tinggi, spora berkecambah membentuk jaringan miselium penyerap nutrisi.'
      );
    },
    draw(ctx, w, h, s, helpers) {
      const cx = w * 0.5, cy = h * 0.52;
      const scale = s.hyphaeLen / 100;

      // Substrat organik di bagian bawah
      ctx.fillStyle = 'rgba(120, 53, 15, 0.45)';
      ctx.fillRect(cx - 180, cy + 55, 360, 35);

      // Jaringan Miselium / Rizoid di substrat
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + 55);
        ctx.lineTo(cx + i * 32 * scale, cy + 82);
        ctx.stroke();
      }

      if (s.division === 'zygomycota') {
        // Sporangiofor tegak + Sporangium bulat di puncak
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, cy + 55);
        ctx.lineTo(cx, cy + 55 - 125 * scale);
        ctx.stroke();

        ctx.fillStyle = '#9333ea';
        ctx.beginPath();
        ctx.arc(cx, cy + 55 - 125 * scale, 18 * scale + 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (s.division === 'ascomycota') {
        // Konidiofor bercabang seperti kuas (Penicillium)
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        const topY = cy + 55 - 105 * scale;
        ctx.beginPath(); ctx.moveTo(cx, cy + 55); ctx.lineTo(cx, topY); ctx.stroke();
        for (let b = -2; b <= 2; b++) {
          ctx.beginPath();
          ctx.moveTo(cx, topY);
          ctx.lineTo(cx + b * 22 * scale, topY - 30 * scale);
          ctx.stroke();
        }
      } else {
        // Basidiokarp berbentuk payung lengkap (tudung, bilah lamela, tangkai)
        const topY = cy + 55 - 115 * scale;
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(cx - 10 * scale, topY, 20 * scale, 115 * scale);
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.ellipse(cx, topY, 68 * scale + 10, 26 * scale + 6, 0, Math.PI, 0);
        ctx.fill();
      }
    }
  }
};
