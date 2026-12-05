
window.MODULES_BIOTECH_MICRO = {
  // ==========================================================================
  // 1. BIOREAKTOR FERMENTASI & PERTUMBUHAN MIKROBA
  // ==========================================================================
  fermentation: {
    category: 'biotech',
    title: '🧫 Bioreaktor Fermentasi & Pertumbuhan Mikroba',
    state: {
      microbe: 'saccharomyces',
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
      s.impellerAngle += dt * 4.5;
      const optTemp = s.microbe === 'lactobacillus' ? 40 : 32;
      const optPh = s.microbe === 'lactobacillus' ? 5.0 : 5.5;
      const tempFactor = s.temp > 60 ? -0.45 : Math.exp(-Math.pow(s.temp - optTemp, 2) / 220);
      const phFactor = Math.exp(-Math.pow(s.ph - optPh, 2) / 4.5);
      const growthRate = tempFactor * phFactor;

      if (growthRate < 0) {
        s.biomass = Math.max(2, s.biomass + growthRate * dt * 18);
      } else {
        const carryCap = 100;
        const dB = growthRate * 0.45 * s.biomass * (1 - s.biomass / carryCap) * dt;
        s.biomass = Math.min(carryCap, s.biomass + dB);
      }

      const fermEfficiency = s.aerobic ? 0.15 : 1.0;
      const prodRate = Math.max(0, growthRate) * (s.biomass / 100) * fermEfficiency;
      s.productConc = Math.min(100, s.productConc + prodRate * dt * 8);

      if (prodRate > 0.05 && Math.random() < prodRate * 0.85) {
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

      s.cells.forEach(c => {
        const speedMult = Math.max(0.1, growthRate);
        c.x += c.vx * dt * speedMult;
        c.y += c.vy * dt * speedMult;
        c.rot += dt * speedMult;
        if (Math.abs(c.x) > 68) c.vx *= -1;
        if (Math.abs(c.y) > 68) c.vy *= -1;
      });

      helpers.setMeters(
        'Suhu & pH', `${s.temp}°C | pH ${s.ph.toFixed(1)}`,
        'Populasi Sel', `${s.biomass.toFixed(1)}% (Kapasitas)`,
        s.microbe === 'lactobacillus' ? 'Asam Laktat' : 'Etanol & CO₂', `${s.productConc.toFixed(1)} g/L`,
        s.temp > 60 ? 'DENATURASI!' : (s.aerobic ? 'Respirasi Aerob' : 'Fermentasi Aktif')
      );
      helpers.pushChart(s.biomass, s.productConc);
      helpers.setFeedback(
        `Bioreaktor Fermentasi: ${s.microbe === 'saccharomyces' ? 'Saccharomyces cerevisiae (Khamir)' : s.microbe === 'lactobacillus' ? 'Lactobacillus bulgaricus (Bakteri)' : 'Rhizopus oryzae (Kapang)'}`,
        s.temp > 60
          ? `<b>Denaturasi Enzim (${s.temp}°C):</b> Suhu tinggi memutus ikatan hidrogen pada protein enzim intraseluler sehingga mikroorganisme mati dan kurva memasuki fase kematian.`
          : s.aerobic
          ? `<b>Jalur Respirasi Aerob (O₂ Terbuka):</b> Dengan adanya oksigen sebagai akseptor elektron terakhir, piruvat masuk ke siklus Krebs menghasilkan 36-38 ATP, CO₂, dan H₂O—sehingga pembentukan alkohol/asam laktat sangat minim.`
          : `<b>Jalur Fermentasi Anaerob:</b> Tanpa O₂, asam piruvat hasil glikolisis direduksi menjadi ${s.microbe === 'lactobacillus' ? '<b>Asam Laktat (C₃H₆O₃)</b> yang menggumpalkan protein kasein susu menjadi yoghurt' : '<b>Etanol (C₂H₅OH) + Gas CO₂</b> melalui tahap dekarboksilasi piruvat menjadi asetaldehida'}.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const bx = w * 0.36, by = h * 0.43;
      const bw = 185, bh = 220;

      const liqColor = s.microbe === 'lactobacillus' ? 'rgba(241, 245, 249, 0.35)' : 'rgba(234, 179, 8, 0.25)';
      helpers.drawGlassVessel(ctx, bx, by, bw, bh, 0.78, liqColor);

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx, by - bh / 2 - 18);
      ctx.lineTo(bx, by + 55);
      ctx.stroke();

      const bladeW = Math.cos(s.impellerAngle) * 42;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(bx - Math.abs(bladeW), by + 48, Math.abs(bladeW) * 2, 10);

      s.bubbles.forEach(b => {
        ctx.beginPath();
        ctx.arc(bx + b.x, by + b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 1.3;
        ctx.stroke();
      });

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(bx - 62, by - bh / 2 - 12, 8, 115);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(bx + 54, by - bh / 2 - 12, 8, 115);

      const mx = w * 0.72, my = h * 0.43;
      helpers.drawMicroscopeLens(ctx, mx, my, 92, `Mikroskop 1000x (${s.microbe})`, () => {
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
      topic: 'plasmid',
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
          <button class="ui-btn green-active" onclick="setModProp('step', Math.min(3, ${s.step} + 1))">⏭️ Lanjut Tahap (${s.step + 1}/4)</button>
          <button class="ui-btn" onclick="setModProp('step', 0)">🔄 Ulang</button>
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
        `Bioteknologi Modern — ${label}`,
        s.topic === 'plasmid'
          ? `<b>Mekanisme DNA Rekombinan:</b> (1) Plasmid DNA sirkuler bakteri <i>E. coli</i> dan gen pengkode insulin dari kromosom sel beta pankreas manusia diisolasi. (2) Keduanya dipotong menggunakan <b>enzim endonuklease restriksi</b> yang sama sehingga menghasilkan ujung lengket (<i>sticky ends</i>) komplementer. (3) <b>Enzim DNA ligase</b> membentuk ikatan fosfodiester menyambungkan gen insulin ke plasmid. (4) Plasmid rekombinan dimasukkan kembali ke <i>E. coli</i> (transformasi) untuk memproduksi insulin manusia secara massal.`
          : `<b>Prinsip Totipotensi Sel (Schleiden & Schwann):</b> Setiap sel tumbuhan memiliki kemampuan genetik penuh untuk tumbuh menjadi individu utuh. Potongan jaringan meristem muda (<b>eksplan</b>) ditanam pada medium agar steril kaya nutrisi dan <b>Zat Pengatur Tumbuh (Auksin & Sitokinin)</b> sehingga membentuk massa sel tak terdiferensiasi (<b>kalus</b>), lalu berdiferensiasi menjadi tunas dan akar (<b>planlet</b>) yang identik secara genetik dengan induknya.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const cx = w * 0.5, cy = h * 0.42;
      ctx.textAlign = 'center';

      if (s.topic === 'plasmid') {
        ctx.lineWidth = 7;
        ctx.beginPath();
        const gap = s.step >= 1 ? 0.45 : 0;
        ctx.arc(cx - 75, cy, 65, gap, Math.PI * 2 - gap);
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 12px Segoe UI';
        ctx.fillText('DNA Plasmid Bakteri', cx - 75, cy + 88);

        if (s.step >= 2) {
          ctx.beginPath();
          ctx.arc(cx - 75, cy, 65, -0.45, 0.45);
          ctx.strokeStyle = '#f43f5e';
          ctx.stroke();
          ctx.fillStyle = '#34d399';
          ctx.fillText('Plasmid Rekombinan (Enzim Ligase)', cx - 75, cy - 84);
        } else {
          ctx.beginPath();
          ctx.moveTo(cx + 85, cy - 55);
          ctx.lineTo(cx + 85, cy + 55);
          ctx.strokeStyle = '#f43f5e';
          ctx.stroke();
          ctx.fillStyle = '#f43f5e';
          ctx.fillText(s.step === 1 ? 'Gen Insulin Dipotong Restriksi' : 'Gen Insulin Sel Pankreas', cx + 85, cy + 88);
        }

        if (s.step === 3) {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.roundRect(cx + 35, cy - 50, 165, 100, 50);
          ctx.stroke();
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 13px Segoe UI';
          ctx.fillText('E. coli Transgenik', cx + 118, cy - 6);
          ctx.fillStyle = '#34d399';
          ctx.font = '11.5px Segoe UI';
          ctx.fillText('Mensintesis Hormon Insulin', cx + 118, cy + 14);
        }
      } else {
        helpers.drawGlassVessel(ctx, cx, cy, 135, 190, 0.3, 'rgba(56, 189, 248, 0.25)');
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 13px Segoe UI';
        if (s.step === 0) {
          ctx.beginPath(); ctx.arc(cx, cy + 30, 8, 0, Math.PI * 2); ctx.fill();
          ctx.fillText('Eksplan Meristem Steril', cx, cy + 118);
        } else if (s.step === 1) {
          ctx.beginPath(); ctx.arc(cx, cy + 26, 22, 0, Math.PI * 2); ctx.fill();
          ctx.fillText('Kalus (Massa Sel Belum Terdiferensiasi)', cx, cy + 118);
        } else {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(cx, cy + 32); ctx.lineTo(cx, cy - 25); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(cx - 16, cy - 15, 15, 7, -0.4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(cx + 16, cy - 20, 15, 7, 0.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillText(s.step === 2 ? 'Planlet (Tunas & Akar Tumbuh)' : 'Bibit Siap Aklimatisasi ke Tanah', cx, cy + 118);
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
        s.bubbles.push({ y: 45, vy: 55 + Math.random() * 25, xOff: (Math.random() - 0.5) * 10 });
      }
      for (let i = s.bubbles.length - 1; i >= 0; i--) {
        const b = s.bubbles[i];
        b.y -= b.vy * dt;
        if (b.y < -120 + s.o2Volume * 6) s.bubbles.splice(i, 1);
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
      const bx = w * 0.58, by = h * 0.45;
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
      ctx.lineTo(bx + 85, by - 95);
      ctx.lineTo(bx + 85, by + 95);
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

      helpers.drawGlassVessel(ctx, bx, by, 180, 200, 0.85, 'rgba(56, 189, 248, 0.18)');

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(bx + k * 11, by + 85);
        ctx.quadraticCurveTo(bx + k * 14, by + 50, bx + k * 6, by + 28);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 52, by + 82);
      ctx.lineTo(bx - 12, by + 10);
      ctx.lineTo(bx - 12, by - 125);
      ctx.arc(bx, by - 125, 12, Math.PI, 0);
      ctx.lineTo(bx + 12, by + 10);
      ctx.lineTo(bx + 52, by + 82);
      ctx.stroke();

      const gasH = s.o2Volume * 6;
      if (gasH > 1) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.fillRect(bx - 11, by - 125, 22, gasH);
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
  // 4. UJI AKTIVITAS ENZIM KATALASE (EKSTRAK HATI + H2O2)
  // ==========================================================================
  enzyme: {
    category: 'biotech',
    title: '🧪 Uji Aktivitas Enzim Katalase (Hati + H₂O₂)',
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
          y: 75,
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
        'Mekanisme Enzim Katalase: 2H₂O₂ (Hidrogen Peroksida) → 2H₂O + O₂↑',
        s.temp > 60
          ? `<b>Denaturasi Termal (${s.temp}°C):</b> Panas berlebih memutus ikatan non-kovalen (hidrogen & hidrofobik) penyusun struktur tersier protein enzim katalase sehingga konformasi <b>sisi aktif</b> rusak permanen (tidak dapat mengikat substrat H₂O₂).`
          : s.reagent !== 'neutral'
          ? `<b>Pengaruh pH Ekstrem:</b> Penambahan ion H⁺ (HCl) atau OH⁻ (NaOH) mengubah muatan gugus R asam amino pada sisi aktif enzim katalase sehingga afinitas ikatan enzim-substrat menurun tajam.`
          : `<b>Katalisis Optimal (37°C, pH 7):</b> Enzim katalase di dalam organel <b>peroksisom</b> sel hati menurunkan energi aktivasi penguraian racun metabolik H₂O₂ menjadi air dan gas O₂ (dibuktikan dengan nyala terang lidi membara).`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const tx = w * 0.5, ty = h * 0.44;
      helpers.drawGlassVessel(ctx, tx, ty, 64, 225, 0.25, 'rgba(185, 28, 28, 0.55)');

      if (s.foamHeight > 1) {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';
        ctx.beginPath();
        ctx.roundRect(tx - 29, ty + 55 - s.foamHeight, 58, s.foamHeight, 6);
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
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx + 35, ty - 140);
        ctx.lineTo(tx, ty - 32);
        ctx.stroke();

        const glow = s.foamHeight > 45 ? 18 : 6;
        const grad = ctx.createRadialGradient(tx, ty - 32, 1, tx, ty - 32, glow);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.4, '#fbbf24');
        grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(tx, ty - 32, glow, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  // ==========================================================================
  // 5. REPLIKASI VIRUS: SIKLUS LITIK & LISOGENIK (ANATOMI & MEKANISME REALISTIS!)
  // ==========================================================================
  virus: {
    category: 'micro',
    title: '🦠 Replikasi Virus Bakteriofag T4 (Litik & Lisogenik)',
    state: {
      cycle: 'lytic',       // 'lytic' | 'lysogenic'
      phaseProgress: 0,     // 0..100 kontinyu melewati 5 tahapan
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
      const stageIdx = Math.floor(s.phaseProgress / 20); // 0..4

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
        '5. Keadaan Lisogenik Stabil (Siap Terinduksi jika Ada Sinar UV)'
      ];

      const lyticDescs = [
        '<b>Tahap Adsorpsi:</b> Keenam <b>serabut ekor (tail fibers)</b> Bakteriofag T4 mengenali protein reseptor spesifik pada permukaan dinding sel <i>Escherichia coli</i> secara <i>lock-and-key</i>, lalu menurunkan <b>lempeng dasar (baseplate)</b> dan jarum penambat.',
        '<b>Tahap Penetrasi (Injeksi):</b> Enzim lisozim pada ujung ekor melubangi lapisan peptidoglikan. <b>Selubung ekor (contractile sheath)</b> berkontraksi memendek & melebar, mendorong <b>tabung inti berongga (hollow tail tube)</b> menembus membran plasma seperti jarum suntik untuk menyuntikkan untai ganda DNA virus ke sitoplasma, sementara kapsid kosong tertinggal di luar.',
        '<b>Tahap Sintesis (Eklifase):</b> DNA virus menghancurkan DNA kromosom bakteri dan membajak ribosom, RNA polimerase, serta ATP sel inang untuk menggandakan ratusan salinan DNA fag dan mensintesis protein penyusun kapsid ikosahedral, selubung ekor, dan serabut ekor secara terpisah.',
        '<b>Tahap Perakitan (Assembly):</b> Komponen-komponen virus yang telah disintesis dirakit secara presisi: untai DNA dikemas padat ke dalam kepala kapsid ikosahedral, lalu disambungkan dengan leher (collar), selubung ekor, dan serabut ekor membentuk ratusan <b>virion T4</b> dewasa.',
        '<b>Tahap Lisis:</b> Virus memproduksi enzim <b>lisozim</b> dalam jumlah besar hingga dinding sel peptidoglikan bakteri pecah (lisis). Sel bakteri mati dan ratusan virion baru berhamburan keluar mencari sel inang baru.'
      ];
      const lysoDescs = [
        '<b>Tahap Adsorpsi & Penetrasi:</b> Serabut ekor Bakteriofag menempel pada reseptor dinding sel <i>E. coli</i> dan menyuntikkan DNA virus ke dalam sitoplasma tanpa menghancurkan genom sel inang.',
        '<b>Tahap Penggabungan (Integrasi):</b> Dengan bantuan enzim <b>integrase</b>, untai DNA virus menyisip dan menyatu ke dalam DNA kromosom sirkuler bakteri, membentuk segmen DNA inaktif yang disebut <b>Profag</b>.',
        '<b>Tahap Pembelahan Sel Inang:</b> Bakteri tetap hidup dan beraktivitas normal. Setiap kali bakteri melakukan pembelahan biner, profag ikut tereplikasi bersama kromosom bakteri.',
        '<b>Tahap Pewarisan Profag:</b> Seluruh sel bakteri anakan yang terbentuk mewarisi profag di dalam genomnya (bakteri lisogenik) tanpa mengalami lisis.',
        '<b>Status Lisogenik:</b> Selama kondisi lingkungan baik, protein represor menjaga gen litik tetap nonaktif. Namun jika terkena <b>radiasi sinar UV atau zat kimia</b>, profag akan terlepas dari kromosom bakteri dan memicu siklus litik!'
      ];

      if (s.cycle === 'lytic') {
        s.virions = stageIdx >= 3 ? Math.round((s.phaseProgress - 60) * 4) + 1 : (stageIdx === 2 ? 0 : 1);
        s.bacteriaAlive = stageIdx === 4 ? 0 : 100;
      } else {
        s.virions = 0;
        s.bacteriaAlive = 100;
      }

      helpers.setMeters(
        'Jalur Replikasi', s.cycle === 'lytic' ? 'Siklus Litik (Virulen)' : 'Siklus Lisogenik (Temperate)',
        'Tahap Aktif', `Tahap ${stageIdx + 1} dari 5`,
        'Virion Baru', s.cycle === 'lytic' ? `${s.virions} partikel T4` : '0 (Tersimpan sbg Profag)',
        s.cycle === 'lytic' && stageIdx === 4 ? 'SEL BAKTERI LISIS!' : 'Sel Inang E. coli'
      );
      helpers.pushChart(s.bacteriaAlive, Math.min(100, s.virions));
      helpers.setFeedback(
        s.cycle === 'lytic' ? lyticTitles[stageIdx] : lysoTitles[stageIdx],
        s.cycle === 'lytic' ? lyticDescs[stageIdx] : lysoDescs[stageIdx]
      );
    },
    draw(ctx, w, h, s, helpers) {
      const cx = w * 0.5, cy = h * 0.45;
      const stageIdx = Math.floor(s.phaseProgress / 20); // 0..4
      const subP = (s.phaseProgress % 20) / 20;          // 0..1 dalam 1 tahap
      const isLysed = (s.cycle === 'lytic' && stageIdx === 4);

      // Helper menggambar Bakteriofag T4 realistis (Kapsid Ikosahedral 3D, Collar, Sheath Kontraktil, Baseplate, 6 Tail Fibers)
      function drawBacteriophageT4(fx, fy, scale, opts = {}) {
        const {
          contract = 0,       // 0 = memanjang normal, 1 = kontraksi memendek saat injeksi
          legBend = 0,        // 0 = serabut ekor menggantung, 1 = menekuk mengunci permukaan sel
          dnaFill = 1,        // 1 = kapsid penuh DNA, 0 = kapsid kosong setelah injeksi
          injectDepth = 0     // 0..1 kedalaman jarum tabung inti menembus dinding sel
        } = opts;

        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(scale, scale);

        const sheathLen = 36 - contract * 15;
        const sheathWidth = 10 + contract * 5;
        const baseY = 12 + sheathLen;

        // 1. Tabung Inti Berongga (Hollow Tail Tube / Jarum Injeksi)
        if (injectDepth > 0) {
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(-2.2, baseY, 4.4, 24 * injectDepth);
        }

        // 2. Selubung Ekor Kontraktil (Contractile Sheath) dengan cincin heliks
        ctx.fillStyle = '#7c3aed';
        ctx.strokeStyle = '#c4b5fd';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-sheathWidth / 2, 12, sheathWidth, sheathLen, 2);
        ctx.fill();
        ctx.stroke();

        // Garis-garis cincin protein pada selubung ekor
        const rings = 5;
        for (let r = 1; r < rings; r++) {
          const ry = 12 + (sheathLen / rings) * r;
          ctx.beginPath();
          ctx.moveTo(-sheathWidth / 2, ry);
          ctx.lineTo(sheathWidth / 2, ry);
          ctx.stroke();
        }

        // 3. Leher (Collar) & Lempeng Dasar (Baseplate + Paku Penambat)
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-7, 9, 14, 3.5);
        ctx.fillRect(-9, baseY, 18, 4);

        // 4. Enam Serabut Ekor Bersendi (6 Tail Fibers)
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 2.2;
        [-1, 1].forEach(dir => {
          [0, 1, 2].forEach(idx => {
            const spread = (idx - 1) * 5;
            const kneeX = dir * (18 + idx * 5 + legBend * 6);
            const kneeY = baseY - 6 - legBend * 8 + spread * 0.4;
            const footX = dir * (24 + idx * 7);
            const footY = baseY + 18 - legBend * 14;

            ctx.beginPath();
            ctx.moveTo(dir * 7, baseY + 2);
            ctx.lineTo(kneeX, kneeY);
            ctx.lineTo(footX, footY);
            ctx.stroke();
          });
        });

        // 5. Kepala Kapsid Ikosahedral (Segi Enam Berfaset 3D)
        const headTop = -34;
        const headBot = 9;
        const headMid = (headTop + headBot) / 2;
        const hw = 19;

        ctx.beginPath();
        ctx.moveTo(0, headTop);
        ctx.lineTo(hw, headTop + 11);
        ctx.lineTo(hw, headBot - 11);
        ctx.lineTo(0, headBot);
        ctx.lineTo(-hw, headBot - 11);
        ctx.lineTo(-hw, headTop + 11);
        ctx.closePath();

        ctx.fillStyle = dnaFill > 0.2 ? 'rgba(139, 92, 246, 0.45)' : 'rgba(148, 163, 184, 0.15)';
        ctx.fill();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Garis faset ikosahedral bagian dalam
        ctx.strokeStyle = 'rgba(196, 181, 253, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-hw, headTop + 11); ctx.lineTo(0, headMid); ctx.lineTo(hw, headTop + 11);
        ctx.moveTo(0, headTop); ctx.lineTo(0, headBot);
        ctx.moveTo(-hw, headBot - 11); ctx.lineTo(0, headMid); ctx.lineTo(hw, headBot - 11);
        ctx.stroke();

        // Gulungan Untai DNA di dalam Kapsid (berkurang saat disuntikkan!)
        if (dnaFill > 0.05) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          const coilH = 22 * dnaFill;
          for (let t = 0; t <= 16; t++) {
            const px = Math.sin(t * 1.1) * 9 * Math.min(1, dnaFill * 1.5);
            const py = headBot - 9 - (t / 16) * coilH;
            if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }

        ctx.restore();
      }

      // ================== GAMBAR SEL INANG E. COLI ==================
      const cellTopY = cy - 35;
      const cellW = 310, cellH = 135;

      // Pembelahan sel biner pada siklus lisogenik tahap 2-4
      const splitOffset = (s.cycle === 'lysogenic' && stageIdx >= 2) ? Math.min(45, (s.phaseProgress - 40) * 0.9) : 0;

      [-1, 1].forEach((side, idx) => {
        if (splitOffset === 0 && idx === 1) return;
        const bx = cx + (splitOffset > 0 ? side * (85 + splitOffset * 0.4) : 0);
        const bw = splitOffset > 0 ? 175 : cellW;

        ctx.save();
        // Dinding Sel Peptidoglikan (Luar) & Membran Plasma (Dalam)
        ctx.strokeStyle = isLysed ? '#fb7185' : '#10b981';
        ctx.lineWidth = 6;
        if (isLysed) ctx.setLineDash([16, 14]);
        ctx.beginPath();
        ctx.roundRect(bx - bw / 2, cellTopY, bw, cellH, 65);
        ctx.stroke();

        ctx.strokeStyle = isLysed ? 'rgba(251, 113, 133, 0.5)' : '#34d399';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx - bw / 2 + 6, cellTopY + 6, bw - 12, cellH - 12, 58);
        ctx.stroke();

        // Sitoplasma halus
        ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
        ctx.fill();
        ctx.restore();

        // DNA Kromosom Sirkuler Bakteri
        const dnaDestroyed = (s.cycle === 'lytic' && stageIdx >= 2);
        ctx.save();
        ctx.strokeStyle = dnaDestroyed ? 'rgba(56, 189, 248, 0.25)' : '#38bdf8';
        ctx.lineWidth = 3;
        if (dnaDestroyed) ctx.setLineDash([5, 6]); // DNA bakteri terhidrolisis pada siklus litik
        ctx.beginPath();
        ctx.ellipse(bx - 42, cellTopY + 72, 34, 24, 0.2, 0, Math.PI * 2);
        ctx.stroke();

        // Jika Lisogenik tahap >= 1, tampilkan segmen PROFAG terintegrasi merah-emas di kromosom bakteri!
        if (s.cycle === 'lysogenic' && stageIdx >= 1) {
          ctx.setLineDash([]);
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(bx - 42, cellTopY + 72, 34, 24, 0.2, -0.5, 0.8);
          ctx.stroke();
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 10px Segoe UI';
          ctx.textAlign = 'center';
          ctx.fillText('Profag Terintegrasi', bx - 42, cellTopY + 110);
        }
        ctx.restore();
      });

      // ================== ANIMASI BAKTERIOFAG T4 SESUAI TAHAP ==================
      if (!isLysed) {
        let fagY = cellTopY - 48;
        let contract = 0;
        let legBend = 1;
        let dnaFill = 1;
        let injectDepth = 0;

        if (stageIdx === 0) {
          // Tahap 1: Adsorpsi (turun mendekati permukaan sel dan mengunci serabut ekor)
          fagY = cellTopY - 95 + subP * 47;
          legBend = subP;
        } else if (stageIdx === 1) {
          // Tahap 2: Penetrasi (selubung ekor berkontraksi, jarum menembus dinding, DNA mengalir masuk!)
          contract = Math.min(1, subP * 1.4);
          injectDepth = Math.min(1, subP * 1.4);
          fagY = cellTopY - 48 + contract * 15;
          dnaFill = Math.max(0, 1 - subP * 1.2);

          // Animasi aliran untai DNA emas keluar dari ujung jarum masuk ke sitoplasma bakteri!
          const streamLen = subP * 55;
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let k = 0; k <= 14; k++) {
            const sy = cellTopY + 12 + (k / 14) * streamLen;
            const sx = cx + Math.sin(k * 0.9 + simTime * 10) * 6;
            if (k === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          }
          ctx.stroke();

          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 11px Segoe UI';
          ctx.textAlign = 'left';
          ctx.fillText('← Injeksi DNA Virus ke Sitoplasma', cx + 16, cellTopY + 42);
        } else {
          // Tahap 3 & 4: Kapsid kosong (ghost phage) tertinggal di luar dinding sel
          contract = 1;
          injectDepth = 1;
          fagY = cellTopY - 33;
          dnaFill = 0;
        }

        // Gambar Bakteriofag Utama di atas membran sel
        if (splitOffset === 0) {
          drawBacteriophageT4(cx, fagY, 1.05, { contract, legBend, dnaFill, injectDepth });
        }
      }

      // ================== VISUALISASI SINTESIS, PERAKITAN & LISIS ==================
      if (s.cycle === 'lytic') {
        if (stageIdx === 2) {
          // Tahap 3 (Sintesis): Komponen kapsid, ekor, serabut & untai DNA disintesis terpisah
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 11px Segoe UI';
          ctx.textAlign = 'center';
          ctx.fillText('Sintesis Komponen Fag & Replikasi DNA', cx + 45, cellTopY + 25);

          for (let i = 0; i < 4; i++) {
            const px = cx - 10 + i * 38;
            const py = cellTopY + 55 + (i % 2) * 32;
            // Kepala kapsid kosong terpisah
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 2;
            ctx.strokeRect(px - 8, py - 8, 16, 16);
            // Untai DNA baru
            ctx.strokeStyle = '#fbbf24';
            ctx.beginPath(); ctx.moveTo(px - 12, py + 16); ctx.lineTo(px + 12, py + 16); ctx.stroke();
          }
        } else if (stageIdx === 3) {
          // Tahap 4 (Perakitan): Virion T4 utuh terakit di dalam sel bakteri
          for (let i = 0; i < 4; i++) {
            const vx = cx - 35 + i * 44;
            const vy = cellTopY + 62 + (i % 2) * 24;
            drawBacteriophageT4(vx, vy, 0.52, { contract: 0, legBend: 0, dnaFill: 1, injectDepth: 0 });
          }
        } else if (stageIdx === 4) {
          // Tahap 5 (Lisis): Dinding sel pecah, ratusan virion T4 berhamburan keluar!
          for (let i = 0; i < 6; i++) {
            const ang = (i / 6) * Math.PI * 2 + 0.3;
            const dist = 35 + subP * 85;
            const vx = cx + Math.cos(ang) * dist;
            const vy = (cellTopY + 65) + Math.sin(ang) * dist * 0.75;
            drawBacteriophageT4(vx, vy, 0.62, { contract: 0, legBend: 0, dnaFill: 1, injectDepth: 0 });
          }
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
      species: 'gram_pos',
      gramStep: 4,
      antibiotic: 'penicillin'
    },
    init(s) { s.gramStep = 4; },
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
      let zoneMm = 0;
      if (s.antibiotic === 'penicillin') zoneMm = s.species === 'gram_pos' ? 28 : 9;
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
          ? `<b>Mekanisme Gram-Positif:</b> Dinding sel tersusun atas <b>lapisan peptidoglikan sangat tebal (20–80 nm)</b>. Saat dibilas alkohol 96% (langkah 3), pori-pori peptidoglikan menyusut dan mengunci kompleks <b>Kristal Ungu–Iodin (Lugol)</b> sehingga tetap berwarna ungu. Antibiotik <b>Penisilin</b> menghambat enzim transpeptidase pembentuk ikatan silang peptidoglikan sehingga menghasilkan zona bening lebar (28 mm).`
          : `<b>Mekanisme Gram-Negatif:</b> Memiliki lapisan peptidoglikan tipis (2–7 nm) yang diapit <b>membran luar lipopolisakarida (LPS)</b>. Alkohol melarutkan membran luar lipid sehingga warna ungu luntur, lalu menyerap pewarna tandingan <b>Safranin</b> menjadi merah muda. Membran luar LPS juga melindungi sel dari penetrasi Penisilin.`
      );
    },
    draw(ctx, w, h, s, helpers) {
      const px = w * 0.34, py = h * 0.43;
      ctx.beginPath();
      ctx.arc(px, py, 92, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(234, 179, 8, 0.28)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.6)';
      ctx.stroke();

      let zoneRadius = 0;
      if (s.antibiotic === 'penicillin') zoneRadius = s.species === 'gram_pos' ? 54 : 19;
      if (s.antibiotic === 'tetracycline') zoneRadius = 46;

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
      ctx.fillText('Cawan Petri (Uji Kirby-Bauer)', px, py + 112);

      const mx = w * 0.71, my = h * 0.43;
      const cellCol = s.gramStep <= 2
        ? '#9333ea'
        : s.species === 'gram_pos'
        ? '#9333ea'
        : s.gramStep === 3 ? 'rgba(148,163,184,0.35)' : '#f43f5e';

      helpers.drawMicroscopeLens(ctx, mx, my, 92, 'Mikroskop Pewarnaan Gram (1000x)', () => {
        ctx.fillStyle = cellCol;
        for (let i = 0; i < 16; i++) {
          const ang = i * 2.1;
          const rad = (i % 4) * 18 + 12;
          const cx = mx + Math.cos(ang) * rad;
          const cy = my + Math.sin(ang) * rad;
          if (s.species === 'gram_pos') {
            ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 8, cy + 4, 6, 0, Math.PI * 2); ctx.fill();
          } else {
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
      helpers.setMeters(
        'Struktur Hifa', cur[0],
        'Alat Reproduksi', cur[1],
        'Pertumbuhan Miselium', `${s.hyphaeLen.toFixed(0)}%`,
        cur[2]
      );
      helpers.pushChart(s.hyphaeLen, s.humidity);
      helpers.setFeedback(
        `Divisi ${s.division.toUpperCase()} (${cur[2]})`,
        s.division === 'zygomycota'
          ? `<b>Zygomycota (<i>Rhizopus oryzae</i>):</b> Memiliki <b>hifa senositik</b> (tidak bersekat sehingga berinti banyak). Terdiri dari <b>rizoid</b> (akar semu penembus substrat mensekresi enzim hidrolitik), <b>stolon</b>, dan <b>sporangiofor</b> dengan kotak spora (sporangium) di ujungnya.`
          : s.division === 'ascomycota'
          ? `<b>Ascomycota (<i>Penicillium notatum</i>):</b> Memiliki <b>hifa bersepta</b> (bersekat dengan pori antar sel). Reproduksi aseksual menggunakan rantai <b>konidiospora</b> di ujung konidiofor bercabang seperti kuas, sedangkan reproduksi seksual menghasilkan 8 askospora di dalam kantung <b>askus</b>.`
          : `<b>Basidiomycota (<i>Volvariella volvacea</i>):</b> Jamur makroskopis dengan tubuh buah (<b>basidiokarp</b>) berbentuk payung terdiri dari tudung (<i>pileus</i>), bilah-bilah <b>lamela</b> penghasil basidiospora, cincin (<i>anulus</i>), dan tangkai (<i>stipe</i>).`
      );
    },
    draw(ctx, w, h, s) {
      const cx = w * 0.5, cy = h * 0.48;
      const scale = s.hyphaeLen / 100;

      ctx.fillStyle = 'rgba(120, 53, 15, 0.45)';
      ctx.fillRect(cx - 180, cy + 50, 360, 32);

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + 50);
        ctx.lineTo(cx + i * 32 * scale, cy + 76);
        ctx.stroke();
      }

      if (s.division === 'zygomycota') {
        const topY = cy + 50 - 115 * scale;
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, cy + 50);
        ctx.lineTo(cx, topY);
        ctx.stroke();

        ctx.fillStyle = '#9333ea';
        ctx.beginPath();
        ctx.arc(cx, topY, 18 * scale + 4, 0, Math.PI * 2);
        ctx.fill();

        // Spora-spora kecil di dalam & menyebar saat sporangium matang
        if (scale > 0.85) {
          ctx.fillStyle = '#fbbf24';
          for (let sp = 0; sp < 8; sp++) {
            const ang = (sp / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(ang) * 32, topY + Math.sin(ang) * 26, 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (s.division === 'ascomycota') {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        const topY = cy + 50 - 95 * scale;
        ctx.beginPath(); ctx.moveTo(cx, cy + 50); ctx.lineTo(cx, topY); ctx.stroke();
        for (let b = -2; b <= 2; b++) {
          ctx.beginPath();
          ctx.moveTo(cx, topY);
          ctx.lineTo(cx + b * 22 * scale, topY - 28 * scale);
          ctx.stroke();
          // Rantai konidiospora
          ctx.fillStyle = '#34d399';
          for (let c = 1; c <= 3; c++) {
            ctx.beginPath();
            ctx.arc(cx + b * 24 * scale, topY - 28 * scale - c * 7 * scale, 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        const topY = cy + 50 - 108 * scale;
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(cx - 10 * scale, topY, 20 * scale, 108 * scale);
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.ellipse(cx, topY, 68 * scale + 10, 26 * scale + 6, 0, Math.PI, 0);
        ctx.fill();
      }
    }
  }
};
