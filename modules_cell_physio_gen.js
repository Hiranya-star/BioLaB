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
            <button type="button" class="ui-btn" onclick="LAB_MODULES.osmosis.state.tonic='hypotonic'; LAB_MODULES.osmosis.state.conc=0.1; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">💧 Hipotonik</button>
            <button type="button" class="ui-btn green-active active" onclick="LAB_MODULES.osmosis.state.tonic='isotonic'; LAB_MODULES.osmosis.state.conc=0.9; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">⚖️ Isotonik</button>
            <button type="button" class="ui-btn danger-active" onclick="LAB_MODULES.osmosis.state.tonic='hypertonic'; LAB_MODULES.osmosis.state.conc=5.0; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">🧂 Hipertonik</button>
          </div>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const cy = h / 2 - 4;
      const plantX = w * 0.30;
      const rbcX = w * 0.72;

      // 1) Sel Tumbuhan (kiri)
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Sel Tumbuhan (Berdinding)", plantX, cy - 76);

      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 6;
      ctx.strokeRect(plantX - 74, cy - 58, 148, 116);

      const pad = s.tonic === "hypotonic" ? 5 : s.tonic === "isotonic" ? 13 : 32;
      ctx.fillStyle = s.tonic === "hypotonic" ? "rgba(52,211,153,0.48)" : s.tonic === "isotonic" ? "rgba(52,211,153,0.34)" : "rgba(245,158,11,0.32)";
      ctx.fillRect(plantX - 74 + pad, cy - 58 + pad, 148 - pad * 2, 116 - pad * 2);
      ctx.strokeStyle = "#86efac";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(plantX - 74 + pad, cy - 58 + pad, 148 - pad * 2, 116 - pad * 2);

      // Vakuola tengah
      ctx.fillStyle = "rgba(56,189,248,0.42)";
      ctx.beginPath();
      ctx.roundRect(plantX - (46 - pad * 0.8), cy - (34 - pad * 0.55), (46 - pad * 0.8) * 2, (34 - pad * 0.55) * 2, 12);
      ctx.fill();

      const plantCond = s.tonic === "hypotonic" ? "Turgid" : s.tonic === "isotonic" ? "Normal" : "Plasmolisis";
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(plantCond, plantX, cy + 78);

      // 2) Eritrosit / Sel Hewan (kanan)
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText("Eritrosit / Sel Hewan", rbcX, cy - 76);

      const rbcCond = s.tonic === "hypotonic" ? "Lisis (Pecah)" : s.tonic === "isotonic" ? "Normal (Bikonkaf)" : "Krenasi (Mengkerut)";
      if (s.tonic === "hypotonic") {
        ctx.fillStyle = "rgba(244,63,94,0.28)";
        ctx.strokeStyle = "#fb7185";
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(rbcX, cy, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#fda4af";
        for (let i = 0; i < 6; i++) {
          const a = i * (Math.PI / 3);
          ctx.beginPath(); ctx.arc(rbcX + Math.cos(a) * 64, cy + Math.sin(a) * 64, 3, 0, Math.PI * 2); ctx.fill();
        }
      } else if (s.tonic === "isotonic") {
        ctx.fillStyle = "rgba(225,29,72,0.85)";
        ctx.strokeStyle = "#fecdd3";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(rbcX, cy, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(136,19,55,0.6)";
        ctx.beginPath(); ctx.arc(rbcX, cy, 20, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = "rgba(190,18,60,0.9)";
        ctx.strokeStyle = "#fda4af";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const a = (i / 24) * Math.PI * 2;
          const r = i % 2 === 0 ? 34 : 25;
          const px = rbcX + Math.cos(a) * r, py = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(rbcCond, rbcX, cy + 78);

      // Arah panah air
      const flowTxt = s.tonic === "hypotonic" ? "H₂O → Masuk ke dalam sel" : s.tonic === "hypertonic" ? "H₂O → Keluar dari sel" : "H₂O ⇄ Seimbang (masuk = keluar)";
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 11px monospace";
      ctx.fillText(flowTxt, w / 2, h - 18);

      return {
        m1: s.conc + "% NaCl",
        m2: s.tonic === "hypotonic" ? "Masuk Sel" : s.tonic === "hypertonic" ? "Keluar Sel" : "Seimbang",
        m3: `${plantCond} / ${rbcCond.split(' ')[0]}`,
        m4: "Osmosis",
        chartVal: 100 - pad,
        title: `Osmosis Larutan ${s.tonic.toUpperCase()} (${plantCond} & ${rbcCond})`,
        desc: "Air berpindah dari potensial air tinggi (hipotonik) ke potensial air rendah (hipertonik) melalui membran semipermeabel. Pada larutan hipertonik sel tumbuhan mengalami plasmolisis dan eritrosit mengalami krenasi. Pada hipotonik dinding sel menahan agar tumbuhan turgid, sedangkan eritrosit dapat pecah (hemolisis)."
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
            <button type="button" class="ui-btn green-active active" onclick="LAB_MODULES.taxonomy.state.plant='monocot'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">🌽 Jagung (Monokotil)</button>
            <button type="button" class="ui-btn" onclick="LAB_MODULES.taxonomy.state.plant='dicot'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">🌱 Kacang (Dikotil)</button>
          </div>
          <button type="button" class="ui-btn full-btn" style="margin-top:6px;" onclick="if(typeof navigateTo==='function') navigateTo('taxonomy');">🧭 Buka Taxonomy Explorer (10 Spesies)</button>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const isMono = this.state.plant === "monocot";
      const cy = h / 2 - 6;

      // 1) Daun (kiri)
      const lx = w * 0.22;
      ctx.strokeStyle = "#34d399";
      ctx.fillStyle = "rgba(16,185,129,0.22)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(lx, cy, isMono ? 68 : 48, isMono ? 20 : 38, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#bbf7d0";
      ctx.lineWidth = 1.4;
      if (isMono) {
        [-10, -4, 4, 10].forEach(dy => {
          ctx.beginPath(); ctx.moveTo(lx - 58, cy + dy * 0.5); ctx.quadraticCurveTo(lx, cy + dy, lx + 58, cy + dy * 0.5); ctx.stroke();
        });
      } else {
        ctx.beginPath(); ctx.moveTo(lx - 44, cy); ctx.lineTo(lx + 44, cy); ctx.stroke();
        [-24, -8, 8, 24].forEach(dx => {
          ctx.beginPath(); ctx.moveTo(lx + dx, cy); ctx.lineTo(lx + dx + 10, cy - 22);
          ctx.moveTo(lx + dx, cy); ctx.lineTo(lx + dx + 10, cy + 22); ctx.stroke();
        });
      }
      ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(isMono ? "Daun Sejajar" : "Daun Menyirip", lx, cy + 56);

      // 2) Penampang batang (tengah)
      const sx = w * 0.52;
      ctx.fillStyle = "rgba(253,224,71,0.14)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(sx, cy, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      if (isMono) {
        [[-18, -16], [10, -24], [24, -4], [-4, 4], [-22, 14], [14, 20], [4, -6], [-10, -2], [20, 10]].forEach(([dx, dy]) => {
          ctx.beginPath(); ctx.arc(sx + dx, cy + dy, 4.5, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI * 2) / 8;
          ctx.beginPath(); ctx.arc(sx + Math.cos(a) * 26, cy + Math.sin(a) * 26, 5.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(isMono ? "Berkas Tersebar" : "Berkas Melingkar", sx, cy + 56);

      // 3) Sistem akar (kanan)
      const rx = w * 0.80;
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 2.4;
      if (isMono) {
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath(); ctx.moveTo(rx, cy - 34); ctx.quadraticCurveTo(rx + i * 10, cy, rx + i * 14, cy + 34); ctx.stroke();
        }
      } else {
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(rx, cy - 34); ctx.lineTo(rx, cy + 36); ctx.stroke();
        ctx.lineWidth = 2;
        [-18, -4, 12].forEach((dy, idx) => {
          ctx.beginPath(); ctx.moveTo(rx, cy + dy); ctx.lineTo(rx - 22 + idx * 3, cy + dy + 14);
          ctx.moveTo(rx, cy + dy); ctx.lineTo(rx + 22 - idx * 3, cy + dy + 14); ctx.stroke();
        });
      }
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(isMono ? "Akar Serabut" : "Akar Tunggang", rx, cy + 56);

      return {
        m1: isMono ? "Zea mays" : "Arachis hypogaea",
        m2: isMono ? "Sejajar" : "Menyirip",
        m3: isMono ? "Liliopsida" : "Magnoliopsida",
        m4: "Angiospermae",
        chartVal: isMono ? 40 : 80,
        title: `Klasifikasi Tumbuhan ${isMono ? "Monokotil" : "Dikotil"}`,
        desc: isMono
          ? "Berkeping satu (1 kotiledon), akar serabut, tulang daun sejajar/melengkung, berkas pengangkut batang tersebar, dan bagian bunga umumnya kelipatan 3."
          : "Berkeping dua (2 kotiledon), akar tunggang, tulang daun menyirip/menjari, berkas pengangkut batang teratur melingkar berkambium, dan bagian bunga umumnya kelipatan 4 atau 5."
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
          <input type="range" min="45" max="165" value="75" oninput="LAB_MODULES.heart.state.bpm=+this.value; document.getElementById('v-hrt-b').textContent=this.value+' BPM'">
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const safeDt = Math.min(0.1, dt || 0.016);
      s.phase += (s.bpm / 60) * safeDt * Math.PI * 2;
      const beatWave = Math.pow(Math.max(0, Math.sin(s.phase)), 6);

      // Jantung 4 ruang di kiri
      const hx = w * 0.28, hy = h * 0.50;
      const sc = 1 + beatWave * 0.08;
      ctx.save(); ctx.translate(hx, hy); ctx.scale(sc, sc);
      ctx.fillStyle = "#991b1b"; ctx.strokeStyle = "#fecaca"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-42, -22);
      ctx.bezierCurveTo(-60, 8, -48, 50, 12, 68);
      ctx.bezierCurveTo(60, 50, 58, -12, 32, -26);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "rgba(37,99,235,0.85)";
      ctx.fillRect(-36, -18, 28, 22);
      ctx.fillRect(-36, 8, 28, 32);
      ctx.fillStyle = "rgba(220,38,38,0.88)";
      ctx.fillRect(4, -18, 28, 22);
      ctx.fillRect(4, 8, 28, 36);
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-34, 6); ctx.lineTo(-10, 6 + beatWave * 5); ctx.moveTo(6, 6); ctx.lineTo(30, 6 + beatWave * 5); ctx.stroke();
      ctx.restore();

      // Strip EKG P-Q-R-S-T di kanan
      const ex = w * 0.48, ew = w * 0.46, ey = h * 0.52;
      ctx.fillStyle = "rgba(15,23,42,0.88)";
      ctx.strokeStyle = "rgba(56,189,248,0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(ex, h * 0.22, ew, h * 0.56, 10); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("GELOMBANG EKG (P-Q-R-S-T)", ex + ew / 2, h * 0.22 + 18);

      ctx.strokeStyle = "#34d399"; ctx.lineWidth = 2.4;
      ctx.beginPath();
      const innerW = ew - 20;
      for (let x = 0; x <= innerW; x += 2) {
        const ph = ((x / 85) - s.phase / (Math.PI * 2)) % 1;
        const p = ph < 0 ? ph + 1 : ph;
        let y = ey + 8;
        if (p > 0.12 && p < 0.22) y -= Math.sin((p - 0.12) * Math.PI * 10) * 9;
        else if (p > 0.30 && p < 0.34) y += 8;
        else if (p >= 0.34 && p < 0.39) y -= 40;
        else if (p >= 0.39 && p < 0.44) y += 14;
        else if (p > 0.56 && p < 0.72) y -= Math.sin((p - 0.56) * Math.PI * 6.25) * 11;
        if (x === 0) ctx.moveTo(ex + 10 + x, y); else ctx.lineTo(ex + 10 + x, y);
      }
      ctx.stroke();

      const sys = Math.round(110 + (s.bpm - 60) * 0.45);
      const dia = Math.round(70 + (s.bpm - 60) * 0.2);
      const status = s.bpm > 110 ? "Takikardia" : s.bpm < 60 ? "Bradikardia" : "Normal";
      return {
        m1: s.bpm + " BPM",
        m2: `${sys}/${dia} mmHg`,
        m3: ((s.bpm * 70) / 1000).toFixed(1) + " L/m",
        m4: status,
        chartVal: beatWave * 100,
        title: "Siklus Sistolik & Diastolik Jantung",
        desc: "Saat ventrikel berkontraksi (sistol / puncak QRS), darah dipompa ke aorta dan arteri pulmonalis. Saat relaksasi (diastol), darah dari atrium mengisi ventrikel. Curah jantung dihitung dengan estimasi volume sekuncup ±70 mL/denyut."
      };
    }
  },

  respiration: {
    name: "11. Spirometri & Kapasitas Vital Paru-paru",
    category: "physio",
    m1: "Volume Napas", m2: "Kapasitas Vital", m3: "Frekuensi Napas",
    state: { breath: "normal", t: 0 },
    init() {
      this.state = { breath: "normal", t: 0 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="btn-row">
            <button type="button" class="ui-btn active" onclick="LAB_MODULES.respiration.state.breath='normal'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">Napas Biasa (VT 500 mL)</button>
            <button type="button" class="ui-btn green-active" onclick="LAB_MODULES.respiration.state.breath='deep'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">Inspirasi Maksimal (KI 3.500 mL)</button>
          </div>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const safeDt = Math.min(0.1, dt || 0.016);
      const isDeep = s.breath === "deep";
      s.t += safeDt * (isDeep ? 2.1 : 3.0);
      const wave = Math.sin(s.t);
      const isInhale = Math.cos(s.t) >= 0;
      const amp = isDeep ? 26 : 10;
      const rx = 44 + wave * (amp * 0.55);
      const ry = 62 + wave * (amp * 0.72);
      const cx = w / 2, cy = h / 2 + 8;

      // Trakea & bronkus
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(cx - 7, cy - 102, 14, 52);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(cx, cy - 52); ctx.lineTo(cx - 38, cy - 22); ctx.moveTo(cx, cy - 52); ctx.lineTo(cx + 38, cy - 22); ctx.stroke();

      // Paru kanan (kiri layar) - path terpisah
      ctx.fillStyle = "rgba(251,113,133,0.42)";
      ctx.strokeStyle = "#fda4af";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(cx - 54, cy, rx, ry, -0.1, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Paru kiri (kanan layar) - path terpisah
      ctx.beginPath();
      ctx.ellipse(cx + 54, cy, rx * 0.94, ry * 0.97, 0.1, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Diafragma
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx - 100, cy + 84);
      ctx.quadraticCurveTo(cx, cy + 68 + wave * (isDeep ? 24 : 10), cx + 100, cy + 84);
      ctx.stroke();

      ctx.fillStyle = isInhale ? "#34d399" : "#fbbf24";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(isInhale ? "INSPIRASI (Diafragma Mendatar)" : "EKSPIRASI (Diafragma Melengkung)", cx, cy + 108);

      return {
        m1: isDeep ? "3.500 mL (KI)" : "500 mL (VT)",
        m2: "4.600 mL",
        m3: isDeep ? "10×/mnt" : "16×/mnt",
        m4: isInhale ? "Inspirasi" : "Ekspirasi",
        chartVal: Math.max(0, Math.min(100, 45 + wave * (isDeep ? 45 : 18))),
        title: "Mekanisme Pernapasan Dada & Perut",
        desc: "Volume tidal (VT ±500 mL) adalah udara yang keluar-masuk pada napas biasa. Inspirasi maksimal (kapasitas inspirasi / KI ±3.500 mL) merupakan jumlah volume tidal + udara komplementer. Kapasitas vital paru-paru (±4.600 mL) mencakup VT + komplementer + suplementer."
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
          <button type="button" class="ui-btn green-active full-btn" onclick="const s=LAB_MODULES.nervous.state; s.myelin=!s.myelin; this.textContent=s.myelin?'⚡ Selubung Mielin: AKTIF (Konduksi Saltatori)':'⚡ Selubung Mielin: NONAKTIF (Konduksi Lambat)'; this.classList.toggle('green-active', s.myelin);">⚡ Selubung Mielin: AKTIF (Konduksi Saltatori)</button>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const safeDt = Math.min(0.1, dt || 0.016);
      const span = Math.max(120, w - 140);
      const speed = s.myelin ? 260 : 85;
      s.x = (s.x + speed * safeDt) % span;
      const cy = h / 2;

      // Akson
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(70, cy);
      ctx.lineTo(w - 70, cy);
      ctx.stroke();

      // Selubung mielin & label nodus
      if (s.myelin) {
        ctx.fillStyle = "rgba(251,191,36,0.45)";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.5;
        for (let mx = 96; mx < w - 140; mx += 95) {
          ctx.beginPath(); ctx.roundRect(mx, cy - 16, 62, 32, 8); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = "#cbd5e1"; ctx.font = "10px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("Nodus Ranvier (celah antar mielin)", w / 2, cy + 44);
      }

      // Impuls listrik
      const u = (s.x % 95) / 95;
      const phase = u < 0.35 ? "Depolarisasi" : u < 0.72 ? "Repolarisasi" : "Istirahat";
      const mv = phase === "Depolarisasi" ? "+30 mV" : phase === "Repolarisasi" ? "−80 mV" : "−70 mV";
      const kanal = phase === "Depolarisasi" ? "Na⁺ Masuk" : phase === "Repolarisasi" ? "K⁺ Keluar" : "Pompa Na⁺/K⁺";
      const chartV = phase === "Depolarisasi" ? 95 : phase === "Repolarisasi" ? 20 : 40;

      ctx.fillStyle = phase === "Depolarisasi" ? "#fde047" : "#38bdf8";
      ctx.beginPath();
      ctx.arc(70 + s.x, cy, phase === "Depolarisasi" ? 13 : 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(`${phase} (${mv}) · ${kanal}`, w / 2, cy - 42);

      return {
        m1: mv,
        m2: kanal,
        m3: s.myelin ? "120 m/s" : "15 m/s",
        m4: s.myelin ? "Saltatori" : "Kontinu",
        chartVal: chartV,
        title: "Penjalaran Impuls Saraf",
        desc: "Selubung mielin mengisolasi akson sehingga potensial aksi melompat cepat dari satu Nodus Ranvier ke nodus berikutnya (konduksi saltatori). Saat depolarisasi kanal Na⁺ membuka (+30 mV), lalu pada repolarisasi kanal K⁺ membuka untuk memulihkan potensial membran."
      };
    }
  },

  protein_synth: {
    name: "13. Sintesis Protein (Transkripsi DNA → mRNA & Translasi Ribosom)",
    category: "genetics",
    m1: "Kodon mRNA", m2: "Antikodon tRNA", m3: "Asam Amino",
    state: { step: 0, sampleIdx: 0 },
    samples: [
      { label: "Standar", codons: ["AUG", "CCU", "GAA", "UAA"] },
      { label: "Globin Normal", codons: ["AUG", "GUG", "CAC", "GAG", "UAA"] },
      { label: "Globin Mutan (Sel Sabit)", codons: ["AUG", "GUG", "CAC", "GUG", "UAA"] }
    ],
    init() {
      this.state = { step: 0, sampleIdx: 0 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <button type="button" class="ui-btn green-active full-btn" onclick="const m=LAB_MODULES.protein_synth; const len=m.samples[m.state.sampleIdx].codons.length; m.state.step=(m.state.step+1)%len;">➡️ Geser Ribosom ke Kodon Berikutnya</button>
          <button type="button" class="ui-btn full-btn" style="margin-top:6px;" onclick="const m=LAB_MODULES.protein_synth; m.state.sampleIdx=(m.state.sampleIdx+1)%m.samples.length; m.state.step=0;">🔀 Ganti Contoh Untai mRNA</button>
          <button type="button" class="ui-btn full-btn" style="margin-top:6px;" onclick="if(typeof navigateTo==='function') navigateTo('bioinfo');">🧬 Buka BioInfo Studio (64 Kodon)</button>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const sample = this.samples[this.state.sampleIdx] || this.samples[0];
      const codons = sample.codons;
      const idx = Math.min(this.state.step, codons.length - 1);
      const curCodon = codons[idx];

      const fallbackMap = {
        AUG: { id: "Metionin (Start)", c3: "Met" },
        CCU: { id: "Prolin", c3: "Pro" },
        GAA: { id: "Asam Glutamat", c3: "Glu" },
        GAG: { id: "Asam Glutamat", c3: "Glu" },
        GUG: { id: "Valin", c3: "Val" },
        CAC: { id: "Histidin", c3: "His" },
        UAA: { id: "STOP (Ochre)", c3: "STOP" }
      };
      const lookup = (c) => (window.BIOLAB_CODON_TABLE && window.BIOLAB_CODON_TABLE[c]) || fallbackMap[c] || { id: c, c3: c };
      const anti = (c) => {
        if (lookup(c).c3 === "STOP") return "— (Rilis)";
        if (window.BioLabStore?.seq?.getAnticodon) return window.BioLabStore.seq.getAnticodon(c);
        const mp = { A: "U", U: "A", G: "C", C: "G" };
        return c.split("").map(b => mp[b] || b).join("");
      };

      const info = lookup(curCodon);
      const ac = anti(curCodon);
      const cy = h / 2 + 12;

      // Pita mRNA
      const startX = w / 2 - ((codons.length - 1) * 76) / 2;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(28, cy); ctx.lineTo(w - 28, cy); ctx.stroke();

      // Ribosom mengelilingi kodon aktif
      const activeX = startX + idx * 76;
      ctx.fillStyle = "rgba(168,85,247,0.42)";
      ctx.strokeStyle = "#d8b4fe";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(activeX, cy - 10, 44, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Kotak kodon-kodon
      codons.forEach((c, i) => {
        const kx = startX + i * 76;
        const isAct = i === idx;
        ctx.fillStyle = isAct ? "#0284c7" : "#1e293b";
        ctx.strokeStyle = isAct ? "#fde047" : "#475569";
        ctx.lineWidth = isAct ? 2.2 : 1;
        ctx.beginPath(); ctx.roundRect(kx - 28, cy - 14, 56, 28, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
        ctx.fillText(c, kx, cy + 4);
      });

      // Rantai asam amino yang sudah dirangkai
      const built = codons.slice(0, idx + 1).map(lookup).filter(x => x.c3 !== "STOP");
      built.forEach((aa, i) => {
        const ax = activeX - (built.length - 1 - i) * 34;
        ctx.fillStyle = aa.c3 === "Met" ? "#10b981" : "#f59e0b";
        ctx.beginPath(); ctx.arc(ax, cy - 66, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0f172a"; ctx.font = "bold 9px sans-serif";
        ctx.fillText(aa.c3, ax, cy - 63);
      });

      ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(`Contoh: ${sample.label} | Antikodon tRNA: ${ac}`, w / 2, h - 22);

      return {
        m1: curCodon,
        m2: ac,
        m3: info.id,
        m4: info.c3 === "STOP" ? "Terminasi" : idx === 0 ? "Inisiasi" : "Elongasi",
        chartVal: Math.round(((idx + 1) / codons.length) * 100),
        title: `Dogma Sentral Biologi Molekuler (${sample.label})`,
        desc: "Transkripsi menyalin DNA cetakan menjadi mRNA di nukleus, kemudian ribosom membaca setiap triplet kodon mRNA dan memasangkannya dengan antikodon tRNA pembawa asam amino hingga mencapai kodon STOP."
      };
    }
  },

  ecosystem: {
    name: "14. Piramida Energi & Dinamika Jaring-jaring Makanan",
    category: "genetics",
    m1: "Energi Produsen", m2: "Konsumen I", m3: "Konsumen II",
    state: { prod: 10000, eff: 10 },
    init() {
      this.state = { prod: 10000, eff: 10 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="control-label"><span>Energi Produsen (kkal)</span><span class="val" id="v-eco-p">10.000</span></div>
          <input type="range" min="2000" max="20000" step="1000" value="10000" oninput="LAB_MODULES.ecosystem.state.prod=+this.value; document.getElementById('v-eco-p').textContent=Number(this.value).toLocaleString('id-ID')">
          <div class="control-label" style="margin-top:4px;"><span>Efisiensi Transfer Trofik</span><span class="val" id="v-eco-e">10%</span></div>
          <input type="range" min="5" max="20" step="1" value="10" oninput="LAB_MODULES.ecosystem.state.eff=+this.value; document.getElementById('v-eco-e').textContent=this.value+'%'">
          <button type="button" class="ui-btn full-btn" style="margin-top:6px;" onclick="if(typeof navigateTo==='function') navigateTo('ecosystem');">🌿 Buka Simulator Lotka-Volterra</button>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const p = this.state.prod;
      const ratio = this.state.eff / 100;
      const k1 = p * ratio, k2 = k1 * ratio, k3 = k2 * ratio;
      const fmt = (n) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 1 });
      const cx = w / 2;

      const levels = [
        { lbl: `Konsumen III: ${fmt(k3)} kkal`, w: 120, y: 58, col: "#f43f5e" },
        { lbl: `Konsumen II: ${fmt(k2)} kkal`, w: 185, y: 108, col: "#f59e0b" },
        { lbl: `Konsumen I: ${fmt(k1)} kkal`, w: 255, y: 158, col: "#38bdf8" },
        { lbl: `Produsen: ${fmt(p)} kkal`, w: 330, y: 208, col: "#10b981" }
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
        m1: `${fmt(p)} kkal`,
        m2: `${fmt(k1)} kkal`,
        m3: `${fmt(k2)} kkal`,
        m4: `Efisiensi ${this.state.eff}%`,
        chartVal: (p / 20000) * 100,
        title: `Aliran Energi & Efisiensi Ekologi (${this.state.eff}%)`,
        desc: `Pada ekosistem alami, rata-rata hanya sekitar 10% energi dari satu tingkat trofik yang diteruskan ke tingkat berikutnya (Hukum 10%); sisanya (${100 - this.state.eff}%) dilepaskan sebagai panas respirasi dan aktivitas metabolisme.`
      };
    }
  }
};
