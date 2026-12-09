// ================= 7 MODUL PRAKTIKUM BAB 3, BAB 4 & BAB 5 =================
const MODULES_CELL_PHYSIO_GEN = {
  osmosis: {
    name: "8. Transpor Membran: Osmosis pada Sel Tumbuhan & Eritrosit",
    category: "cell",
    m1: "Konsentrasi Luar", m2: "Arah Air", m3: "Kondisi Sel",
    state: { tonic: "isotonic", conc: 0.9 },
    init() {
      this.state = { tonic: "isotonic", conc: 0.9 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="btn-row">
            <button class="ui-btn active" onclick="LAB_MODULES.osmosis.state.tonic='hypotonic'; LAB_MODULES.osmosis.state.conc=0.1">💧 Hipotonik</button>
            <button class="ui-btn green-active" onclick="LAB_MODULES.osmosis.state.tonic='isotonic'; LAB_MODULES.osmosis.state.conc=0.9">⚖️ Isotonik</button>
            <button class="ui-btn danger-active" onclick="LAB_MODULES.osmosis.state.tonic='hypertonic'; LAB_MODULES.osmosis.state.conc=5.0">🧂 Hipertonik</button>
          </div>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const cx = w / 2, cy = h / 2;
      // Dinding sel tumbuhan (kaku)
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 6;
      ctx.strokeRect(cx - 120, cy - 75, 240, 150);

      // Membran & sitoplasma (mengembang/mengkerut)
      const pad = s.tonic === "hypotonic" ? 6 : s.tonic === "isotonic" ? 16 : 45;
      ctx.fillStyle = "rgba(52, 211, 153, 0.38)";
      ctx.fillRect(cx - 120 + pad, cy - 75 + pad, 240 - pad * 2, 150 - pad * 2);

      const cond = s.tonic === "hypotonic" ? "Turgid" : s.tonic === "isotonic" ? "Normal" : "Plasmolisis";
      return {
        m1: s.conc + "% NaCl", m2: s.tonic === "hypotonic" ? "Masuk Sel" : s.tonic === "hypertonic" ? "Keluar Sel" : "Seimbang", m3: cond, m4: "Osmosis", chartVal: 100 - pad,
        title: `Osmosis Larutan ${s.tonic.toUpperCase()} (${cond})`,
        desc: "Air berpindah dari potensial air tinggi (hipotonik) ke potensial air rendah (hipertonik) melewati membran semipermeabel. Pada larutan hipertonik membran terlepas dari dinding sel (plasmolisis)."
      };
    }
  },

  taxonomy: {
    name: "9. Kunci Determinasi & Klasifikasi Makhluk Hidup",
    category: "cell",
    m1: "Spesimen", m2: "Tulang Daun", m3: "Kelas",
    state: { plant: "monocot" },
    init() {
      this.state = { plant: "monocot" };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="btn-row">
            <button class="ui-btn green-active" onclick="LAB_MODULES.taxonomy.state.plant='monocot'">🌽 Jagung (Monokotil)</button>
            <button class="ui-btn active" onclick="LAB_MODULES.taxonomy.state.plant='dicot'">🌱 Kacang (Dikotil)</button>
          </div>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const isMono = this.state.plant === "monocot";
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, isMono ? 110 : 75, isMono ? 30 : 55, 0, 0, Math.PI * 2);
      ctx.stroke();

      return {
        m1: isMono ? "Zea mays" : "Arachis hypogaea", m2: isMono ? "Sejajar" : "Menyirip", m3: isMono ? "Liliopsida" : "Magnoliopsida", m4: "Angiospermae", chartVal: isMono ? 40 : 80,
        title: `Klasifikasi Tumbuhan ${isMono ? "Monokotil" : "Dikotil"}`,
        desc: isMono ? "Berkeping satu, akar serabut, tulang daun sejajar, berkas pengangkut tersebar." : "Berkeping dua, akar tunggang, tulang daun menyirip/menjari, berkas pengangkut teratur melingkar."
      };
    }
  },

  heart: {
    name: "10. Fisiologi Jantung, Katup & Elektrokardiogram (EKG)",
    category: "physio",
    m1: "Denyut Jantung", m2: "Tekanan Darah", m3: "Curah Jantung",
    state: { bpm: 75, phase: 0 },
    init() {
      this.state = { bpm: 75, phase: 0 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="control-label"><span>Aktivitas Fisik (BPM)</span><span class="val" id="v-hrt-b">75 BPM</span></div>
          <input type="range" min="55" max="165" value="75" oninput="LAB_MODULES.heart.state.bpm=+this.value; document.getElementById('v-hrt-b').textContent=this.value+' BPM'">
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      s.phase += (s.bpm / 60) * dt * Math.PI * 2;
      const pulse = Math.max(0, Math.sin(s.phase));
      const cx = w / 2, cy = h / 2;

      ctx.fillStyle = "#e11d48";
      ctx.beginPath();
      ctx.arc(cx, cy, 55 + pulse * 14, 0, Math.PI * 2);
      ctx.fill();

      const sys = Math.round(110 + (s.bpm - 60) * 0.45);
      const dia = Math.round(70 + (s.bpm - 60) * 0.2);
      return {
        m1: s.bpm + " BPM", m2: `${sys}/${dia} mmHg`, m3: ((s.bpm * 70) / 1000).toFixed(1) + " L/m", m4: s.bpm > 110 ? "Takikardia" : "Normal", chartVal: pulse * 100,
        title: "Siklus Sistolik & Diastolik Jantung",
        desc: "Saat ventrikel berkontraksi (sistol), darah dipompa ke aorta dan arteri pulmonalis. Saat relaksasi (diastol), darah dari atrium mengisi ventrikel."
      };
    }
  },

  respiration: {
    name: "11. Spirometri & Kapasitas Vital Paru-paru",
    category: "physio",
    m1: "Volume Tidal", m2: "Kapasitas Vital", m3: "Frekuensi Napas",
    state: { breath: "normal", t: 0 },
    init() {
      this.state = { breath: "normal", t: 0 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="btn-row">
            <button class="ui-btn active" onclick="LAB_MODULES.respiration.state.breath='normal'">Napas Biasa (500 mL)</button>
            <button class="ui-btn green-active" onclick="LAB_MODULES.respiration.state.breath='deep'">Inspirasi Maksimal</button>
          </div>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      s.t += dt * 3;
      const amp = s.breath === "deep" ? 38 : 14;
      const r = 55 + Math.sin(s.t) * amp;
      const cx = w / 2, cy = h / 2;

      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.beginPath();
      ctx.ellipse(cx - 55, cy, r * 0.7, r, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 55, cy, r * 0.7, r, 0, 0, Math.PI * 2);
      ctx.fill();

      return {
        m1: s.breath === "deep" ? "3.500 mL" : "500 mL", m2: "4.600 mL", m3: "16x/mnt", m4: "Normal", chartVal: r,
        title: "Mekanisme Pernapasan Dada & Perut",
        desc: "Kapasitas vital paru-paru (±4.600 mL) merupakan jumlah volume tidal, udara komplementer, dan udara suplementer."
      };
    }
  },

  nervous: {
    name: "12. Potensial Aksi Neuron & Transmisi Sinapsis",
    category: "physio",
    m1: "Tegangan Membran", m2: "Status Kanal", m3: "Kecepatan Impuls",
    state: { myelin: true, x: 0 },
    init() {
      this.state = { myelin: true, x: 0 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <button class="ui-btn green-active full-btn" onclick="LAB_MODULES.nervous.state.myelin=!LAB_MODULES.nervous.state.myelin">⚡ Toggle Selubung Mielin (Konduksi Saltatori)</button>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const speed = s.myelin ? 260 : 85;
      s.x = (s.x + speed * dt) % (w - 140);
      const cy = h / 2;

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(70, cy);
      ctx.lineTo(w - 70, cy);
      ctx.stroke();

      if (s.myelin) {
        ctx.fillStyle = "rgba(251, 191, 36, 0.45)";
        for (let mx = 100; mx < w - 130; mx += 95) ctx.fillRect(mx, cy - 14, 65, 28);
      }

      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(70 + s.x, cy, 12, 0, Math.PI * 2);
      ctx.fill();

      return {
        m1: "+30 mV", m2: "Na+ Masuk", m3: s.myelin ? "120 m/s" : "15 m/s", m4: s.myelin ? "Saltatori" : "Lambat", chartVal: s.myelin ? 95 : 35,
        title: "Penjalaran Impuls Saraf",
        desc: "Selubung mielin mempercepat penghantaran impuls karena potensial aksi melompat dari satu Nodus Ranvier ke nodus berikutnya."
      };
    }
  },

  protein_synth: {
    name: "13. Sintesis Protein (Transkripsi DNA → mRNA & Translasi Ribosom)",
    category: "genetics",
    m1: "Kodon mRNA", m2: "Antikodon tRNA", m3: "Asam Amino",
    state: { step: 0 },
    init() {
      this.state = { step: 0 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <button class="ui-btn green-active full-btn" onclick="LAB_MODULES.protein_synth.state.step=(LAB_MODULES.protein_synth.state.step+1)%4">➡️ Geser Ribosom ke Kodon Berikutnya</button>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const codons = ["AUG", "CCU", "GAA", "UAA"];
      const aminos = ["Metionin (Start)", "Prolin", "Asam Glutamat", "STOP"];
      const idx = this.state.step;
      const cx = w / 2, cy = h / 2;

      ctx.fillStyle = "rgba(192, 132, 252, 0.35)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 110, 65, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.font = "bold 18px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`mRNA: ${codons[idx]} → ${aminos[idx]}`, cx, cy + 6);

      return {
        m1: codons[idx], m2: "Komplemen", m3: aminos[idx], m4: idx === 3 ? "Terminasi" : "Elongasi", chartVal: (idx + 1) * 25,
        title: "Dogma Sentral Biologi Molekuler",
        desc: "Transkripsi menyalin DNA template menjadi mRNA di nukleus, kemudian ribosom menerjemahkan setiap triplet kodon mRNA menjadi rangkaian asam amino."
      };
    }
  },

  ecosystem: {
    name: "14. Piramida Energi & Dinamika Jaring-jaring Makanan",
    category: "genetics",
    m1: "Energi Produsen", m2: "Konsumen I", m3: "Konsumen II",
    state: { prod: 10000 },
    init() {
      this.state = { prod: 10000 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="control-label"><span>Energi Produsen (kkal)</span><span class="val" id="v-eco-p">10.000</span></div>
          <input type="range" min="2000" max="20000" step="1000" value="10000" oninput="LAB_MODULES.ecosystem.state.prod=+this.value; document.getElementById('v-eco-p').textContent=this.value">
        </div>`;
    },
    update(dt, ctx, w, h) {
      const p = this.state.prod;
      const k1 = p * 0.1, k2 = k1 * 0.1, k3 = k2 * 0.1;
      const cx = w / 2;

      const levels = [
        { lbl: `Konsumen III: ${k3} kkal`, w: 90, y: 75, col: "#f43f5e" },
        { lbl: `Konsumen II: ${k2} kkal`, w: 160, y: 125, col: "#f59e0b" },
        { lbl: `Konsumen I: ${k1} kkal`, w: 240, y: 175, col: "#38bdf8" },
        { lbl: `Produsen: ${p} kkal`, w: 330, y: 225, col: "#10b981" }
      ];
      levels.forEach(lv => {
        ctx.fillStyle = lv.col;
        ctx.fillRect(cx - lv.w / 2, lv.y, lv.w, 40);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(lv.lbl, cx, lv.y + 24);
      });

      return {
        m1: p + " kkal", m2: k1 + " kkal", m3: k2 + " kkal", m4: "Hukum 10%", chartVal: (p / 20000) * 100,
        title: "Aliran Energi & Hukum Efisiensi Ekologi 10%",
        desc: "Hanya sekitar 10% energi dari satu tingkat trofik yang berpindah ke tingkat trofik berikutnya; sisanya dilepaskan sebagai panas respirasi."
      };
    }
  }
};
