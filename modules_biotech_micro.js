

// ================= 7 MODUL PRAKTIKUM BAB 1 & BAB 2 (REALISTIS) =================
const MODULES_BIOTECH_MICRO = {
  fermentation: {
    name: "1. Bioteknologi Konvensional (Fermentasi Anaerob)",
    category: "biotech",
    m1: "Suhu Inkubasi", m2: "pH Media", m3: "Produksi Gas CO2",
    state: { temp: 32, ph: 5.0, yeast: 0, bubbles: [] },
    init() {
      this.state = { temp: 32, ph: 5.0, yeast: 0, bubbles: [] };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="control-label"><span>Suhu Inkubator</span><span class="val" id="v-temp">32 °C</span></div>
          <input type="range" min="15" max="65" value="32" oninput="LAB_MODULES.fermentation.state.temp=+this.value; document.getElementById('v-temp').textContent=this.value+' °C'">
          <div class="control-label" style="margin-top:4px;"><span>Derajat Keasaman (pH)</span><span class="val" id="v-ph">5.0</span></div>
          <input type="range" min="2" max="9" step="0.5" value="5.0" oninput="LAB_MODULES.fermentation.state.ph=+this.value; document.getElementById('v-ph').textContent=this.value">
          <div class="btn-row" style="margin-top:6px;">
            <button class="ui-btn green-active" onclick="LAB_MODULES.fermentation.state.yeast=Math.min(100, LAB_MODULES.fermentation.state.yeast+35)">🧫 Tuang Starter Ragi (+35%)</button>
            <button class="ui-btn" onclick="LAB_MODULES.fermentation.state.yeast=0">🔄 Kosongkan</button>
          </div>
        </div>`;
    },
    onHandInput(hand) {
      if (hand.isPinching || hand.tiltAngle > 0.35) {
        this.state.yeast = Math.min(100, this.state.yeast + 1.2);
      }
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const tempEff = Math.max(0, 1 - Math.abs(s.temp - 32) / 25);
      const phEff = Math.max(0, 1 - Math.abs(s.ph - 5.0) / 3.5);
      const rate = (s.yeast / 100) * tempEff * phEff * 100;

      const cx = w / 2, cy = h / 2 + 40;

      // Meja lab samar
      ctx.fillStyle = "rgba(30,41,59,0.7)";
      ctx.fillRect(cx - 160, cy + 92, 320, 8);

      // Cairan substrat glukosa + ragi di dalam Erlenmeyer
      const liqGrad = ctx.createLinearGradient(cx, cy - 10, cx, cy + 90);
      liqGrad.addColorStop(0, `rgba(251,191,36,${0.25 + s.yeast / 250})`);
      liqGrad.addColorStop(1, `rgba(180,83,9,${0.45 + s.yeast / 220})`);
      ctx.fillStyle = liqGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy - 6);
      ctx.lineTo(cx + 46, cy - 6);
      ctx.lineTo(cx + 80, cy + 88);
      ctx.quadraticCurveTo(cx, cy + 96, cx - 80, cy + 88);
      ctx.closePath();
      ctx.fill();

      // Endapan sel ragi di dasar
      if (s.yeast > 0) {
        ctx.fillStyle = `rgba(254,243,199,${0.3 + s.yeast / 160})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 82, 58, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lapisan busa di permukaan cairan
      if (rate > 12) {
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        for (let i = -36; i <= 36; i += 10) {
          ctx.beginPath();
          ctx.arc(cx + i, cy - 6, 4 + (rate / 40), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Gelembung CO2 naik
      if (rate > 4 && Math.random() < rate / 90) {
        s.bubbles.push({ x: cx + (Math.random() - 0.5) * 90, y: cy + 78, r: 2 + Math.random() * 3.5 });
      }
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      s.bubbles.forEach(b => {
        b.y -= (1.2 + rate * 0.035) * dt * 45;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });
      s.bubbles = s.bubbles.filter(b => b.y > cy - 10);

      // Dinding kaca Erlenmeyer + kilap
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 82);
      ctx.lineTo(cx - 24, cy - 42);
      ctx.lineTo(cx - 82, cy + 88);
      ctx.quadraticCurveTo(cx, cy + 98, cx + 82, cy + 88);
      ctx.lineTo(cx + 24, cy - 42);
      ctx.lineTo(cx + 24, cy - 82);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 60, cy + 72);
      ctx.lineTo(cx - 28, cy - 15);
      ctx.stroke();

      // Balon penampung CO2
      const balonR = 16 + rate * 0.36;
      const balonGrad = ctx.createRadialGradient(cx - 8, cy - 95 - balonR * 0.85, 5, cx, cy - 85 - balonR * 0.72, balonR);
      balonGrad.addColorStop(0, "#fda4af");
      balonGrad.addColorStop(1, "#e11d48");
      ctx.fillStyle = balonGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 84 - balonR * 0.75, balonR * 0.92, balonR, 0, 0, Math.PI * 2);
      ctx.fill();

      // Leher karet balon
      ctx.fillStyle = "#be123c";
      ctx.fillRect(cx - 26, cy - 86, 52, 8);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`CO₂: ${rate.toFixed(0)}%`, cx, cy - 80 - balonR * 0.75);

      const status = s.temp > 52 ? "Enzim Denaturasi" : rate > 60 ? "Fermentasi Optimum" : s.yeast === 0 ? "Belum Ada Ragi" : "Laju Rendah";
      return {
        m1: s.temp + " °C", m2: s.ph.toFixed(1), m3: rate.toFixed(1) + " mL/m", m4: status, chartVal: rate,
        title: "Fermentasi Alkohol (Saccharomyces cerevisiae)",
        desc: `C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂ + 2 ATP. Starter ragi: ${s.yeast.toFixed(0)}%. Suhu optimum ragi adalah 30–35°C pada pH asam ringan (4.5–5.5).`
      };
    }
  },

  enzyme_catalase: {
    name: "2. Uji Aktivitas Enzim Katalase (Ekstrak Hati + H2O2)",
    category: "biotech",
    m1: "Suhu Tabung", m2: "pH Larutan", m3: "Gelembung O2",
    state: { temp: 37, ph: 7, h2o2: true, bubbles: [] },
    init() {
      this.state = { temp: 37, ph: 7, h2o2: true, bubbles: [] };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="control-label"><span>Suhu Perlakuan</span><span class="val" id="v-cat-t">37 °C</span></div>
          <input type="range" min="0" max="80" value="37" oninput="LAB_MODULES.enzyme_catalase.state.temp=+this.value; document.getElementById('v-cat-t').textContent=this.value+' °C'">
          <div class="control-label" style="margin-top:4px;"><span>pH Ekstrak Hati</span><span class="val" id="v-cat-p">7.0</span></div>
          <input type="range" min="2" max="12" step="1" value="7" oninput="LAB_MODULES.enzyme_catalase.state.ph=+this.value; document.getElementById('v-cat-p').textContent=this.value">
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const tFactor = s.temp > 55 ? 0 : Math.max(0.05, 1 - Math.abs(s.temp - 37) / 35);
      const pFactor = Math.max(0.05, 1 - Math.abs(s.ph - 7) / 4.5);
      const activity = tFactor * pFactor * 100;

      const cx = w / 2, cy = h / 2 + 10;

      // Ekstrak hati ayam (merah gelap)
      ctx.fillStyle = "rgba(159, 18, 57, 0.8)";
      ctx.beginPath();
      ctx.roundRect(cx - 32, cy + 28, 64, 72, [0, 0, 32, 32]);
      ctx.fill();

      // Busa O2 berlapis gelembung
      const foamH = Math.min(130, activity * 1.15);
      if (foamH > 3) {
        ctx.fillStyle = "rgba(241, 245, 249, 0.88)";
        ctx.fillRect(cx - 32, cy + 28 - foamH, 64, foamH);
        ctx.fillStyle = "#cbd5e1";
        for (let i = 0; i < Math.floor(foamH / 7); i++) {
          const bx = cx - 22 + ((i * 17) % 44);
          const by = cy + 24 - ((i * 9) % Math.max(10, foamH));
          ctx.beginPath();
          ctx.arc(bx, by, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Tabung reaksi kaca melengkung
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 34, cy - 115);
      ctx.lineTo(cx - 34, cy + 68);
      ctx.arc(cx, cy + 68, 34, Math.PI, 0, true);
      ctx.lineTo(cx + 34, cy - 115);
      ctx.stroke();

      // Lidi bara api di mulut tabung
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + 58, cy - 140);
      ctx.lineTo(cx, cy - 52);
      ctx.stroke();

      // Nyala / bara api sesuai oksigen
      if (activity > 55) {
        const flicker = Math.sin(Date.now() * 0.025) * 3;
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.ellipse(cx, cy - 54, 12 + flicker * 0.5, 18 + flicker, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.ellipse(cx, cy - 52, 6, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(cx, cy - 52, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      const status = s.temp > 55 ? "Denaturasi Total" : activity > 65 ? "Bara Menyala Terang" : "Bara Redup";
      return {
        m1: s.temp + " °C", m2: "pH " + s.ph, m3: activity.toFixed(0) + "%", m4: status, chartVal: activity,
        title: "Enzim Katalase: 2 H₂O₂ → 2 H₂O + O₂",
        desc: "Katalase pada peroksisom hati memecah hidrogen peroksida beracun menjadi air dan oksigen (menyala pada uji bara api). Suhu >55°C merusak struktur tersier protein enzim."
      };
    }
  },

  photosynthesis: {
    name: "3. Fotosintesis Ingenhousz (Hydrilla verticillata)",
    category: "biotech",
    m1: "Intensitas Cahaya", m2: "Kadar NaHCO3", m3: "Gelembung O2",
    state: { light: 75, co2: 60, color: "white", bubbles: [], gasLevel: 0 },
    init() {
      this.state = { light: 75, co2: 60, color: "white", bubbles: [], gasLevel: 0 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="control-label"><span>Intensitas Cahaya Lampu</span><span class="val" id="v-pho-l">75%</span></div>
          <input type="range" min="0" max="100" value="75" oninput="LAB_MODULES.photosynthesis.state.light=+this.value; document.getElementById('v-pho-l').textContent=this.value+'%'">
          <div class="control-label" style="margin-top:4px;"><span>Kadar CO₂ (NaHCO₃)</span><span class="val" id="v-pho-c">60%</span></div>
          <input type="range" min="10" max="100" value="60" oninput="LAB_MODULES.photosynthesis.state.co2=+this.value; document.getElementById('v-pho-c').textContent=this.value+'%'">
          <div class="btn-row" style="margin-top:5px;">
            <button class="ui-btn" onclick="LAB_MODULES.photosynthesis.state.color='white'">⚪ Putih</button>
            <button class="ui-btn" onclick="LAB_MODULES.photosynthesis.state.color='red'">🔴 Merah</button>
            <button class="ui-btn" onclick="LAB_MODULES.photosynthesis.state.color='green'">🟢 Hijau</button>
          </div>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const specFactor = s.color === "white" ? 1.0 : s.color === "red" ? 0.92 : 0.25;
      const o2Rate = Math.min(s.light, s.co2 * 1.1) * specFactor;
      s.gasLevel = Math.min(48, s.gasLevel + o2Rate * dt * 0.04);

      const cx = w / 2, cy = h / 2 + 25;

      // Lampu sorot
      const glow = s.color === "red" ? "rgba(244,63,94,0.28)" : s.color === "green" ? "rgba(34,197,94,0.22)" : "rgba(253,224,71,0.28)";
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(95, 65);
      ctx.lineTo(cx - 50, cy - 60);
      ctx.lineTo(cx - 50, cy + 80);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = s.color === "red" ? "#f43f5e" : s.color === "green" ? "#22c55e" : "#fde047";
      ctx.beginPath();
      ctx.arc(95, 65, 16 + s.light * 0.14, 0, Math.PI * 2);
      ctx.fill();

      // Gelas beker berisi air
      ctx.fillStyle = "rgba(14, 165, 233, 0.22)";
      ctx.fillRect(cx - 95, cy - 72, 190, 160);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 95, cy - 82);
      ctx.lineTo(cx - 95, cy + 88);
      ctx.lineTo(cx + 95, cy + 88);
      ctx.lineTo(cx + 95, cy - 82);
      ctx.stroke();

      // Tanaman Hydrilla bertingkat daun
      ctx.strokeStyle = "#16a34a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 82);
      ctx.lineTo(cx, cy - 12);
      ctx.stroke();
      for (let ly = cy + 68; ly >= cy - 2; ly -= 14) {
        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.ellipse(cx - 14, ly, 12, 4, -0.35, 0, Math.PI * 2);
        ctx.ellipse(cx + 14, ly - 3, 12, 4, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // Corong kaca terbalik
      ctx.strokeStyle = "rgba(226,232,240,0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 60, cy + 82);
      ctx.lineTo(cx - 14, cy - 20);
      ctx.lineTo(cx - 14, cy - 55);
      ctx.moveTo(cx + 60, cy + 82);
      ctx.lineTo(cx + 14, cy - 20);
      ctx.lineTo(cx + 14, cy - 55);
      ctx.stroke();

      // Tabung reaksi penampung O2 di atas corong
      ctx.fillStyle = "rgba(226,232,240,0.85)";
      ctx.fillRect(cx - 16, cy - 118, 32, s.gasLevel);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - 16, cy - 118, 32, 68);

      // Gelembung O2 naik ke tabung
      if (Math.random() < o2Rate / 90) {
        s.bubbles.push({ x: cx + (Math.random() - 0.5) * 18, y: cy + 10 });
      }
      ctx.fillStyle = "#e0f2fe";
      s.bubbles.forEach(b => {
        b.y -= (1.5 + o2Rate * 0.03) * dt * 45;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
      s.bubbles = s.bubbles.filter(b => b.y > cy - 115 + s.gasLevel);

      return {
        m1: s.light + "%", m2: s.co2 + "% CO2", m3: Math.round(o2Rate * 0.6) + " g/mnt", m4: s.color === "green" ? "Dipantulkan" : "Aktif", chartVal: o2Rate,
        title: "Percobaan Ingenhousz: 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂",
        desc: "Klorofil a & b menyerap cahaya merah dan biru secara efektif, sedangkan cahaya hijau sebagian besar dipantulkan sehingga laju oksigen turun drastis."
      };
    }
  },

  virus: {
    name: "4. Siklus Replikasi Bakteriofag T4 (Litik & Lisogenik)",
    category: "micro",
    m1: "Tahap Siklus", m2: "Virion Baru", m3: "Integritas Inang",
    state: { mode: "lytic", stage: 0 },
    init() {
      this.state = { mode: "lytic", stage: 0 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="btn-row">
            <button class="ui-btn danger-active" onclick="LAB_MODULES.virus.state.mode='lytic'; LAB_MODULES.virus.state.stage=0">💥 Siklus Litik</button>
            <button class="ui-btn active" onclick="LAB_MODULES.virus.state.mode='lysogenic'; LAB_MODULES.virus.state.stage=0">🧬 Siklus Lisogenik</button>
          </div>
          <div class="control-label" style="margin-top:6px;"><span>Progres Tahapan</span><span class="val" id="v-vir-s">0%</span></div>
          <input type="range" id="vir-slider" min="0" max="100" value="0" oninput="LAB_MODULES.virus.state.stage=+this.value">
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      s.stage = Math.min(100, s.stage + dt * 10);
      const sl = document.getElementById('vir-slider');
      if (sl) sl.value = Math.round(s.stage);
      const lbl = document.getElementById('v-vir-s');
      if (lbl) lbl.textContent = Math.round(s.stage) + "%";

      const cx = w / 2, cy = h / 2 + 28;
      const isLysing = s.mode === "lytic" && s.stage > 82;

      const drawT4 = (x, y, sc = 1, empty = false) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(sc, sc);
        // Serabut ekor
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.8;
        [[-1, 1], [1, 1]].forEach(([dir]) => {
          ctx.beginPath();
          ctx.moveTo(dir * 6, 12);
          ctx.lineTo(dir * 16, 4);
          ctx.lineTo(dir * 22, 20);
          ctx.stroke();
        });
        // Selubung ekor berulir
        ctx.fillStyle = "#10b981";
        ctx.fillRect(-4, -8, 8, 20);
        // Lempeng dasar
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(-8, 10, 16, 3);
        // Kepala ikosahedral
        ctx.fillStyle = empty ? "rgba(56,189,248,0.28)" : "#0ea5e9";
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 - Math.PI / 6;
          const px = Math.cos(a) * 13, py = -20 + Math.sin(a) * 15;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };

      // Sel bakteri E. coli inang
      ctx.fillStyle = "rgba(16,185,129,0.12)";
      ctx.strokeStyle = isLysing ? "#f43f5e" : "#34d399";
      ctx.lineWidth = 5;
      ctx.setLineDash(isLysing ? [12, 9] : []);
      ctx.beginPath();
      ctx.roundRect(cx - 140, cy - 62, 280, 124, 62);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Kromosom bakteri (lingkaran biru samar)
      ctx.strokeStyle = "rgba(56,189,248,0.45)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx - 45, cy, 42, 22, 0.2, 0, Math.PI * 2);
      ctx.stroke();

      // Profag menyisip (khusus lisogenik > 40%)
      if (s.mode === "lysogenic" && s.stage > 40) {
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx - 45, cy, 24, -0.4, 0.9);
        ctx.stroke();
      }

      // Bakteriofag T4 utama menempel di permukaan
      const fagY = s.stage < 18 ? cy - 125 + s.stage * 2.5 : cy - 80;
      drawT4(cx, fagY, 1.05, s.stage > 26);

      // DNA virus disuntikkan ke dalam sel
      if (s.stage > 18 && s.stage < 45) {
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const depth = (s.stage - 18) * 1.8;
        ctx.moveTo(cx, cy - 62);
        ctx.quadraticCurveTo(cx + 8, cy - 62 + depth * 0.5, cx, cy - 62 + depth);
        ctx.stroke();
      }

      // Perakitan virion T4 baru di dalam sel (siklus litik)
      const virCount = s.mode === "lytic" && s.stage > 45 ? Math.floor((s.stage - 45) / 7) : 0;
      for (let i = 0; i < virCount; i++) {
        const vx = cx + 12 + (i % 4) * 32 + (isLysing ? (i % 2 === 0 ? -18 : 22) : 0);
        const vy = cy - 10 + Math.floor(i / 4) * 34 + (isLysing ? -24 : 0);
        drawT4(vx, vy, 0.52, false);
      }

      const steps = s.mode === "lytic"
        ? ["1. Adsorpsi", "2. Injeksi DNA", "3. Sintesis & Eklifase", "4. Perakitan Virion", "5. Lisis Sel Inang"]
        : ["1. Adsorpsi", "2. Injeksi DNA", "3. Penggabungan Profag", "4. Pembelahan Bakteri", "5. Sel Anakan Membawa Profag"];
      const idx = Math.min(4, Math.floor(s.stage / 20));

      return {
        m1: steps[idx].split(".")[0], m2: virCount + " Virion", m3: isLysing ? "0% (Lisis)" : "100%", m4: s.mode === "lytic" ? "Litik" : "Lisogenik", chartVal: s.stage,
        title: `Siklus ${s.mode === "lytic" ? "Litik" : "Lisogenik"} — ${steps[idx]}`,
        desc: s.mode === "lytic"
          ? "Virion T4 menempel pada reseptor E. coli, menyuntikkan DNA, merakit virion baru, lalu melisiskan dinding sel inang."
          : "DNA virus menyisip ke kromosom bakteri membentuk profag (merah) tanpa melisiskan inang; ikut terkopi setiap bakteri membelah."
      };
    }
  },

  bacteria: {
    name: "5. Identifikasi Bakteri Gram & Archaea Ekstremofil",
    category: "micro",
    m1: "Jenis Bakteri", m2: "Suhu Habitat", m3: "Ketahanan",
    state: { type: "gram_pos", temp: 37 },
    init() {
      this.state = { type: "gram_pos", temp: 37 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="btn-row">
            <button class="ui-btn active" onclick="LAB_MODULES.bacteria.state.type='gram_pos'">🟣 Gram +</button>
            <button class="ui-btn danger-active" onclick="LAB_MODULES.bacteria.state.type='gram_neg'">🔴 Gram -</button>
            <button class="ui-btn amber-active" onclick="LAB_MODULES.bacteria.state.type='archaea'">🌋 Archaea</button>
          </div>
          <div class="control-label" style="margin-top:6px;"><span>Suhu Lingkungan</span><span class="val" id="v-bac-t">37 °C</span></div>
          <input type="range" min="10" max="105" value="37" oninput="LAB_MODULES.bacteria.state.temp=+this.value; document.getElementById('v-bac-t').textContent=this.value+' °C'">
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const cx = w / 2, cy = h / 2;

      // Flagela bergerak
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= 75; x += 4) {
        const fy = Math.sin(x * 0.16 - Date.now() * 0.008) * 12;
        if (x === 0) ctx.moveTo(cx + 110, cy); else ctx.lineTo(cx + 110 + x, cy + fy);
      }
      ctx.stroke();

      // Pili di sekeliling
      ctx.strokeStyle = "rgba(203,213,225,0.6)";
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10;
        const px = cx + Math.cos(a) * 112;
        const py = cy + Math.sin(a) * 48;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(cx + Math.cos(a) * 128, cy + Math.sin(a) * 62);
        ctx.stroke();
      }

      // Lapisan dinding sel sesuai tipe
      if (s.type === "gram_pos") {
        // Peptidoglikan tebal ungu (kristal violet)
        ctx.fillStyle = "rgba(147,51,234,0.22)";
        ctx.strokeStyle = "#9333ea";
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.roundRect(cx - 112, cy - 48, 224, 96, 48); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#e9d5ff"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(cx - 98, cy - 34, 196, 68, 34); ctx.stroke();
      } else if (s.type === "gram_neg") {
        // Membran luar LPS merah muda + peptidoglikan tipis
        ctx.fillStyle = "rgba(244,63,94,0.2)";
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(cx - 114, cy - 50, 228, 100, 50); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#fb7185"; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.roundRect(cx - 104, cy - 40, 208, 80, 40); ctx.stroke(); ctx.setLineDash([]);
      } else {
        // Archaea ekstremofil: ikatan eter tahan panas
        ctx.fillStyle = "rgba(245,158,11,0.22)";
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.roundRect(cx - 112, cy - 48, 224, 96, 48); ctx.fill(); ctx.stroke();
      }

      // DNA Nukleoid di dalam
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let x = -52; x <= 52; x += 5) {
        const dy = Math.sin(x * 0.2) * 12;
        if (x === -52) ctx.moveTo(cx + x, cy + dy); else ctx.lineTo(cx + x, cy + dy);
      }
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        s.type === "archaea" ? "Pseudopeptidoglikan + Lipid Eter" : (s.type === "gram_pos" ? "Peptidoglikan Tebal (Ungu)" : "Membran Luar LPS + Peptidoglikan Tipis"),
        cx, cy + 72
      );

      const survive = s.type === "archaea" ? (s.temp > 60 ? 100 : 45) : (s.temp < 55 ? 95 : 10);
      return {
        m1: s.type.toUpperCase(), m2: s.temp + " °C", m3: survive + "%", m4: survive > 60 ? "Bertahan" : "Lisis", chartVal: survive,
        title: "Struktur Dinding Sel Eubacteria vs Archaebacteria",
        desc: "Bakteri Gram-positif menahan kristal violet (ungu) karena peptidoglikan tebal. Archaea termofilik bertahan hingga >90°C karena ikatan eter membran."
      };
    }
  },

  protista: {
    name: "6. Keragaman Protista Air Tawar (Amoeba, Paramecium, Euglena)",
    category: "micro",
    m1: "Spesimen", m2: "Alat Gerak", m3: "Fototaksis",
    state: { org: "paramecium", light: 70, pos: 0 },
    init() {
      this.state = { org: "paramecium", light: 70, pos: 0 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="btn-row">
            <button class="ui-btn active" onclick="LAB_MODULES.protista.state.org='paramecium'">Paramecium</button>
            <button class="ui-btn green-active" onclick="LAB_MODULES.protista.state.org='euglena'">Euglena</button>
            <button class="ui-btn amber-active" onclick="LAB_MODULES.protista.state.org='amoeba'">Amoeba</button>
          </div>
          <div class="control-label" style="margin-top:6px;"><span>Cahaya Sisi Kanan</span><span class="val" id="v-pro-l">70%</span></div>
          <input type="range" min="0" max="100" value="70" oninput="LAB_MODULES.protista.state.light=+this.value; document.getElementById('v-pro-l').textContent=this.value+'%'">
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const targetX = s.org === "euglena" ? (w / 2) + (s.light - 50) * 2.2 : w / 2 + Math.sin(Date.now() * 0.002) * 50;
      s.pos += (targetX - (s.pos || w / 2)) * dt * 2;
      const cy = h / 2;
      const t = Date.now() * 0.006;

      ctx.save();
      ctx.translate(s.pos, cy);

      if (s.org === "paramecium") {
        // Silia bergetar di sekeliling
        ctx.strokeStyle = "rgba(186,230,253,0.75)";
        ctx.lineWidth = 1.5;
        for (let a = 0; a < Math.PI * 2; a += 0.25) {
          const x0 = Math.cos(a) * 66, y0 = Math.sin(a) * 28;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 * 1.15 + Math.sin(t + a * 3) * 3, y0 * 1.25); ctx.stroke();
        }
        ctx.fillStyle = "rgba(56,189,248,0.6)";
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 66, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Makronukleus
        ctx.fillStyle = "#1e3a8a";
        ctx.beginPath(); ctx.ellipse(-10, -2, 16, 8, 0.2, 0, Math.PI * 2); ctx.fill();
        // Vakuola kontraktil bintang
        ctx.fillStyle = "#fde047";
        ctx.beginPath(); ctx.arc(34, 0, 6, 0, Math.PI * 2); ctx.fill();
      } else if (s.org === "euglena") {
        // Flagela panjang bergerak
        ctx.strokeStyle = "#bef264";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = 0; x <= 55; x += 4) {
          const fy = Math.sin(x * 0.2 - t * 2) * 8;
          if (x === 0) ctx.moveTo(58, 0); else ctx.lineTo(58 + x, fy);
        }
        ctx.stroke();
        // Tubuh hijau lonjong
        ctx.fillStyle = "rgba(34,197,94,0.72)";
        ctx.strokeStyle = "#bbf7d0";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 60, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Stigma (bintik mata merah)
        ctx.fillStyle = "#ef4444";
        ctx.beginPath(); ctx.arc(38, -6, 4.5, 0, Math.PI * 2); ctx.fill();
      } else {
        // Amoeba dengan pseudopodia dinamis
        ctx.fillStyle = "rgba(56,189,248,0.45)";
        ctx.strokeStyle = "#bae6fd";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.2) {
          const r = 38 + Math.sin(a * 4 + t * 0.5) * 14 + Math.cos(a * 3 - t * 0.3) * 8;
          const px = Math.cos(a) * r, py = Math.sin(a) * r * 0.8;
          if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#1d4ed8";
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      const tool = s.org === "paramecium" ? "Silia" : s.org === "euglena" ? "Flagela + Stigma" : "Pseudopodia";
      return {
        m1: s.org.toUpperCase(), m2: tool, m3: s.org === "euglena" ? "Positif" : "Netral", m4: "Aktif", chartVal: s.light,
        title: `Protista: ${s.org.charAt(0).toUpperCase() + s.org.slice(1)}`,
        desc: "Euglena memiliki bintik mata (stigma merah) dan kloroplas sehingga bergerak mendekati cahaya (fototaksis positif) untuk berfotosintesis."
      };
    }
  },

  fungi: {
    name: "7. Pertumbuhan Hifa Fungi & Uji Daya Hambat Penicillium",
    category: "micro",
    m1: "Kelembapan", m2: "Zona Bening", m3: "Pertumbuhan Hifa",
    state: { hum: 80, penicillin: true },
    init() {
      this.state = { hum: 80, penicillin: true };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="control-label"><span>Kelembapan Substrat</span><span class="val" id="v-fun-h">80%</span></div>
          <input type="range" min="20" max="100" value="80" oninput="LAB_MODULES.fungi.state.hum=+this.value; document.getElementById('v-fun-h').textContent=this.value+'%'">
          <button class="ui-btn green-active full-btn" style="margin-top:6px;" onclick="LAB_MODULES.fungi.state.penicillin=!LAB_MODULES.fungi.state.penicillin">💊 Toggle Koloni Penicillium</button>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const cx = w / 2, cy = h / 2;

      // Cawan petri kaca + media agar
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, 132, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Koloni bakteri kuning merata di media agar
      ctx.fillStyle = "rgba(250,204,21,0.28)";
      ctx.beginPath(); ctx.arc(cx, cy, 124, 0, Math.PI * 2); ctx.fill();

      const zone = s.penicillin ? 54 : 0;
      if (s.penicillin) {
        // Zona bening (clear zone) tanpa bakteri
        ctx.fillStyle = "#0f172a";
        ctx.beginPath(); ctx.arc(cx, cy, zone, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(56,189,248,0.4)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Koloni jamur Penicillium hijau kebiruan bertepi putih
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0d9488";
        ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
      }

      return {
        m1: s.hum + "%", m2: zone + " mm", m3: s.hum + "%", m4: s.penicillin ? "Terhambat" : "Tumbuh", chartVal: zone,
        title: "Antibiosis Jamur Penicillium notatum",
        desc: "Penicillium menghasilkan antibiotik penisilin yang menghambat sintesis dinding sel peptidoglikan bakteri di sekitarnya, membentuk zona bening."
      };
    }
  }
};
