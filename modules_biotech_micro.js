// ================= 7 MODUL PRAKTIKUM BAB 1 & BAB 2 =================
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

      // Tabung Erlenmeyer & Balon Gas
      const cx = w / 2, cy = h / 2 + 30;
      ctx.fillStyle = `rgba(251, 191, 36, ${0.15 + (s.yeast / 150)})`;
      ctx.beginPath();
      ctx.moveTo(cx - 75, cy + 85);
      ctx.lineTo(cx + 75, cy + 85);
      ctx.lineTo(cx + 42, cy - 10);
      ctx.lineTo(cx - 42, cy - 10);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 25, cy - 85);
      ctx.lineTo(cx - 25, cy - 45);
      ctx.lineTo(cx - 80, cy + 90);
      ctx.lineTo(cx + 80, cy + 90);
      ctx.lineTo(cx + 25, cy - 45);
      ctx.lineTo(cx + 25, cy - 85);
      ctx.stroke();

      // Balon penampung CO2
      const balonR = 16 + rate * 0.34;
      ctx.fillStyle = "rgba(244, 63, 94, 0.72)";
      ctx.beginPath();
      ctx.arc(cx, cy - 88 - balonR * 0.7, balonR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`Gas CO₂: ${rate.toFixed(0)}%`, cx, cy - 85 - balonR * 0.7);

      // Gelembung CO2
      if (rate > 5 && Math.random() < rate / 110) {
        s.bubbles.push({ x: cx + (Math.random() - 0.5) * 90, y: cy + 75, r: 2 + Math.random() * 4 });
      }
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      s.bubbles.forEach(b => {
        b.y -= (1 + rate * 0.03) * dt * 45;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });
      s.bubbles = s.bubbles.filter(b => b.y > cy - 35);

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

      const cx = w / 2, cy = h / 2;
      // Tabung reaksi
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 35, cy - 110, 70, 220);
      ctx.fillStyle = "rgba(190, 18, 60, 0.55)";
      ctx.fillRect(cx - 33, cy + 30, 66, 78);

      // Busa O2 & Bara api
      const foamH = activity * 1.1;
      ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
      ctx.fillRect(cx - 33, cy + 30 - foamH, 66, foamH);

      // Lidi bara api di atas tabung
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + 55, cy - 135);
      ctx.lineTo(cx, cy - 55);
      ctx.stroke();

      if (activity > 55) {
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(cx, cy - 55, 11 + Math.sin(Date.now() * 0.02) * 3, 0, Math.PI * 2);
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
    state: { light: 75, co2: 60, color: "white", bubbles: [] },
    init() {
      this.state = { light: 75, co2: 60, color: "white", bubbles: [] };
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

      const cx = w / 2, cy = h / 2 + 20;
      // Gelas beker & corong terbalik
      ctx.fillStyle = "rgba(14, 165, 233, 0.2)";
      ctx.fillRect(cx - 100, cy - 80, 200, 170);
      ctx.strokeStyle = "#38bdf8";
      ctx.strokeRect(cx - 100, cy - 80, 200, 170);

      // Tanaman Hydrilla
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 75);
      ctx.lineTo(cx, cy - 10);
      ctx.stroke();

      // Cahaya
      const glow = s.color === "red" ? "rgba(244,63,94,0.25)" : s.color === "green" ? "rgba(34,197,94,0.22)" : "rgba(253,224,71,0.25)";
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(110, 70, 25 + s.light * 0.35, 0, Math.PI * 2);
      ctx.fill();

      if (Math.random() < o2Rate / 95) {
        s.bubbles.push({ x: cx + (Math.random() - 0.5) * 24, y: cy - 15 });
      }
      ctx.fillStyle = "#e0f2fe";
      s.bubbles.forEach(b => {
        b.y -= (1.5 + o2Rate * 0.03) * dt * 45;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      s.bubbles = s.bubbles.filter(b => b.y > cy - 105);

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
      s.stage = Math.min(100, s.stage + dt * 11);
      const sl = document.getElementById('vir-slider');
      if (sl) sl.value = Math.round(s.stage);
      const lbl = document.getElementById('v-vir-s');
      if (lbl) lbl.textContent = Math.round(s.stage) + "%";

      const cx = w / 2, cy = h / 2 + 20;
      const isLysing = s.mode === "lytic" && s.stage > 82;

      // Sel bakteri E. coli inang
      ctx.strokeStyle = isLysing ? "#f43f5e" : "#34d399";
      ctx.lineWidth = 4;
      ctx.setLineDash(isLysing ? [12, 8] : []);
      ctx.beginPath();
      ctx.roundRect(cx - 135, cy - 65, 270, 130, 60);
      ctx.stroke();
      ctx.setLineDash([]);

      // Bakteriofag T4 di puncak sel
      const fagY = s.stage < 20 ? cy - 125 + s.stage * 2.2 : cy - 82;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(cx, fagY - 22, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - 3, fagY - 8, 6, 22);

      // Virion di dalam sel
      const virCount = s.mode === "lytic" && s.stage > 45 ? Math.floor((s.stage - 45) / 5) : 0;
      ctx.fillStyle = "#fbbf24";
      for (let i = 0; i < virCount; i++) {
        const vx = cx - 85 + (i % 6) * 32;
        const vy = cy - 20 + Math.floor(i / 6) * 35;
        ctx.beginPath();
        ctx.arc(vx, vy, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      const steps = s.mode === "lytic"
        ? ["1. Adsorpsi", "2. Injeksi DNA", "3. Sintesis & Eklifase", "4. Perakitan Virion", "5. Lisis Sel Inang"]
        : ["1. Adsorpsi", "2. Injeksi DNA", "3. Penggabungan Profag", "4. Pembelahan Bakteri", "5. Sel Anakan Membawa Profag"];
      const idx = Math.min(4, Math.floor(s.stage / 20));

      return {
        m1: steps[idx].split(".")[0], m2: virCount + " Virion", m3: isLysing ? "0% (Lisis)" : "100%", m4: s.mode === "lytic" ? "Litik" : "Lisogenik", chartVal: s.stage,
        title: `Siklus ${s.mode === "lytic" ? "Litik" : "Lisogenik"} — ${steps[idx]}`,
        desc: s.mode === "lytic"
          ? "Virion mengambil alih mesin sintesis bakteri dan menghancurkan dinding sel inang (lisis) untuk melepaskan ratusan virus baru."
          : "DNA virus menyisip ke kromosom bakteri membentuk profag tanpa melisiskan inang; ikut terkopi setiap bakteri membelah."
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
      const color = s.type === "gram_pos" ? "#9333ea" : s.type === "gram_neg" ? "#f43f5e" : "#f59e0b";
      const wallThick = s.type === "gram_pos" ? 12 : 4;

      ctx.strokeStyle = color;
      ctx.lineWidth = wallThick;
      ctx.beginPath();
      ctx.roundRect(cx - 110, cy - 45, 220, 90, 45);
      ctx.stroke();

      ctx.fillStyle = "#38bdf8";
      ctx.font = "12px monospace";
      ctx.textAlign = "center";
      ctx.fillText(s.type === "archaea" ? "Pseudopeptidoglikan + Lipid Eter" : `Peptidoglikan (${s.type === "gram_pos" ? "Tebal" : "Tipis + LPS"})`, cx, cy + 4);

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
      const targetX = s.org === "euglena" ? (w / 2) + (s.light - 50) * 2.2 : w / 2 + Math.sin(Date.now() * 0.002) * 55;
      s.pos += (targetX - (s.pos || w / 2)) * dt * 2;
      const cy = h / 2;

      ctx.fillStyle = s.org === "euglena" ? "#22c55e" : "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(s.pos, cy, s.org === "amoeba" ? 48 : 65, 28, 0, 0, Math.PI * 2);
      ctx.fill();

      const tool = s.org === "paramecium" ? "Silia" : s.org === "euglena" ? "Flagela + Stigma" : "Pseudopodia";
      return {
        m1: s.org.toUpperCase(), m2: tool, m3: s.org === "euglena" ? "Positif" : "Netral", m4: "Aktif", chartVal: s.light,
        title: `Protista: ${s.org.charAt(0).toUpperCase() + s.org.slice(1)}`,
        desc: "Euglena memiliki bintik mata (stigma) dan kloroplas sehingga bergerak mendekati cahaya (fototaksis positif) untuk berfotosintesis."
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
      // Cawan petri
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(cx, cy, 130, 0, Math.PI * 2);
      ctx.fill();

      const zone = s.penicillin ? 52 : 0;
      if (s.penicillin) {
        ctx.fillStyle = "rgba(2, 6, 23, 0.85)";
        ctx.beginPath();
        ctx.arc(cx, cy, zone, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#34d399";
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fill();
      }

      return {
        m1: s.hum + "%", m2: zone + " mm", m3: s.hum + "%", m4: s.penicillin ? "Terhambat" : "Tumbuh", chartVal: zone,
        title: "Antibiosis Jamur Penicillium notatum",
        desc: "Penicillium menghasilkan antibiotik penisilin yang menghambat sintesis dinding sel peptidoglikan bakteri di sekitarnya, membentuk zona bening."
      };
    }
  }
};
