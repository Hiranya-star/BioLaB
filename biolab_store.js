/* ================= BIOLAB STORE, 64-CODON ENGINE & SHARED HELPERS ================= */
(function () {
  const STORAGE_KEY = 'biolab_v2_store';

  const DEFAULT_STORE = {
    version: 2,
    progress: {
      modulesVisited: {},      // { viewId: { count, lastAt } }
      simsCompleted: {},       // { simKey: { count, lastAt } }
      biolearnRead: {},        // { moduleId: true }
      challengeScore: 0,
      challengeBest: 0,
      challengeTopicStats: {}, // { topic: { right, wrong } }
      challengeHistory: [],    // [{ at, diff, topic, right, total }]
      casesSolved: {},         // { idx: { right, total, at } }
      bioinfoRuns: 0
    },
    savedRuns: [],             // disiapkan untuk Tahap 2 (Experiment Comparison)
    scenarios: [],             // disiapkan untuk Tahap 2 (Sandbox)
    worksheets: {},            // disiapkan untuk Tahap 3 (LKPD)
    researchProjects: [],      // disiapkan untuk Tahap 3 (BioResearch)
    badges: []                 // [{ id, title, icon, at }]
  };

  const BADGE_DEFS = {
    first_challenge: { title: 'Langkah Pertama', icon: '🥉', desc: 'Menjawab soal pertama di BioLaB Challenge.' },
    challenge_50: { title: 'Penjelajah Biologi', icon: '🥈', desc: 'Mencapai total skor Challenge ≥ 50.' },
    challenge_120: { title: 'Master BioChallenge', icon: '🏆', desc: 'Mencapai total skor Challenge ≥ 120.' },
    bioinfo_analyst: { title: 'Analis Molekuler', icon: '🧬', desc: 'Menjalankan analisis sekuens di BioInfo Studio.' },
    bioinfo_compare: { title: 'Detektif Mutasi', icon: '🔬', desc: 'Membandingkan dua sekuens DNA/RNA.' },
    dna_master: { title: 'Penerjemah Kodon', icon: '⚗️', desc: 'Menerjemahkan urutan mRNA dengan kodon START & STOP.' }
  };

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_STORE));
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      const base = cloneDefault();
      return {
        ...base,
        ...parsed,
        progress: { ...base.progress, ...(parsed.progress || {}) }
      };
    } catch {
      return cloneDefault();
    }
  }

  let _store = loadStore();

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_store));
    } catch {
      // Abaikan bila localStorage penuh atau mode privat memblokir penyimpanan
    }
  }

  function showToast(message, tone = 'emerald') {
    let host = document.getElementById('biolab-toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'biolab-toast-host';
      host.className = 'biolab-toast-host';
      document.body.appendChild(host);
    }
    const el = document.createElement('div');
    el.className = `biolab-toast ${tone}`;
    el.textContent = message;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function awardBadge(id) {
    if (!BADGE_DEFS[id]) return false;
    if (_store.badges.some(b => b.id === id)) return false;
    const def = BADGE_DEFS[id];
    _store.badges.push({ id, title: def.title, icon: def.icon, desc: def.desc, at: Date.now() });
    saveStore();
    showToast(`${def.icon} Lencana Terbuka: ${def.title}`, 'amber');
    return true;
  }

  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- TABEL 64 KODON RNA STANDAR ---------- */
  const CODON_TABLE = {
    UUU: { c3: 'Phe', c1: 'F', id: 'Fenilalanin', cat: 'Nonpolar' },
    UUC: { c3: 'Phe', c1: 'F', id: 'Fenilalanin', cat: 'Nonpolar' },
    UUA: { c3: 'Leu', c1: 'L', id: 'Leusin', cat: 'Nonpolar' },
    UUG: { c3: 'Leu', c1: 'L', id: 'Leusin', cat: 'Nonpolar' },
    UCU: { c3: 'Ser', c1: 'S', id: 'Serin', cat: 'Polar' },
    UCC: { c3: 'Ser', c1: 'S', id: 'Serin', cat: 'Polar' },
    UCA: { c3: 'Ser', c1: 'S', id: 'Serin', cat: 'Polar' },
    UCG: { c3: 'Ser', c1: 'S', id: 'Serin', cat: 'Polar' },
    UAU: { c3: 'Tyr', c1: 'Y', id: 'Tirosin', cat: 'Polar' },
    UAC: { c3: 'Tyr', c1: 'Y', id: 'Tirosin', cat: 'Polar' },
    UAA: { c3: 'STOP', c1: '*', id: 'STOP (Ochre)', cat: 'Stop' },
    UAG: { c3: 'STOP', c1: '*', id: 'STOP (Amber)', cat: 'Stop' },
    UGU: { c3: 'Cys', c1: 'C', id: 'Sistein', cat: 'Polar' },
    UGC: { c3: 'Cys', c1: 'C', id: 'Sistein', cat: 'Polar' },
    UGA: { c3: 'STOP', c1: '*', id: 'STOP (Opal)', cat: 'Stop' },
    UGG: { c3: 'Trp', c1: 'W', id: 'Triptofan', cat: 'Nonpolar' },

    CUU: { c3: 'Leu', c1: 'L', id: 'Leusin', cat: 'Nonpolar' },
    CUC: { c3: 'Leu', c1: 'L', id: 'Leusin', cat: 'Nonpolar' },
    CUA: { c3: 'Leu', c1: 'L', id: 'Leusin', cat: 'Nonpolar' },
    CUG: { c3: 'Leu', c1: 'L', id: 'Leusin', cat: 'Nonpolar' },
    CCU: { c3: 'Pro', c1: 'P', id: 'Prolin', cat: 'Nonpolar' },
    CCC: { c3: 'Pro', c1: 'P', id: 'Prolin', cat: 'Nonpolar' },
    CCA: { c3: 'Pro', c1: 'P', id: 'Prolin', cat: 'Nonpolar' },
    CCG: { c3: 'Pro', c1: 'P', id: 'Prolin', cat: 'Nonpolar' },
    CAU: { c3: 'His', c1: 'H', id: 'Histidin', cat: 'Basa (+)' },
    CAC: { c3: 'His', c1: 'H', id: 'Histidin', cat: 'Basa (+)' },
    CAA: { c3: 'Gln', c1: 'Q', id: 'Glutamin', cat: 'Polar' },
    CAG: { c3: 'Gln', c1: 'Q', id: 'Glutamin', cat: 'Polar' },
    CGU: { c3: 'Arg', c1: 'R', id: 'Arginin', cat: 'Basa (+)' },
    CGC: { c3: 'Arg', c1: 'R', id: 'Arginin', cat: 'Basa (+)' },
    CGA: { c3: 'Arg', c1: 'R', id: 'Arginin', cat: 'Basa (+)' },
    CGG: { c3: 'Arg', c1: 'R', id: 'Arginin', cat: 'Basa (+)' },

    AUU: { c3: 'Ile', c1: 'I', id: 'Isoleusin', cat: 'Nonpolar' },
    AUC: { c3: 'Ile', c1: 'I', id: 'Isoleusin', cat: 'Nonpolar' },
    AUA: { c3: 'Ile', c1: 'I', id: 'Isoleusin', cat: 'Nonpolar' },
    AUG: { c3: 'Met', c1: 'M', id: 'Metionin (Start)', cat: 'Start' },
    ACU: { c3: 'Thr', c1: 'T', id: 'Treonin', cat: 'Polar' },
    ACC: { c3: 'Thr', c1: 'T', id: 'Treonin', cat: 'Polar' },
    ACA: { c3: 'Thr', c1: 'T', id: 'Treonin', cat: 'Polar' },
    ACG: { c3: 'Thr', c1: 'T', id: 'Treonin', cat: 'Polar' },
    AAU: { c3: 'Asn', c1: 'N', id: 'Asparagin', cat: 'Polar' },
    AAC: { c3: 'Asn', c1: 'N', id: 'Asparagin', cat: 'Polar' },
    AAA: { c3: 'Lys', c1: 'K', id: 'Lisin', cat: 'Basa (+)' },
    AAG: { c3: 'Lys', c1: 'K', id: 'Lisin', cat: 'Basa (+)' },
    AGU: { c3: 'Ser', c1: 'S', id: 'Serin', cat: 'Polar' },
    AGC: { c3: 'Ser', c1: 'S', id: 'Serin', cat: 'Polar' },
    AGA: { c3: 'Arg', c1: 'R', id: 'Arginin', cat: 'Basa (+)' },
    AGG: { c3: 'Arg', c1: 'R', id: 'Arginin', cat: 'Basa (+)' },

    GUU: { c3: 'Val', c1: 'V', id: 'Valin', cat: 'Nonpolar' },
    GUC: { c3: 'Val', c1: 'V', id: 'Valin', cat: 'Nonpolar' },
    GUA: { c3: 'Val', c1: 'V', id: 'Valin', cat: 'Nonpolar' },
    GUG: { c3: 'Val', c1: 'V', id: 'Valin', cat: 'Nonpolar' },
    GCU: { c3: 'Ala', c1: 'A', id: 'Alanin', cat: 'Nonpolar' },
    GCC: { c3: 'Ala', c1: 'A', id: 'Alanin', cat: 'Nonpolar' },
    GCA: { c3: 'Ala', c1: 'A', id: 'Alanin', cat: 'Nonpolar' },
    GCG: { c3: 'Ala', c1: 'A', id: 'Alanin', cat: 'Nonpolar' },
    GAU: { c3: 'Asp', c1: 'D', id: 'Asam Aspartat', cat: 'Asam (-)' },
    GAC: { c3: 'Asp', c1: 'D', id: 'Asam Aspartat', cat: 'Asam (-)' },
    GAA: { c3: 'Glu', c1: 'E', id: 'Asam Glutamat', cat: 'Asam (-)' },
    GAG: { c3: 'Glu', c1: 'E', id: 'Asam Glutamat', cat: 'Asam (-)' },
    GGU: { c3: 'Gly', c1: 'G', id: 'Glisin', cat: 'Nonpolar' },
    GGC: { c3: 'Gly', c1: 'G', id: 'Glisin', cat: 'Nonpolar' },
    GGA: { c3: 'Gly', c1: 'G', id: 'Glisin', cat: 'Nonpolar' },
    GGG: { c3: 'Gly', c1: 'G', id: 'Glisin', cat: 'Nonpolar' }
  };

  /* ---------- HELPER SEKUENS DNA / RNA ---------- */
  function stripFastaAndClean(raw, mode = 'AUTO') {
    const body = String(raw || '')
      .split(/\r?\n/)
      .filter(line => !line.trim().startsWith('>'))
      .join('')
      .toUpperCase()
      .replace(/[^ATGCU]/g, '');

    let detected = 'DNA_CODING';
    if (mode === 'AUTO') {
      detected = body.includes('U') ? 'MRNA' : 'DNA_CODING';
    } else {
      detected = mode;
    }

    const cleaned = detected === 'MRNA'
      ? body.replace(/T/g, 'U')
      : body.replace(/U/g, 'T');

    return { seq: cleaned, type: detected };
  }

  function complementDNA(dna) {
    const map = { A: 'T', T: 'A', G: 'C', C: 'G' };
    return dna.split('').map(b => map[b] || b).join('');
  }

  function reverseStr(s) {
    return s.split('').reverse().join('');
  }

  function toMrna(seq, type) {
    if (type === 'MRNA') return seq;
    if (type === 'DNA_TEMPLATE') {
      const map = { A: 'U', T: 'A', G: 'C', C: 'G' };
      return seq.split('').map(b => map[b] || b).join('');
    }
    // DNA coding strand (sense): sama dengan mRNA kecuali T -> U
    return seq.replace(/T/g, 'U');
  }

  function getAnticodon(codon) {
    const map = { A: 'U', U: 'A', G: 'C', C: 'G' };
    return codon.split('').map(b => map[b] || b).join('');
  }

  function translateMrna(mrna, frame = 0, startAtAug = false) {
    let startIdx = Math.max(0, Math.min(2, frame));
    if (startAtAug) {
      const augPos = mrna.indexOf('AUG', startIdx);
      if (augPos === -1) return { codons: [], peptide1: '', foundStart: false, foundStop: false };
      startIdx = augPos;
    }
    const codons = [];
    let foundStart = false;
    let foundStop = false;
    for (let i = startIdx; i + 2 < mrna.length; i += 3) {
      const triplet = mrna.slice(i, i + 3);
      const info = CODON_TABLE[triplet] || { c3: '???', c1: '?', id: 'Tidak Dikenal', cat: 'Unknown' };
      if (triplet === 'AUG') foundStart = true;
      codons.push({
        pos: i + 1,
        codon: triplet,
        anticodon: info.c3 === 'STOP' ? '—' : getAnticodon(triplet),
        ...info
      });
      if (info.c3 === 'STOP') {
        foundStop = true;
        if (startAtAug) break;
      }
    }
    const peptide1 = codons.map(c => c.c1).join('');
    return { codons, peptide1, foundStart, foundStop };
  }

  /* ---------- RUMUS KATALASE TUNGGAL (SINKRON DENGAN HEATMAP) ---------- */
  function calcCatalaseActivity(temp, ph, hasH2O2 = true, denatured = false) {
    if (!hasH2O2 || denatured || temp > 55) return 0;
    let tFactor;
    if (temp <= 0) tFactor = 0.05;
    else if (temp <= 37) tFactor = 0.08 + (temp / 37) * 0.92;
    else tFactor = Math.max(0.1, 1 - ((temp - 37) / 18) * 0.9);
    const pFactor = Math.max(0, 1 - Math.abs(ph - 7) / 4.8);
    return Math.round(tFactor * pFactor * 100);
  }

  /* ---------- API STORE PUBLIK ---------- */
  const BioLabStore = {
    BADGE_DEFS,
    get() { return _store; },
    save: saveStore,
    escHtml,
    showToast,
    awardBadge,
    calcCatalaseActivity,
    seq: {
      stripFastaAndClean,
      complementDNA,
      reverseStr,
      toMrna,
      getAnticodon,
      translateMrna
    },
    trackVisit(viewId) {
      if (!viewId) return;
      const cur = _store.progress.modulesVisited[viewId] || { count: 0, lastAt: 0 };
      _store.progress.modulesVisited[viewId] = { count: cur.count + 1, lastAt: Date.now() };
      saveStore();
    },
    recordChallengeAnswer(topic, isRight, pts = 10) {
      if (isRight) {
        _store.progress.challengeScore += pts;
        if (_store.progress.challengeScore > _store.progress.challengeBest) {
          _store.progress.challengeBest = _store.progress.challengeScore;
        }
      }
      const stat = _store.progress.challengeTopicStats[topic] || { right: 0, wrong: 0 };
      if (isRight) stat.right++;
      else stat.wrong++;
      _store.progress.challengeTopicStats[topic] = stat;
      saveStore();

      awardBadge('first_challenge');
      if (_store.progress.challengeScore >= 50) awardBadge('challenge_50');
      if (_store.progress.challengeScore >= 120) awardBadge('challenge_120');
    },
    resetChallengeScore() {
      _store.progress.challengeScore = 0;
      saveStore();
    },
    recordBioinfoRun(isCompare = false, hasORF = false) {
      _store.progress.bioinfoRuns += 1;
      saveStore();
      awardBadge('bioinfo_analyst');
      if (isCompare) awardBadge('bioinfo_compare');
      if (hasORF) awardBadge('dna_master');
    },
    logSimRun(entry) {
      _store.savedRuns.unshift({ id: 'run_' + Date.now(), at: Date.now(), ...entry });
      if (_store.savedRuns.length > 60) _store.savedRuns.pop();
      saveStore();
    },
    getSimRuns() { return _store.savedRuns; }
  };

  window.BIOLAB_CODON_TABLE = CODON_TABLE;
  window.BioLabStore = BioLabStore;
})();
