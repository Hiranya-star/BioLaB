// ================= 7 MODUL PRAKTIKUM BAB 1 & BAB 2 (LENGKAP & INTERAKTIF) =================
const MODULES_BIOTECH_MICRO = {
  fermentation: {
    name: "1. Bioteknologi Konvensional (Fermentasi Anaerob)",
    category: "biotech",
    m1: "Suhu Inkubasi", m2: "pH Media", m3: "Produksi Gas CO2",
    state: { temp: 32, ph: 5.0, yeast: 40, sugar: 80, bubbles: [], balonR: 20, particles: [] },
    init() {
      this.state = {
        temp: 32, ph: 5.0, yeast: 40, sugar: 80, bubbles: [], balonR: 20,
        particles: [
          ...Array.from({ length: 18 }, () => ({
            x: (Math.random() - 0.5) * 90,
            y: 12 + Math.random() * 68,
            phase: Math.random() * Math.PI * 2,
            type: 'glc'
          })),
          ...Array.from({ length: 18 }, () => ({
            x: (Math.random() - 0.5) * 90,
            y: 12 + Math.random() * 68,
            phase: Math.random() * Math.PI * 2,
            type: 'yst'
          }))
        ]
      };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="control-label"><span>Suhu Inkubator</span><span class="val" id="v-temp">32 °C</span></div>
          <input type="range" min="15" max="65" value="32" oninput="LAB_MODULES.fermentation.state.temp=+this.value; document.getElementById('v-temp').textContent=this.value+' °C'">
          <div class="control-label" style="margin-top:4px;"><span>Derajat Keasaman (pH)</span><span class="val" id="v-ph">5.0</span></div>
          <input type="range" min="2" max="9" step="0.5" value="5.0" oninput="LAB_MODULES.fermentation.state.ph=+this.value; document.getElementById('v-ph').textContent=(+this.value).toFixed(1)">
          <div class="control-label" style="margin-top:4px;"><span>Kadar Substrat Glukosa</span><span class="val" id="v-sug">80%</span></div>
          <input type="range" min="0" max="100" value="80" oninput="LAB_MODULES.fermentation.state.sugar=+this.value; document.getElementById('v-sug').textContent=this.value+'%'">
          <div class="control-label" style="margin-top:4px;"><span>Konsentrasi Ragi</span><span class="val" id="v-yst">40%</span></div>
          <input type="range" id="sl-yst" min="0" max="100" value="40" oninput="LAB_MODULES.fermentation.state.yeast=+this.value; document.getElementById('v-yst').textContent=this.value+'%'">
          <div class="btn-row" style="margin-top:6px;">
            <button type="button" class="ui-btn green-active" onclick="const s=LAB_MODULES.fermentation.state; s.yeast=Math.min(100,s.yeast+30); const sl=document.getElementById('sl-yst'); if(sl) sl.value=Math.round(s.yeast); const lb=document.getElementById('v-yst'); if(lb) lb.textContent=Math.round(s.yeast)+'%';">🧫 Tambah Ragi (+30%)</button>
            <button type="button" class="ui-btn" onclick="const s=LAB_MODULES.fermentation.state; s.yeast=0; s.bubbles=[]; const sl=document.getElementById('sl-yst'); if(sl) sl.value=0; const lb=document.getElementById('v-yst'); if(lb) lb.textContent='0%';">🔄 Kosongkan Ragi</button>
          </div>
        </div>`;
    },
    onHandInput(hand) {
      if (hand.isPinching || hand.tiltAngle > 0.35) {
        this.state.yeast = Math.min(100, this.state.yeast + 1.2);
        const sl = document.getElementById('sl-yst');
        const lb = document.getElementById('v-yst');
        if (sl) sl.value = Math.round(this.state.yeast);
        if (lb) lb.textContent = Math.round(this.state.yeast) + '%';
      }
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const safeDt = Math.min(0.1, dt || 0.016);
      const t = performance.now() * 0.003;
      const tempEff = s.temp > 52 ? 0 : Math.max(0, 1 - Math.abs(s.temp - 32) / 22);
      const phEff = Math.max(0, 1 - Math.abs(s.ph - 5.0) / 3.5);
      const rate = (s.yeast / 100) * (s.sugar / 100) * tempEff * phEff * 100;
      const targetBalon = 16 + rate * 0.36;
      s.balonR += (targetBalon - s.balonR) * Math.min(1, safeDt * 3);

      const cx = w / 2, cy = h / 2 + 46;

      // Permukaan meja lab
      ctx.fillStyle = "rgba(30,41,59,0.78)";
      ctx.fillRect(cx - 175, cy + 90, 350, 10);
      ctx.fillStyle = "rgba(56,189,248,0.18)";
      ctx.fillRect(cx - 175, cy + 90, 350, 2);

      // Efek uap panas bila denaturasi (>50°C)
      if (s.temp > 50) {
        ctx.strokeStyle = "rgba(248,113,113,0.35)";
        ctx.lineWidth = 2;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          for (let y = 0; y < 38; y += 6) {
            const wx = cx + i * 48 + Math.sin(t * 2 + y * 0.2 + i) * 6;
            const wy = cy + 68 - y;
            if (y === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
          }
          ctx.stroke();
        }
      }

      // Cairan substrat glukosa + ragi di dalam Erlenmeyer
      const liqGrad = ctx.createLinearGradient(cx, cy - 8, cx, cy + 88);
      liqGrad.addColorStop(0, `rgba(251,191,36,${0.16 + s.sugar / 420})`);
      liqGrad.addColorStop(1, `rgba(180,83,9,${0.32 + s.yeast / 220})`);
      ctx.fillStyle = liqGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy - 6);
      ctx.lineTo(cx + 46, cy - 6);
      ctx.lineTo(cx + 80, cy + 86);
      ctx.quadraticCurveTo(cx, cy + 94, cx - 80, cy + 86);
      ctx.closePath();
      ctx.fill();

      // Endapan sel ragi di dasar labu
      if (s.yeast > 0) {
        ctx.fillStyle = `rgba(254,243,199,${0.25 + s.yeast / 180})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 82, 58, 6 + s.yeast * 0.04, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Partikel glukosa (kuning) & sel ragi (krem) proporsional per tipe
      let glcDrawn = 0, ystDrawn = 0;
      const glcLimit = Math.round((s.sugar / 100) * 18);
      const ystLimit = Math.round((s.yeast / 100) * 18);
      s.particles.forEach(p => {
        if (p.type === 'glc' && glcDrawn++ >= glcLimit) return;
        if (p.type === 'yst' && ystDrawn++ >= ystLimit) return;
        const speed = 0.5 + rate * 0.025;
        const px = cx + p.x * (0.45 + (p.y / 90) * 0.55) + Math.sin(t * speed + p.phase) * 6;
        const py = cy + p.y + Math.cos(t * speed + p.phase) * 3;
        ctx.fillStyle = p.type === 'glc' ? "rgba(253,224,71,0.75)" : "rgba(255,251,235,0.8)";
        ctx.beginPath();
        ctx.arc(px, Math.min(cy + 78, py), p.type === 'glc' ? 2.1 : 3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Lapisan busa CO2 di permukaan cairan
      if (rate > 8) {
        ctx.fillStyle = "rgba(248,250,252,0.78)";
        for (let i = -38; i <= 38; i += 9) {
          const rFoam = Math.min(9, 2.5 + rate / 22 + Math.sin(t * 2 + i) * 1.1);
          ctx.beginPath();
          ctx.arc(cx + i, cy - 6 - rFoam * 0.35, rFoam, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Gelembung gas CO2 naik sinusoidal (stabil di semua refresh rate)
      if (rate > 3 && Math.random() < Math.min(1, (rate / 85) * safeDt * 60)) {
        s.bubbles.push({
          x: cx + (Math.random() - 0.5) * 90,
          y: cy + 78,
          r: 1.8 + Math.random() * 3.4,
          ph: Math.random() * Math.PI * 2
        });
      }
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      s.bubbles.forEach(b => {
        b.y -= (1.1 + rate * 0.036) * safeDt * 45;
        b.x += Math.sin(t * 3 + b.ph) * 0.35;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });
      s.bubbles = s.bubbles.filter(b => b.y > cy - 8);

      // Dinding kaca Erlenmeyer + skala mL + kilap
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 82);
      ctx.lineTo(cx - 24, cy - 42);
      ctx.lineTo(cx - 82, cy + 86);
      ctx.quadraticCurveTo(cx, cy + 96, cx + 82, cy + 86);
      ctx.lineTo(cx + 24, cy - 42);
      ctx.lineTo(cx + 24, cy - 82);
      ctx.stroke();

      ctx.fillStyle = "rgba(226,232,240,0.65)";
      ctx.font = "9px monospace";
      ctx.textAlign = "left";
      [[200, cy + 6], [150, cy + 32], [100, cy + 56], [50, cy + 76]].forEach(([ml, my], idx) => {
        ctx.fillRect(cx + 22 + idx * 6, my, 10, 1.2);
        ctx.fillText(ml + "", cx + 34 + idx * 6, my + 3);
      });

      ctx.strokeStyle = "rgba(255,255,255,0.32)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 62, cy + 70);
      ctx.lineTo(cx - 28, cy - 16);
      ctx.stroke();

      // Balon penampung gas CO2
      const br = Math.max(14, s.balonR);
      const balonGrad = ctx.createRadialGradient(cx - 8, cy - 95 - br * 0.85, 4, cx, cy - 84 - br * 0.72, br);
      balonGrad.addColorStop(0, "#fda4af");
      balonGrad.addColorStop(1, "#e11d48");
      ctx.fillStyle = balonGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 84 - br * 0.78, br * 0.92, br, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#be123c";
      ctx.fillRect(cx - 26, cy - 86, 52, 8);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`CO₂: ${rate.toFixed(0)}%`, cx, cy - 80 - br * 0.78);

      // Bar indikator termometer di sisi kiri labu
      const tx = cx - 128;
      ctx.fillStyle = "#1e293b";
      ctx.beginPath(); ctx.roundRect(tx, cy - 55, 14, 128, 7); ctx.fill();
      const tNorm = Math.max(0.05, Math.min(1, (s.temp - 10) / 55));
      ctx.fillStyle = s.temp > 52 ? "#ef4444" : s.temp >= 28 && s.temp <= 36 ? "#22c55e" : "#38bdf8";
      ctx.beginPath(); ctx.roundRect(tx + 3, cy + 70 - tNorm * 120, 8, tNorm * 120, 4); ctx.fill();
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 10px sans-serif";
      ctx.fillText(s.temp + "°C", tx + 7, cy - 62);

      // Keterangan reaksi di bawah meja
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px monospace";
      ctx.fillText("Anaerob (Tanpa O₂): Glukosa → Piruvat → Etanol + CO₂ + 2 ATP", cx, cy + 118);

      const status = s.temp > 52 ? "Enzim Denaturasi" : s.sugar === 0 ? "Tanpa Substrat" : s.yeast === 0 ? "Belum Ada Ragi" : rate > 55 ? "Fermentasi Optimum" : "Laju Rendah";
      return {
        m1: s.temp + " °C", m2: "pH " + s.ph.toFixed(1), m3: rate.toFixed(1) + " mL/m", m4: status, chartVal: rate,
        title: "Fermentasi Alkohol (Saccharomyces cerevisiae)",
        desc: `Reaksi: C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂ + 2 ATP (tanpa O₂). Enzim zimase dalam ragi bekerja optimum pada suhu 30–35°C dan pH asam ringan (4,5–5,5). Di atas 52°C protein enzim mengalami denaturasi permanen. Contoh penerapan: tapai, roti (CO₂ mengembangkan adonan), dan bioetanol. Ragi: ${Math.round(s.yeast)}% | Glukosa: ${s.sugar}%.`
      };
    }
  },

  enzyme_catalase: {
    name: "2. Uji Aktivitas Enzim Katalase (Ekstrak Hati + H2O2)",
    category: "biotech",
    m1: "Suhu Tabung", m2: "pH Larutan", m3: "Gelembung O2",
    state: { temp: 37, ph: 7, h2o2: true, denatured: false, bubbles: [] },
    init() {
      this.state = { temp: 37, ph: 7, h2o2: true, denatured: false, bubbles: [] };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="control-label"><span>Suhu Perlakuan</span><span class="val" id="v-cat-t">37 °C</span></div>
          <input type="range" id="sl-cat-t" min="0" max="80" value="37" oninput="const s=LAB_MODULES.enzyme_catalase.state; s.temp=+this.value; if(s.temp>55) s.denatured=true; document.getElementById('v-cat-t').textContent=this.value+' °C'">
          <div class="control-label" style="margin-top:4px;"><span>pH Ekstrak Hati</span><span class="val" id="v-cat-p">7.0</span></div>
          <input type="range" min="2" max="12" step="1" value="7" oninput="LAB_MODULES.enzyme_catalase.state.ph=+this.value; document.getElementById('v-cat-p').textContent=(+this.value).toFixed(1)">
          <div class="btn-row" style="margin-top:6px;">
            <button type="button" id="btn-cat-h2o2" class="ui-btn green-active full-btn" onclick="const s=LAB_MODULES.enzyme_catalase.state; s.h2o2=!s.h2o2; this.textContent=s.h2o2?'🧪 Substrat H₂O₂: ADA':'🧪 Substrat H₂O₂: KOSONG (Kontrol)'; this.classList.toggle('green-active', s.h2o2);">🧪 Substrat H₂O₂: ADA</button>
          </div>
          <button type="button" class="ui-btn amber-active full-btn" style="margin-top:5px;" onclick="const s=LAB_MODULES.enzyme_catalase.state; s.denatured=false; s.temp=37; s.bubbles=[]; const sl=document.getElementById('sl-cat-t'); if(sl) sl.value=37; const lb=document.getElementById('v-cat-t'); if(lb) lb.textContent='37 °C';">🔄 Ganti Ekstrak Hati Baru</button>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const safeDt = Math.min(0.1, dt || 0.016);
      const t = performance.now() * 0.004;
      if (s.temp > 55) s.denatured = true;

      const activity = window.BioLabStore
        ? window.BioLabStore.calcCatalaseActivity(s.temp, s.ph, s.h2o2, s.denatured)
        : (!s.h2o2 || s.denatured || s.temp > 55 ? 0 : Math.round(
            (s.temp <= 0 ? 0.05 : s.temp <= 37 ? 0.08 + (s.temp / 37) * 0.92 : Math.max(0.1, 1 - ((s.temp - 37) / 18) * 0.9)) *
            Math.max(0, 1 - Math.abs(s.ph - 7) / 4.8) * 100
          ));

      const cx = w / 2 - 20, cy = h / 2 + 12;

      // Penjepit / rak tabung kayu
      ctx.fillStyle = "#475569";
      ctx.fillRect(cx - 58, cy - 26, 24, 14);
      ctx.fillRect(cx - 120, cy - 22, 62, 6);
      ctx.fillStyle = "#78350f";
      ctx.fillRect(cx - 110, cy + 102, 220, 10);

      // Ekstrak hati ayam + potongan jaringan
      ctx.fillStyle = "rgba(159, 18, 57, 0.85)";
      ctx.beginPath();
      ctx.roundRect(cx - 32, cy + 28, 64, 72, [0, 0, 32, 32]);
      ctx.fill();
      ctx.fillStyle = "rgba(136, 19, 55, 0.9)";
      ctx.beginPath(); ctx.ellipse(cx - 10, cy + 78, 13, 8, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 12, cy + 84, 11, 7, -0.3, 0, Math.PI * 2); ctx.fill();

      // Lapisan bening H2O2 bila ada substrat
      if (s.h2o2) {
        ctx.fillStyle = "rgba(186, 230, 253, 0.25)";
        ctx.fillRect(cx - 32, cy + 8, 64, 22);
      }

      // Busa O2 berlapis gelembung
      const foamH = Math.min(118, activity * 1.12);
      if (foamH > 3) {
        ctx.fillStyle = "rgba(241, 245, 249, 0.9)";
        ctx.fillRect(cx - 32, cy + 22 - foamH, 64, foamH);
        ctx.fillStyle = "#cbd5e1";
        for (let i = 0; i < Math.floor(foamH / 5.5); i++) {
          const bx = cx - 24 + ((i * 19) % 48);
          const by = cy + 18 - ((i * 9 + t * 4) % Math.max(8, foamH));
          ctx.beginPath(); ctx.arc(bx, by, 2.5 + (i % 3), 0, Math.PI * 2); ctx.fill();
        }
      }

      // Gelembung gas keluar dari mulut tabung (berbasis dt)
      if (activity > 25 && Math.random() < Math.min(1, (activity / 160) * safeDt * 60)) {
        s.bubbles.push({ x: cx + (Math.random() - 0.5) * 28, y: cy - 105, r: 2 + Math.random() * 3 });
      }
      ctx.fillStyle = "rgba(224,242,254,0.5)";
      s.bubbles.forEach(b => { b.y -= safeDt * 48; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); });
      s.bubbles = s.bubbles.filter(b => b.y > cy - 160);

      // Dinding kaca tabung reaksi melengkung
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
      ctx.moveTo(cx + 68, cy - 145);
      ctx.lineTo(cx, cy - 62);
      ctx.stroke();

      if (activity > 55) {
        const flicker = Math.sin(t * 6) * 3;
        ctx.fillStyle = "#f97316";
        ctx.beginPath(); ctx.ellipse(cx, cy - 64, 12 + flicker * 0.4, 20 + flicker, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath(); ctx.ellipse(cx, cy - 62, 6, 11, 0, 0, Math.PI * 2); ctx.fill();
      } else if (activity > 15) {
        ctx.fillStyle = "#ef4444";
        ctx.beginPath(); ctx.arc(cx, cy - 62, 4.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = "rgba(148,163,184,0.45)";
        ctx.beginPath(); ctx.arc(cx - 4, cy - 72, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#334155";
        ctx.beginPath(); ctx.arc(cx, cy - 62, 3.5, 0, Math.PI * 2); ctx.fill();
      }

      // Panel status sisi aktif enzim di sebelah kanan
      const px = cx + 82, py = cy - 42;
      ctx.fillStyle = "rgba(15,23,42,0.85)";
      ctx.strokeStyle = s.denatured ? "#f43f5e" : activity > 55 ? "#22c55e" : "#fbbf24";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(px, py, 138, 92, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("KONDISI SISI AKTIF", px + 69, py + 18);
      if (s.denatured) {
        ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(px + 30, py + 52); ctx.quadraticCurveTo(px + 69, py + 32, px + 108, py + 58); ctx.stroke();
        ctx.fillStyle = "#fda4af"; ctx.fillText("Denaturasi Permanen", px + 69, py + 78);
      } else if (s.temp < 12) {
        ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(px + 69, py + 48, 16, 0.3, Math.PI * 2 - 0.3); ctx.fill();
        ctx.fillStyle = "#bae6fd"; ctx.fillText("Inaktif Sementara", px + 69, py + 78);
      } else if (Math.abs(s.ph - 7) >= 4) {
        ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.ellipse(px + 69, py + 48, 22, 11, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fde68a"; ctx.fillText("Bentuk Berubah (pH)", px + 69, py + 78);
      } else {
        ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.arc(px + 69, py + 48, 16, 0.45, Math.PI * 2 - 0.45); ctx.fill();
        ctx.fillStyle = "#86efac"; ctx.fillText("Komplemen Substrat", px + 69, py + 78);
      }

      const status = !s.h2o2 ? "Tidak Ada H₂O₂" : s.denatured ? "Denaturasi Permanen" : s.temp < 10 ? "Inaktif Dingin" : activity > 65 ? "Bara Menyala Terang" : "Bara Redup";
      return {
        m1: s.temp + " °C", m2: "pH " + s.ph.toFixed(1), m3: activity + "%", m4: status, chartVal: activity,
        title: "Enzim Katalase: 2 H₂O₂ → 2 H₂O + O₂",
        desc: "Katalase pada peroksisom hati menguraikan hidrogen peroksida (H₂O₂) yang bersifat toksik menjadi air dan oksigen (dibuktikan dengan bara api menyala). Pada suhu >55°C struktur tersier enzim rusak permanen (denaturasi irreversibel) sehingga tetap 0% walau didinginkan kembali — klik 'Ganti Ekstrak Hati Baru' untuk mengulang. Pada 0°C enzim hanya inaktif sementara (reversibel)."
      };
    }
  },

  photosynthesis: {
    name: "3. Fotosintesis Ingenhousz (Hydrilla verticillata)",
    category: "biotech",
    m1: "Intensitas Cahaya", m2: "Kadar NaHCO3", m3: "Gelembung O2",
    state: { light: 75, co2: 60, color: "white", bubbles: [], gasLevel: 6 },
    init() {
      this.state = { light: 75, co2: 60, color: "white", bubbles: [], gasLevel: 6 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="control-label"><span>Intensitas Cahaya Lampu</span><span class="val" id="v-pho-l">75%</span></div>
          <input type="range" min="0" max="100" value="75" oninput="LAB_MODULES.photosynthesis.state.light=+this.value; document.getElementById('v-pho-l').textContent=this.value+'%'">
          <div class="control-label" style="margin-top:4px;"><span>Kadar CO₂ (NaHCO₃)</span><span class="val" id="v-pho-c">60%</span></div>
          <input type="range" min="10" max="100" value="60" oninput="LAB_MODULES.photosynthesis.state.co2=+this.value; document.getElementById('v-pho-c').textContent=this.value+'%'">
          <div class="btn-row" style="margin-top:5px;">
            <button type="button" class="ui-btn active" onclick="LAB_MODULES.photosynthesis.state.color='white'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">⚪ Putih</button>
            <button type="button" class="ui-btn" onclick="LAB_MODULES.photosynthesis.state.color='blue'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">🔵 Biru</button>
            <button type="button" class="ui-btn" onclick="LAB_MODULES.photosynthesis.state.color='red'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">🔴 Merah</button>
            <button type="button" class="ui-btn" onclick="LAB_MODULES.photosynthesis.state.color='green'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">🟢 Hijau</button>
          </div>
          <button type="button" class="ui-btn full-btn" style="margin-top:5px;" onclick="LAB_MODULES.photosynthesis.state.gasLevel=0; LAB_MODULES.photosynthesis.state.bubbles=[]">🔄 Reset Tabung Gas O₂</button>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const safeDt = Math.min(0.1, dt || 0.016);
      const t = performance.now() * 0.002;
      const specMap = { white: 1.0, blue: 0.95, red: 0.88, green: 0.22 };
      const specFactor = specMap[s.color] || 1.0;
      const o2Rate = Math.min(s.light, s.co2 * 1.1) * specFactor;
      s.gasLevel = Math.min(56, s.gasLevel + o2Rate * safeDt * 0.045);

      const cx = w / 2 + 12, cy = h / 2 + 30;

      // Lampu sorot dan berkas cahaya sesuai panjang gelombang
      const beamCol = s.color === "red" ? "rgba(244,63,94,0.28)" : s.color === "blue" ? "rgba(59,130,246,0.28)" : s.color === "green" ? "rgba(34,197,94,0.22)" : "rgba(253,224,71,0.26)";
      const bulbCol = s.color === "red" ? "#f43f5e" : s.color === "blue" ? "#3b82f6" : s.color === "green" ? "#22c55e" : "#fde047";
      if (s.light > 0) {
        ctx.fillStyle = beamCol;
        ctx.globalAlpha = Math.max(0.15, s.light / 100);
        ctx.beginPath(); ctx.moveTo(86, 62); ctx.lineTo(cx - 25, cy - 60); ctx.lineTo(cx - 60, cy + 84); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = "#334155";
      ctx.beginPath(); ctx.roundRect(50, 34, 42, 42, 8); ctx.fill();
      ctx.fillStyle = s.light > 0 ? bulbCol : "#475569";
      ctx.beginPath(); ctx.arc(88, 60, 14 + s.light * 0.08, 0, Math.PI * 2); ctx.fill();

      // Gelas beker berisi air + permukaan bergelombang
      ctx.fillStyle = "rgba(14, 165, 233, 0.22)";
      ctx.fillRect(cx - 98, cy - 72, 196, 160);
      ctx.fillStyle = "rgba(125, 211, 252, 0.35)";
      ctx.fillRect(cx - 98, cy - 74, 196, 5);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 98, cy - 86);
      ctx.lineTo(cx - 98, cy + 88);
      ctx.lineTo(cx + 98, cy + 88);
      ctx.lineTo(cx + 98, cy - 86);
      ctx.stroke();

      // Tanaman Hydrilla bertingkat daun (goyang lembut)
      const sway = Math.sin(t) * 4;
      ctx.strokeStyle = "#15803d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 82);
      ctx.quadraticCurveTo(cx + sway * 0.6, cy + 35, cx + sway, cy - 12);
      ctx.stroke();
      for (let ly = cy + 68; ly >= cy - 2; ly -= 13) {
        const lx = cx + sway * ((cy + 82 - ly) / 94);
        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.ellipse(lx - 15, ly, 13, 4.2, -0.3, 0, Math.PI * 2);
        ctx.ellipse(lx + 15, ly - 2, 13, 4.2, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Penyangga corong kaca terbalik
      ctx.fillStyle = "#64748b";
      ctx.fillRect(cx - 64, cy + 82, 10, 6);
      ctx.fillRect(cx + 54, cy + 82, 10, 6);
      ctx.strokeStyle = "rgba(226,232,240,0.85)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 60, cy + 80); ctx.lineTo(cx - 14, cy - 20); ctx.lineTo(cx - 14, cy - 60);
      ctx.moveTo(cx + 60, cy + 80); ctx.lineTo(cx + 14, cy - 20); ctx.lineTo(cx + 14, cy - 60);
      ctx.stroke();

      // Tabung reaksi penampung O2 (ter-clip rapi di dalam lengkung tabung)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy - 52); ctx.lineTo(cx - 16, cy - 110);
      ctx.arc(cx, cy - 110, 16, Math.PI, 0, false);
      ctx.lineTo(cx + 16, cy - 52);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = "rgba(241,245,249,0.85)";
      ctx.fillRect(cx - 16, cy - 126, 32, s.gasLevel);
      ctx.restore();

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy - 52); ctx.lineTo(cx - 16, cy - 110);
      ctx.arc(cx, cy - 110, 16, Math.PI, 0, false);
      ctx.lineTo(cx + 16, cy - 52); ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "center";
      if (s.gasLevel > 16) ctx.fillText("O₂", cx, cy - 124 + s.gasLevel * 0.65);

      // Gelembung O2 naik menuju ruang gas (berbasis dt)
      if (Math.random() < Math.min(1, (o2Rate / 85) * safeDt * 60)) {
        s.bubbles.push({ x: cx + (Math.random() - 0.5) * 18, y: cy + 28 });
      }
      ctx.fillStyle = "#e0f2fe";
      s.bubbles.forEach(b => {
        b.y -= (1.5 + o2Rate * 0.032) * safeDt * 45;
        ctx.beginPath(); ctx.arc(b.x, b.y, 2.7, 0, Math.PI * 2); ctx.fill();
      });
      s.bubbles = s.bubbles.filter(b => b.y > cy - 126 + s.gasLevel);

      const waveText = { white: "Putih (Spektrum Lengkap)", blue: "Biru (~450 nm)", red: "Merah (~660 nm)", green: "Hijau (~530 nm - Dipantulkan)" };
      const limiting = s.light < s.co2 * 0.9 ? "Faktor Pembatas: Cahaya" : s.co2 * 1.1 < s.light ? "Faktor Pembatas: CO₂" : "Seimbang";

      return {
        m1: s.light + "%", m2: s.co2 + "% CO₂", m3: Math.round(o2Rate * 0.65) + " gel/mnt", m4: limiting, chartVal: o2Rate,
        title: `Percobaan Ingenhousz — ${waveText[s.color]}`,
        desc: `Reaksi: 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. Klorofil a dan b menyerap spektrum biru (~450 nm) dan merah (~660 nm) paling kuat, sementara cahaya hijau dipantulkan sehingga laju gelembung O₂ turun tajam. NaHCO₃ berfungsi sebagai penyedia CO₂ terlarut. ${limiting}.`
      };
    }
  },

  virus: {
    name: "4. Siklus Replikasi Bakteriofag T4 (Litik & Lisogenik Lengkap)",
    category: "micro",
    m1: "Tahap Siklus", m2: "Virion / Profag", m3: "Integritas Inang",
    state: { mode: "lytic", stage: 0, playing: true, induced: false },
    init() {
      this.state = { mode: "lytic", stage: 0, playing: true, induced: false };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="btn-row">
            <button type="button" id="btn-vir-lytic" class="ui-btn danger-active active" onclick="LAB_MODULES.virus.state.mode='lytic'; LAB_MODULES.virus.state.stage=0; LAB_MODULES.virus.state.induced=false; LAB_MODULES.virus.state.playing=true; this.classList.add('active'); document.getElementById('btn-vir-lyso')?.classList.remove('active'); const pb=document.getElementById('btn-vir-play'); if(pb) pb.textContent='⏸ Pause';">💥 Siklus Litik</button>
            <button type="button" id="btn-vir-lyso" class="ui-btn" onclick="LAB_MODULES.virus.state.mode='lysogenic'; LAB_MODULES.virus.state.stage=0; LAB_MODULES.virus.state.induced=false; LAB_MODULES.virus.state.playing=true; this.classList.add('active'); document.getElementById('btn-vir-lytic')?.classList.remove('active'); const pb=document.getElementById('btn-vir-play'); if(pb) pb.textContent='⏸ Pause';">🧬 Siklus Lisogenik</button>
          </div>
          <div class="control-label" style="margin-top:6px;"><span>Progres Tahapan</span><span class="val" id="v-vir-s">0%</span></div>
          <input type="range" id="vir-slider" min="0" max="100" value="0" oninput="LAB_MODULES.virus.state.stage=+this.value">
          <div class="btn-row" style="margin-top:6px;">
            <button type="button" id="btn-vir-play" class="ui-btn" onclick="const s=LAB_MODULES.virus.state; s.playing=!s.playing; this.textContent=s.playing?'⏸ Pause':'▶ Play';">⏸ Pause</button>
            <button type="button" class="ui-btn amber-active" onclick="const s=LAB_MODULES.virus.state; s.mode='lytic'; s.stage=38; s.induced=true; s.playing=true; document.getElementById('btn-vir-lytic')?.classList.add('active'); document.getElementById('btn-vir-lyso')?.classList.remove('active'); const pb=document.getElementById('btn-vir-play'); if(pb) pb.textContent='⏸ Pause';">☀️ Induksi UV → Litik</button>
            <button type="button" class="ui-btn" onclick="const s=LAB_MODULES.virus.state; s.stage=0; s.induced=false;">🔄 Ulang</button>
          </div>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const safeDt = Math.min(0.1, dt || 0.016);
      if (s.playing) {
        s.stage = Math.min(100, s.stage + safeDt * 7.5);
        const sl = document.getElementById('vir-slider');
        if (sl) sl.value = Math.round(s.stage);
      }
      const lbl = document.getElementById('v-vir-s');
      if (lbl) lbl.textContent = Math.round(s.stage) + "%";

      const cx = w / 2, cy = h / 2 + 18;
      const isLytic = s.mode === "lytic";
      const isLysing = isLytic && s.stage > 82;

      const drawT4 = (x, y, sc = 1, empty = false, contract = false) => {
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
        // 4 serabut ekor perspektif
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.8;
        [-1, -0.5, 0.5, 1].forEach(d => {
          ctx.beginPath();
          ctx.moveTo(d * 6, contract ? 8 : 11);
          ctx.lineTo(d * 18, contract ? 3 : 4);
          ctx.lineTo(d * 23, contract ? 17 : 21);
          ctx.stroke();
        });
        // Selubung ekor kontraktil berulir
        const sh = contract ? 12 : 20;
        ctx.fillStyle = "#10b981"; ctx.fillRect(-4.5, -8, 9, sh);
        ctx.strokeStyle = "#064e3b"; ctx.lineWidth = 1;
        for (let yy = -4; yy < sh - 8; yy += 4) { ctx.beginPath(); ctx.moveTo(-4.5, yy); ctx.lineTo(4.5, yy); ctx.stroke(); }
        // Lempeng dasar
        ctx.fillStyle = "#fbbf24"; ctx.fillRect(-8.5, -8 + sh, 17, 3.5);
        // Kepala ikosahedral
        ctx.fillStyle = empty ? "rgba(56,189,248,0.18)" : "#0284c7";
        ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 - Math.PI / 6;
          const px = Math.cos(a) * 13, py = -21 + Math.sin(a) * 15;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // DNA di dalam kepala kapsid (jika belum disuntik)
        if (!empty) {
          ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(0, -21, 6, 0, Math.PI * 1.6); ctx.stroke();
        }
        ctx.restore();
      };

      const drawCell = (ox, oy, cw, ch, opts = {}) => {
        ctx.fillStyle = opts.lisogen ? "rgba(16,185,129,0.16)" : "rgba(16,185,129,0.12)";
        ctx.strokeStyle = opts.lysing ? "#f43f5e" : "#34d399";
        ctx.lineWidth = 4.5;
        ctx.setLineDash(opts.lysing ? [11, 8] : []);
        ctx.beginPath(); ctx.roundRect(ox - cw / 2, oy - ch / 2, cw, ch, ch / 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);

        // Kromosom bakteri (biru) + fragmen atau profag (merah)
        if (opts.brokenDNA) {
          ctx.strokeStyle = "rgba(56,189,248,0.4)"; ctx.lineWidth = 2.5; ctx.setLineDash([5, 6]);
          ctx.beginPath(); ctx.ellipse(ox - cw * 0.16, oy, cw * 0.18, ch * 0.22, 0.2, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(ox + (opts.shiftX || 0), oy, cw * 0.22, ch * 0.24, 0.2, 0, Math.PI * 2); ctx.stroke();
          if (opts.profag) {
            ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.ellipse(ox + (opts.shiftX || 0), oy, cw * 0.22, ch * 0.24, 0.2, -0.55, 0.65); ctx.stroke();
          }
        }
      };

      let m1Text = "", m2Text = "", titleText = "", descText = "";

      if (isLytic) {
        const lIdx = Math.min(4, Math.floor(s.stage / 20));
        const lSteps = ["1. Adsorpsi", "2. Injeksi DNA", "3. Eklifase & Sintesis", "4. Perakitan Virion", "5. Lisis Sel Inang"];
        m1Text = lSteps[lIdx];
        titleText = `Siklus Litik${s.induced ? " (Hasil Induksi UV)" : ""} — ${lSteps[lIdx]}`;

        drawCell(cx, cy, 276, 122, { brokenDNA: s.stage > 42, lysing: isLysing });

        if (!s.induced && s.stage < 88) {
          const fagY = s.stage < 18 ? cy - 126 + s.stage * 2.5 : cy - 82;
          drawT4(cx, fagY, 1.0, s.stage > 28, s.stage > 22);
        }
        if (s.stage > 19 && s.stage < 44) {
          ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 2.6;
          const depth = Math.min(46, (s.stage - 19) * 2.0);
          ctx.beginPath(); ctx.moveTo(cx, cy - 61);
          ctx.quadraticCurveTo(cx + 8, cy - 61 + depth * 0.5, cx, cy - 61 + depth); ctx.stroke();
        }
        if (s.stage >= 42 && s.stage < 62) {
          ctx.fillStyle = "#0ea5e9";
          for (let i = 0; i < 4; i++) {
            ctx.beginPath(); ctx.arc(cx - 58 + i * 38, cy - 18, 7, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#10b981"; ctx.fillRect(cx - 54 + i * 38, cy + 16, 4, 16);
            ctx.fillStyle = "#0ea5e9";
          }
          ctx.fillStyle = "#fde047"; ctx.font = "10px sans-serif"; ctx.textAlign = "center";
          ctx.fillText("Sintesis komponen kapsid, ekor & DNA virus terpisah", cx, cy + 44);
        }
        const virCount = s.stage >= 60 ? Math.min(8, Math.floor((s.stage - 56) / 5.5)) : 0;
        m2Text = virCount + " Virion";
        for (let i = 0; i < virCount; i++) {
          const baseX = cx - 78 + (i % 4) * 52;
          const baseY = cy - 10 + Math.floor(i / 4) * 38;
          const spread = isLysing ? (s.stage - 82) * 3.2 : 0;
          const ang = (i / Math.max(1, virCount)) * Math.PI * 2;
          drawT4(baseX + Math.cos(ang) * spread, baseY + Math.sin(ang) * spread * 0.75, 0.58, false, false);
        }
        descText = "Siklus Litik: (1) Adsorpsi fag T4 pada reseptor E. coli → (2) Injeksi DNA dengan kontraksi selubung ekor → (3) Eklifase: enzim virus menghancurkan DNA inang & mengambil alih ribosom untuk menyintesis komponen virus → (4) Perakitan virion baru → (5) Lisis dinding sel oleh enzim lisozim untuk melepaskan ratusan virion.";
      } else {
        const lsSteps = [
          "1. Adsorpsi",
          "2. Injeksi DNA",
          "3. Integrasi Profag",
          "4. Replikasi & Septum",
          "5. Pembelahan Biner (2 Sel)",
          "6. Koloni Sel Lisogenik (4 Sel)"
        ];
        const idx = Math.min(5, Math.floor(s.stage / 16.7));
        m1Text = lsSteps[idx];
        titleText = `Siklus Lisogenik — ${lsSteps[idx]}`;

        if (s.stage < 52) {
          drawCell(cx, cy, 272, 120, { profag: s.stage >= 35, lisogen: s.stage >= 35 });
          if (s.stage < 42) {
            const fagY = s.stage < 16 ? cy - 125 + s.stage * 2.7 : cy - 82;
            drawT4(cx, fagY, 1.0, s.stage > 26, s.stage > 20);
          }
          if (s.stage > 17 && s.stage < 37) {
            ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 2.6;
            const d = (s.stage - 17) * 2.4;
            ctx.beginPath(); ctx.moveTo(cx, cy - 60); ctx.quadraticCurveTo(cx + 8, cy - 60 + d * 0.5, cx, cy - 60 + d); ctx.stroke();
          }
          m2Text = s.stage >= 35 ? "1 Sel Profag" : "DNA Masuk";
        } else if (s.stage < 68) {
          const stretch = (s.stage - 52) * 2.2;
          ctx.fillStyle = "rgba(16,185,129,0.15)"; ctx.strokeStyle = "#34d399"; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.roundRect(cx - 140 - stretch * 0.4, cy - 54, 280 + stretch * 0.8, 108, 54); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.moveTo(cx, cy - 54); ctx.lineTo(cx, cy + 54); ctx.stroke(); ctx.setLineDash([]);
          [-68, 68].forEach(dx => {
            ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(cx + dx, cy, 40, 22, 0.15, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.ellipse(cx + dx, cy, 40, 22, 0.15, -0.55, 0.65); ctx.stroke();
          });
          m2Text = "2 Profag (Duplikasi)";
        } else if (s.stage < 84) {
          const sep = Math.min(82, 54 + (s.stage - 68) * 1.8);
          drawCell(cx - sep, cy, 134, 86, { profag: true, lisogen: true });
          drawCell(cx + sep, cy, 134, 86, { profag: true, lisogen: true });
          m2Text = "2 Sel Lisogenik";
        } else {
          [[-92, -40], [92, -40], [-92, 42], [92, 42]].forEach(([dx, dy]) => {
            drawCell(cx + dx, cy + dy, 126, 62, { profag: true, lisogen: true });
          });
          ctx.fillStyle = "rgba(251,191,36,0.9)"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
          ctx.fillText("Siap Induksi Stres / UV → Klik tombol 'Induksi UV'!", cx, cy + 98);
          m2Text = "4 Sel Lisogenik";
        }

        descText = "Siklus Lisogenik lengkap: (1) Adsorpsi & (2) Injeksi DNA → (3) Integrasi: enzim integrase menyisipkan DNA virus (merah) ke kromosom bakteri (biru) membentuk PROFAG → (4) Replikasi: kromosom beserta profag ikut terduplikasi → (5) Pembelahan Biner: terbentuk 2 sel anakan yang keduanya membawa profag → (6) Terus diwariskan ke koloni sel anakan tanpa melisiskan inang. Bila terpapar stres/UV, profag lepas (induksi) dan beralih ke siklus litik!";
      }

      // Garis timeline tahap di bagian bawah kanvas
      const barY = h - 24;
      ctx.fillStyle = "rgba(30,41,59,0.85)";
      ctx.beginPath(); ctx.roundRect(24, barY - 8, w - 48, 12, 6); ctx.fill();
      ctx.fillStyle = isLytic ? "#f43f5e" : "#38bdf8";
      ctx.beginPath(); ctx.roundRect(24, barY - 8, ((w - 48) * s.stage) / 100, 12, 6); ctx.fill();

      // Legenda warna di pojok kiri atas kanvas
      ctx.textAlign = "left"; ctx.font = "10px sans-serif";
      ctx.fillStyle = "#38bdf8"; ctx.fillText("■ DNA Inang", 14, 18);
      ctx.fillStyle = "#f43f5e"; ctx.fillText("■ DNA Virus / Profag", 96, 18);

      return {
        m1: m1Text,
        m2: m2Text,
        m3: isLysing ? "0% (Lisis)" : "100% (Utuh)",
        m4: isLytic ? "Litik" : "Lisogenik",
        chartVal: s.stage,
        title: titleText,
        desc: descText
      };
    }
  },

  bacteria: {
    name: "5. Identifikasi Bakteri Gram & Archaea Ekstremofil",
    category: "micro",
    m1: "Jenis Bakteri", m2: "Suhu Habitat", m3: "Ketahanan",
    state: { type: "gram_pos", temp: 37, stainStep: 4, autoStain: false, stainTimer: 0 },
    init() {
      this.state = { type: "gram_pos", temp: 37, stainStep: 4, autoStain: false, stainTimer: 0 };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="btn-row">
            <button type="button" class="ui-btn active" onclick="LAB_MODULES.bacteria.state.type='gram_pos'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">🟣 Gram +</button>
            <button type="button" class="ui-btn danger-active" onclick="LAB_MODULES.bacteria.state.type='gram_neg'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">🔴 Gram -</button>
            <button type="button" class="ui-btn amber-active" onclick="LAB_MODULES.bacteria.state.type='archaea'; LAB_MODULES.bacteria.state.autoStain=false; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">🌋 Archaea</button>
          </div>
          <div class="control-label" style="margin-top:6px;"><span>Tahap Pewarnaan Gram</span><span class="val" id="v-bac-st">4/4 Safranin</span></div>
          <div class="btn-row" id="bac-stain-row" style="margin-top:4px; flex-wrap:wrap;">
            <button type="button" class="ui-btn" data-step="0" onclick="LAB_MODULES.bacteria.state.stainStep=0; LAB_MODULES.bacteria.state.autoStain=false;">0. Asli</button>
            <button type="button" class="ui-btn" data-step="1" onclick="LAB_MODULES.bacteria.state.stainStep=1; LAB_MODULES.bacteria.state.autoStain=false;">1. Violet</button>
            <button type="button" class="ui-btn" data-step="2" onclick="LAB_MODULES.bacteria.state.stainStep=2; LAB_MODULES.bacteria.state.autoStain=false;">2. Iodin</button>
            <button type="button" class="ui-btn" data-step="3" onclick="LAB_MODULES.bacteria.state.stainStep=3; LAB_MODULES.bacteria.state.autoStain=false;">3. Alkohol</button>
            <button type="button" class="ui-btn active" data-step="4" onclick="LAB_MODULES.bacteria.state.stainStep=4; LAB_MODULES.bacteria.state.autoStain=false;">4. Safranin</button>
          </div>
          <button type="button" class="ui-btn green-active full-btn" style="margin-top:4px;" onclick="const s=LAB_MODULES.bacteria.state; if(s.type==='archaea'){return;} s.stainStep=0; s.autoStain=true; s.stainTimer=0;">▶ Jalankan Urutan Pewarnaan Otomatis</button>
          <div class="control-label" style="margin-top:6px;"><span>Suhu Lingkungan</span><span class="val" id="v-bac-t">37 °C</span></div>
          <input type="range" min="10" max="105" value="37" oninput="LAB_MODULES.bacteria.state.temp=+this.value; document.getElementById('v-bac-t').textContent=this.value+' °C'">
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const safeDt = Math.min(0.1, dt || 0.016);
      if (s.type === "archaea") s.autoStain = false;
      if (s.autoStain) {
        s.stainTimer += safeDt;
        if (s.stainTimer >= 1.5) {
          s.stainTimer = 0;
          if (s.stainStep < 4) s.stainStep++; else s.autoStain = false;
        }
      }
      const stepLabels = ["0/4 Tanpa Pewarna", "1/4 Kristal Violet", "2/4 Iodin (Mordan)", "3/4 Dekolorisasi Alkohol", "4/4 Safranin"];
      const sl = document.getElementById('v-bac-st');
      if (sl) sl.textContent = s.type === "archaea" ? "Uji Ekstremofil" : stepLabels[s.stainStep];
      document.querySelectorAll('#bac-stain-row button').forEach(b => {
        b.classList.toggle('active', s.type !== 'archaea' && Number(b.dataset.step) === s.stainStep);
      });

      const cx = w / 2, cy = h / 2 - 42;
      const t = performance.now() * 0.005;
      const damaged = s.type === "archaea" ? s.temp < 30 : s.temp > 58;

      // Warna sel mengikuti tahap pewarnaan Gram secara akurat
      let wallCol = "#94a3b8", fillCol = "rgba(148,163,184,0.18)";
      if (s.type === "archaea") {
        wallCol = "#f59e0b"; fillCol = "rgba(245,158,11,0.22)";
      } else if (s.stainStep === 0) {
        wallCol = "#cbd5e1"; fillCol = "rgba(226,232,240,0.14)";
      } else if (s.stainStep === 1) {
        wallCol = "#a855f7"; fillCol = "rgba(168,85,247,0.28)";
      } else if (s.stainStep === 2) {
        wallCol = "#6b21a8"; fillCol = "rgba(107,33,168,0.36)";
      } else if (s.stainStep === 3) {
        if (s.type === "gram_pos") { wallCol = "#6b21a8"; fillCol = "rgba(107,33,168,0.38)"; }
        else { wallCol = "rgba(203,213,225,0.65)"; fillCol = "rgba(255,255,255,0.06)"; }
      } else {
        if (s.type === "gram_pos") { wallCol = "#7e22ce"; fillCol = "rgba(126,34,206,0.40)"; }
        else { wallCol = "#f43f5e"; fillCol = "rgba(244,63,94,0.30)"; }
      }

      // Flagela bergerak
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let x = 0; x <= 68; x += 4) {
        const fy = Math.sin(x * 0.16 - t * 2.2) * 11;
        if (x === 0) ctx.moveTo(cx + 104, cy); else ctx.lineTo(cx + 104 + x, cy + fy);
      }
      ctx.stroke();

      // Pili di sekeliling sel
      ctx.strokeStyle = "rgba(226,232,240,0.55)"; ctx.lineWidth = 1.3;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 104, cy + Math.sin(a) * 44);
        ctx.lineTo(cx + Math.cos(a) * 120, cy + Math.sin(a) * 57);
        ctx.stroke();
      }

      // Badan sel bakteri (dengan efek putus bila lisis panas)
      ctx.fillStyle = fillCol; ctx.strokeStyle = wallCol;
      ctx.lineWidth = s.type === "gram_pos" ? 13 : s.type === "archaea" ? 9 : 4.5;
      ctx.setLineDash(damaged && s.type !== "archaea" ? [12, 8] : []);
      ctx.beginPath(); ctx.roundRect(cx - 104, cy - 42, 208, 84, 42); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);

      // Membran kedua (LPS) pada Gram negatif
      if (s.type === "gram_neg") {
        ctx.strokeStyle = s.stainStep === 4 ? "#fb7185" : wallCol;
        ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.roundRect(cx - 94, cy - 32, 188, 64, 32); ctx.stroke();
        ctx.setLineDash([]);
      }

      // DNA Nukleoid & Plasmid cincin di dalam
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let x = -48; x <= 48; x += 5) {
        const dy = Math.sin(x * 0.22) * 11;
        if (x === -48) ctx.moveTo(cx + x, cy + dy); else ctx.lineTo(cx + x, cy + dy);
      }
      ctx.stroke();
      ctx.strokeStyle = "#34d399"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(cx + 62, cy - 10, 8, 0, Math.PI * 2); ctx.stroke();

      // Diagram penampang dinding sel diperbesar di bawah sel
      const bx = cx - 155, by = cy + 72, bw = 310;
      ctx.fillStyle = "rgba(15,23,42,0.88)";
      ctx.strokeStyle = "rgba(148,163,184,0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, 88, 10); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("PENAMPANG DINDING SEL (DIPERBESAR)", cx, by + 15);

      ctx.textAlign = "left"; ctx.font = "10px sans-serif";
      if (s.type === "gram_pos") {
        ctx.fillStyle = "#7e22ce"; ctx.fillRect(bx + 14, by + 26, bw - 28, 28);
        ctx.fillStyle = "#fde047"; for (let tx = bx + 32; tx < bx + bw - 24; tx += 36) ctx.fillRect(tx, by + 22, 3, 30);
        ctx.fillStyle = "#0ea5e9"; ctx.fillRect(bx + 14, by + 60, bw - 28, 10);
        ctx.fillStyle = "#f8fafc"; ctx.fillText("Peptidoglikan Tebal (20–80 nm) + Asam Teikoat", bx + 20, by + 44);
        ctx.fillStyle = "#bae6fd"; ctx.fillText("Membran Plasma (Fosfolipid Bilayer Ester)", bx + 20, by + 81);
      } else if (s.type === "gram_neg") {
        ctx.fillStyle = "#e11d48"; ctx.fillRect(bx + 14, by + 24, bw - 28, 12);
        ctx.fillStyle = "#a78bfa"; ctx.fillRect(bx + 14, by + 42, bw - 28, 7);
        ctx.fillStyle = "#0ea5e9"; ctx.fillRect(bx + 14, by + 55, bw - 28, 10);
        ctx.fillStyle = "#ffe4e6"; ctx.fillText("Membran Luar LPS (Endotoksin, luntur alkohol)", bx + 20, by + 34);
        ctx.fillStyle = "#e2e8f0"; ctx.fillText("Peptidoglikan Tipis (2–7 nm) & Ruang Periplasma", bx + 20, by + 50);
        ctx.fillStyle = "#bae6fd"; ctx.fillText("Membran Plasma Dalam", bx + 20, by + 80);
      } else {
        ctx.fillStyle = "#d97706"; ctx.fillRect(bx + 14, by + 26, bw - 28, 16);
        ctx.fillStyle = "#fbbf24"; ctx.fillRect(bx + 14, by + 48, bw - 28, 16);
        ctx.fillStyle = "#fffbeb"; ctx.fillText("S-Layer Protein / Pseudopeptidoglikan (Tanpa Asam Muramat)", bx + 20, by + 38);
        ctx.fillStyle = "#451a03"; ctx.fillText("Monolayer Lipid Ikatan ETER (Stabil di >90°C)", bx + 20, by + 60);
        ctx.fillStyle = "#fde68a"; ctx.fillText("Tidak sensitif terhadap penisilin maupun lisozim", bx + 20, by + 80);
      }

      const stainNotes = [
        "Tahap 0 (Asli): Sel masih transparan/tidak berwarna sebelum pewarnaan.",
        "Tahap 1 (Kristal Violet): Semua bakteri menyerap pewarna dasar menjadi ungu.",
        "Tahap 2 (Iodin/Mordan): Iodin mengikat kristal violet membentuk kompleks CV-I yang besar.",
        "Tahap 3 (Alkohol/Aseton): Pada Gram+, pori peptidoglikan tebal menyusut & mengunci ungu; pada Gram-, membran luar LPS larut sehingga warna ungu LUNTUR.",
        "Tahap 4 (Safranin): Pewarna tandingan mewarnai ulang Gram- menjadi MERAH MUDA/MERAH, sedangkan Gram+ tetap UNGU pekat."
      ];

      const detailByType = {
        gram_pos: `${stainNotes[s.stainStep]} Dinding peptidoglikan tebal (20–80 nm) rentan antibiotik beta-laktam (penisilin). Contoh: Staphylococcus aureus, Bacillus subtilis.`,
        gram_neg: `${stainNotes[s.stainStep]} Membran luar lipopolisakarida (LPS) melindungi peptidoglikan tipis (2–7 nm) sehingga relatif lebih tahan penisilin & menghasilkan endotoksin. Contoh: Escherichia coli, Salmonella typhi.`,
        archaea: "Archaea bukan bakteri sejati: tidak punya peptidoglikan melainkan pseudopeptidoglikan/S-layer, dan ikatan ETER pada lipid membrannya tahan suhu ekstrem (>90°C), asam kuat, atau kadar garam tinggi. Contoh: Pyrococcus furiosus (sumber enzim Pfu polimerase PCR berketelitian tinggi) & Halobacterium. Catatan: Thermus aquaticus (sumber Taq polimerase) tergolong domain Bacteria, bukan Archaea."
      };

      const survive = s.type === "archaea" ? (s.temp > 55 ? 100 : 50) : (s.temp < 58 ? 95 : 10);
      return {
        m1: s.type === "gram_pos" ? "GRAM +" : s.type === "gram_neg" ? "GRAM -" : "ARCHAEA",
        m2: s.temp + " °C",
        m3: survive + "%",
        m4: survive > 60 ? "Bertahan" : "Lisis/Stres",
        chartVal: survive,
        title: s.type === "archaea" ? "Archaebacteria Ekstremofil" : `Identifikasi Bakteri ${s.type === "gram_pos" ? "Gram Positif (+)" : "Gram Negatif (-)"} — Tahap ${s.stainStep}/4`,
        desc: detailByType[s.type]
      };
    }
  },

  protista: {
    name: "6. Keragaman Protista Air Tawar (Amoeba, Paramecium, Euglena)",
    category: "micro",
    m1: "Spesimen", m2: "Alat Gerak", m3: "Fototaksis",
    state: { org: "paramecium", light: 70, pos: null },
    init() {
      this.state = { org: "paramecium", light: 70, pos: null };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="btn-row">
            <button type="button" class="ui-btn active" onclick="LAB_MODULES.protista.state.org='paramecium'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">Paramecium</button>
            <button type="button" class="ui-btn green-active" onclick="LAB_MODULES.protista.state.org='euglena'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">Euglena</button>
            <button type="button" class="ui-btn amber-active" onclick="LAB_MODULES.protista.state.org='amoeba'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">Amoeba</button>
          </div>
          <div class="control-label" style="margin-top:6px;"><span>Intensitas Cahaya Kanan</span><span class="val" id="v-pro-l">70%</span></div>
          <input type="range" min="0" max="100" value="70" oninput="LAB_MODULES.protista.state.light=+this.value; document.getElementById('v-pro-l').textContent=this.value+'%'">
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const safeDt = Math.min(0.1, dt || 0.016);
      const t = performance.now() * 0.005;
      const cy = h / 2;

      // Lapang pandang mikroskop
      ctx.fillStyle = "rgba(8,47,73,0.45)";
      ctx.beginPath(); ctx.arc(w / 2, cy, Math.min(w, h) * 0.44, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(56,189,248,0.45)"; ctx.lineWidth = 3; ctx.stroke();

      // Berkas cahaya dari sisi kanan
      if (s.light > 5) {
        const lg = ctx.createRadialGradient(w - 28, cy, 8, w - 28, cy, 175);
        lg.addColorStop(0, `rgba(253,224,71,${0.12 + s.light / 220})`);
        lg.addColorStop(1, "rgba(253,224,71,0)");
        ctx.fillStyle = lg;
        ctx.fillRect(w / 2 - 40, cy - 120, w / 2 + 40, 240);
      }

      // Skala mikroskop 50 µm
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(w / 2 - 120, h - 24); ctx.lineTo(w / 2 - 70, h - 24); ctx.stroke();
      ctx.fillStyle = "#cbd5e1"; ctx.font = "10px monospace"; ctx.textAlign = "center";
      ctx.fillText("50 µm", w / 2 - 95, h - 29);

      if (s.pos === null) s.pos = w / 2;
      const targetX = s.org === "euglena"
        ? (s.light <= 5 ? w / 2 + Math.sin(t * 0.35) * 32 : w / 2 + (s.light - 50) * 1.9)
        : w / 2 + Math.sin(t * 0.35) * 42;
      s.pos += (targetX - s.pos) * Math.min(1, safeDt * 2.2);

      ctx.save(); ctx.translate(s.pos, cy);
      if (s.org === "paramecium") {
        // Silia bergetar metakronal
        ctx.strokeStyle = "rgba(186,230,253,0.8)"; ctx.lineWidth = 1.4;
        for (let a = 0; a < Math.PI * 2; a += 0.2) {
          const x0 = Math.cos(a) * 68, y0 = Math.sin(a) * 28;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 * 1.15 + Math.sin(t * 2.2 + a * 3) * 3, y0 * 1.24); ctx.stroke();
        }
        // Bentuk sandal + lekuk mulut (oral groove)
        ctx.fillStyle = "rgba(56,189,248,0.52)"; ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 68, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(15,23,42,0.45)";
        ctx.beginPath(); ctx.ellipse(-18, 12, 18, 6, 0.35, 0, Math.PI * 2); ctx.fill();
        // Makronukleus + Mikronukleus
        ctx.fillStyle = "#1e3a8a"; ctx.beginPath(); ctx.ellipse(4, -4, 17, 9, 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#60a5fa"; ctx.beginPath(); ctx.arc(14, 7, 4, 0, Math.PI * 2); ctx.fill();
        // 2 Vakuola kontraktil berbentuk bintang berdenyut
        const vr = 5 + Math.abs(Math.sin(t * 0.9)) * 4;
        [-42, 42].forEach(vx => {
          ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.5;
          for (let k = 0; k < 6; k++) {
            const ka = (k * Math.PI) / 3;
            ctx.beginPath(); ctx.moveTo(vx, -2); ctx.lineTo(vx + Math.cos(ka) * (vr + 3), -2 + Math.sin(ka) * (vr + 3)); ctx.stroke();
          }
          ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(vx, -2, vr * 0.55, 0, Math.PI * 2); ctx.fill();
        });
      } else if (s.org === "euglena") {
        // Flagela panjang menarik sel
        ctx.strokeStyle = "#bef264"; ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let x = 0; x <= 60; x += 4) {
          const fy = Math.sin(x * 0.22 - t * 3) * 8;
          if (x === 0) ctx.moveTo(58, 0); else ctx.lineTo(58 + x, fy);
        }
        ctx.stroke();
        // Pelikel tubuh hijau lonjong
        ctx.fillStyle = "rgba(34,197,94,0.68)"; ctx.strokeStyle = "#bbf7d0"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 62, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Kloroplas lonjong di dalam
        ctx.fillStyle = "#15803d";
        [[-30, -5], [-12, 8], [8, -7], [-4, 0], [22, 6]].forEach(([kx, ky]) => {
          ctx.beginPath(); ctx.ellipse(kx, ky, 9, 4, 0.2, 0, Math.PI * 2); ctx.fill();
        });
        // Inti sel & Stigma (bintik mata merah)
        ctx.fillStyle = "#1e3a8a"; ctx.beginPath(); ctx.arc(-20, 4, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(40, -6, 5, 0, Math.PI * 2); ctx.fill();
      } else {
        // Amoeba dengan pseudopodia mengalir
        ctx.fillStyle = "rgba(56,189,248,0.4)"; ctx.strokeStyle = "#bae6fd"; ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.18) {
          const r = 38 + Math.sin(a * 4 + t * 0.6) * 14 + Math.cos(a * 3 - t * 0.35) * 9;
          const px = Math.cos(a) * r, py = Math.sin(a) * r * 0.82;
          if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Endoplasma berbutir + inti + vakuola makanan & kontraktil
        ctx.fillStyle = "#1d4ed8"; ctx.beginPath(); ctx.arc(-4, -2, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(20, -10, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#34d399"; ctx.beginPath(); ctx.arc(-18, 14, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      const infoMap = {
        paramecium: ["Silia", "Ciliata — Heterotrof", "Paramecium caudatum bergerak menggunakan ribuan silia, makan lewat lekuk mulut (oral groove), mengatur keseimbangan air memakai 2 vakuola kontraktil berbentuk bintang, dan memiliki makronukleus serta mikronukleus."],
        euglena: ["Flagela + Stigma", "Flagellata — Miksotrof", "Euglena viridis memiliki kloroplas (fotosintesis) sekaligus dapat menyerap zat organik. Bintik mata (stigma merah) mendeteksi cahaya sehingga Euglena bergerak menuju cahaya (fototaksis positif). Saat gelap, Euglena bergerak acak di sekitar pusat lapang pandang."],
        amoeba: ["Pseudopodia", "Rhizopoda — Heterotrof", "Amoeba proteus bergerak & menelan mangsa (fagositosis) menggunakan juluran sitoplasma (kaki semu/pseudopodia), dilengkapi vakuola makanan serta vakuola kontraktil."]
      };
      const cur = infoMap[s.org];
      return {
        m1: s.org.toUpperCase(), m2: cur[0], m3: s.org === "euglena" ? (s.light <= 5 ? "Acak (Gelap)" : "Positif") : "Netral", m4: cur[1], chartVal: s.light,
        title: `Protista: ${s.org.charAt(0).toUpperCase() + s.org.slice(1)}`,
        desc: cur[2]
      };
    }
  },

  fungi: {
    name: "7. Pertumbuhan Hifa Fungi & Uji Daya Hambat Penicillium",
    category: "micro",
    m1: "Kelembapan", m2: "Zona Bening", m3: "Hari Inkubasi",
    state: { hum: 80, days: 4, penicillin: true, targetBac: "gram_pos" },
    init() {
      this.state = { hum: 80, days: 4, penicillin: true, targetBac: "gram_pos" };
      document.getElementById('dynamic-controls').innerHTML = `
        <div class="control-group">
          <div class="control-label"><span>Kelembapan Substrat</span><span class="val" id="v-fun-h">80%</span></div>
          <input type="range" min="20" max="100" value="80" oninput="LAB_MODULES.fungi.state.hum=+this.value; document.getElementById('v-fun-h').textContent=this.value+'%'">
          <div class="control-label" style="margin-top:4px;"><span>Lama Inkubasi</span><span class="val" id="v-fun-d">4 Hari</span></div>
          <input type="range" min="1" max="7" value="4" oninput="LAB_MODULES.fungi.state.days=+this.value; document.getElementById('v-fun-d').textContent=this.value+' Hari'">
          <div class="btn-row" style="margin-top:6px;">
            <button type="button" class="ui-btn active" onclick="LAB_MODULES.fungi.state.targetBac='gram_pos'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">🟣 Uji Gram +</button>
            <button type="button" class="ui-btn danger-active" onclick="LAB_MODULES.fungi.state.targetBac='gram_neg'; this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active')); this.classList.add('active');">🔴 Uji Gram -</button>
          </div>
          <button type="button" class="ui-btn green-active full-btn" style="margin-top:5px;" onclick="const s=LAB_MODULES.fungi.state; s.penicillin=!s.penicillin; this.textContent=s.penicillin?'💊 Koloni Penicillium: AKTIF':'💊 Koloni Penicillium: NONAKTIF'; this.classList.toggle('green-active', s.penicillin);">💊 Koloni Penicillium: AKTIF</button>
        </div>`;
    },
    update(dt, ctx, w, h) {
      const s = this.state;
      const cx = w / 2, cy = h / 2;

      // Cawan petri kaca + media nutrien agar (Ø standar 90 mm)
      ctx.fillStyle = "#1e293b"; ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, 130, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Hamparan koloni bakteri uji di atas agar
      ctx.fillStyle = s.targetBac === "gram_pos" ? "rgba(250,204,21,0.3)" : "rgba(244,63,94,0.22)";
      ctx.beginPath(); ctx.arc(cx, cy, 122, 0, Math.PI * 2); ctx.fill();

      // Titik-titik koloni bakteri merata (diameter zona maks 84 mm di dalam cawan 90 mm)
      ctx.fillStyle = s.targetBac === "gram_pos" ? "rgba(253,224,71,0.55)" : "rgba(251,113,133,0.45)";
      const effHum = s.hum / 100;
      const bacFactor = s.targetBac === "gram_pos" ? 1.0 : 0.38;
      const rawZoneRadiusMm = s.penicillin ? (10 + s.days * 4.5) * effHum * bacFactor : 0;
      const zoneMm = Math.min(42, Math.round(rawZoneRadiusMm));
      const zonePx = Math.min(92, zoneMm * 2.1);

      for (let i = 0; i < 65; i++) {
        const a = (i * 2.399);
        const r = 18 + Math.sqrt(i / 65) * 100;
        if (r > zonePx + 5) {
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (s.penicillin) {
        // Zona bening transparan
        ctx.fillStyle = "rgba(15,23,42,0.92)";
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(8, zonePx), 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);

        // Hifa bercabang radial
        const moldR = Math.max(10, Math.min(zonePx - 6, 8 + s.days * 2.2 * effHum));
        ctx.strokeStyle = "rgba(248,250,252,0.85)"; ctx.lineWidth = 1.3;
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI * 2) / 16;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (moldR + 4), cy + Math.sin(a) * (moldR + 4)); ctx.stroke();
        }
        ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.arc(cx, cy, moldR + 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0d9488"; ctx.beginPath(); ctx.arc(cx, cy, Math.max(6, moldR - 3), 0, Math.PI * 2); ctx.fill();

        // Penggaris ukur diameter zona bening
        const rulerY = Math.min(h - 28, cy + zonePx + 10);
        ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx - zonePx, rulerY); ctx.lineTo(cx + zonePx, rulerY); ctx.stroke();
        ctx.fillStyle = "#fde047"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(`Diameter ≈ ${zoneMm * 2} mm`, cx, Math.min(h - 12, rulerY + 14));
      }

      const status = !s.penicillin ? "Bakteri Tumbuh Merata" : zoneMm > 28 ? "Daya Hambat Sangat Kuat" : zoneMm > 14 ? "Daya Hambat Sedang" : "Daya Hambat Lemah";
      return {
        m1: s.hum + "%", m2: (zoneMm * 2) + " mm", m3: s.days + " Hari", m4: status, chartVal: Math.min(100, Math.round((zoneMm / 42) * 100)),
        title: `Antibiosis Penicillium rubens/chrysogenum vs ${s.targetBac === "gram_pos" ? "Bakteri Gram +" : "Bakteri Gram -"}`,
        desc: "Jamur Penicillium (galur historis Fleming dulunya disebut P. notatum, kini diklasifikasikan P. rubens; produksi industri memakai P. chrysogenum) mensekresikan antibiotik penisilin (cincin beta-laktam) yang menghambat ikatan silang peptidoglikan dinding sel bakteri. Pada bakteri Gram+ (Staphylococcus aureus) zona bening jauh lebih lebar dibanding Gram- (E. coli) karena Gram- memiliki membran luar LPS pelindung. Skala cawan Petri standar: 90 mm."
      };
    }
  }
};
