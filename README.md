# 🧬 Virtual BioLab SMA

**Platform Laboratorium Virtual, Eksplorasi Konsep, & Riset Biologi Interaktif Berbasis Web**

Virtual BioLab SMA adalah aplikasi laboratorium virtual berbasis web (HTML5 Canvas, CSS3, dan Vanilla JavaScript) yang dirancang khusus untuk pembelajaran dan praktikum Biologi tingkat SMA (Kelas 10, 11, dan 12). Aplikasi ini menggabungkan simulasi eksperimen interaktif, mikroskop digital, penjelajah model 3D berbasis gestur tangan (*hand-tracking*), anatomi & fisiologi manusia beranimasi, pencatatan data riset digital, hingga penyusunan laporan ilmiah siap ekspor PDF dalam satu antarmuka ringkas.

## 📂 Struktur File Proyek

Pastikan file-file berikut berada di dalam **satu folder yang sama** agar aplikasi berjalan dengan sempurna:

```text
Virtual-BioLab-SMA/
├── index.html                  # Struktur utama antarmuka (Homescreen, Collapsible Sidebar & ruang kerja)
├── style.css                   # Tata letak responsif, tema gelap laboratorium, dan aturan cetak PDF (@media print)
├── modules_biotech_micro.js    # Mesin simulasi praktikum Bab 1 (Bioteknologi & Metabolisme) & Bab 2 (Mikrobiologi)
├── modules_cell_physio_gen.js  # Mesin simulasi praktikum Bab 3 (Sel), Bab 4 (Fisiologi), & Bab 5 (Genetika & Ekosistem)
├── biolearn_and_bioinfo.js     # BioLearn, Bioprocess Animation, Human Anatomy Explorer, BioInfo, Taksonomi, Ekosistem & Histologi
├── data_modules.js             # Basis data spesimen, organel sel, studi kasus investigasi, dan kuis interaktif
├── app.js                      # Pengendali utama navigasi, mikroskop, 3D viewer, webcam, sensor, & notebook
└── README.md                   # Dokumentasi panduan penggunaan aplikasi
```

## ✨ Fitur Utama (Terpadu & Interaktif)

### 🏠 Navigasi & Antarmuka Ringkas

* **Homescreen (Beranda):** Gerbang utama berisi ringkasan pilar riset, bilah pencarian cepat materi/spesimen, dan tombol pintasan langsung ke praktikum.
* **Collapsible Sidebar (`☰`):** Menu navigasi samping dengan sistem akordeon yang dapat dilipat/disembunyikan kapan saja untuk memaksimalkan luas layar praktikum.
* **Kontrol Gestur Webcam (MediaPipe Hands) & Efek Suara:** Mendukung interaksi tangan melalui kamera untuk memutar model 3D $360^\circ$, mencubit untuk zoom, serta menuang dan mengaduk campuran pada praktikum bioteknologi.

### 🔬 A. Virtual Laboratory

1. **Virtual Microscope:** Pengamatan preparat digital (*Allium cepa*, Epitel Pipi, *Rhoeo discolor*, Bakteri, *Paramecium*) dengan pengaturan perbesaran (`100x–1000x`), fokus lensa, pencahayaan diafragma, label identifikasi, serta integrasi langsung ke fitur anotasi dan catatan lab.
2. **Specimen Library:** Katalog referensi sel, jaringan, organ, dan mikroorganisme lengkap dengan nama ilmiah, klasifikasi taksonomi, karakteristik, habitat, dan fungsi biologis.
3. **3D Biology Viewer:** Visualisasi model yang dapat diputar $360^\circ$, diperbesar, dan dibedah lapisannya (*Exploded View*), mencakup:
   * **Bakteriofag T4** & **Coronavirus/HIV** (kapsid ikosahedral, DNA spiral, serabut ekor, *spike* glikoprotein).
   * **Jamur Zygomycota (*Rhizopus stolonifer*):** Lengkap dengan substrat, stolon, rizoid, sporangiofor, apofisis, kolumela, sporangium pecah yang melepaskan spora, serta **zigosporangium berduri**.
   * **Jamur Ascomycota** (askokarp cawan & askus berisi 8 askospora) & **Basidiomycota** (tudung, lamela, cincin, tangkai).
   * **Sel Tumbuhan**, **Sel Hewan**, **Mitokondria berkrista**, **Jantung Manusia berdetak**, ***E. coli***, dan **Double Helix DNA**.
4. **Experiment Simulator (14 Modul Praktikum Lengkap):**
   * **Bab 1 — Bioteknologi & Metabolisme:**
     * *Fermentasi Anaerob (Saccharomyces cerevisiae):* Labu Erlenmeyer berskala, endapan ragi, kadar substrat glukosa, kontrol suhu & pH, uap panas saat denaturasi (`>52°C`), busa, dan balon gas $\text{CO}_2$.
     * *Uji Enzim Katalase:* Ekstrak hati + $\text{H}_2\text{O}_2$, busa $\text{O}_2$, uji bara api menyala/redup/berasap, serta panel kondisi sisi aktif enzim (normal, inaktif dingin, perubahan pH, denaturasi).
     * *Fotosintesis Ingenhousz (Hydrilla verticillata):* Kontrol intensitas cahaya, kadar $\text{NaHCO}_3$ ($\text{CO}_2$), dan spektrum warna (Putih, Biru, Merah, Hijau) dengan tabung gas $\text{O}_2$ yang terus terisi.
   * **Bab 2 — Mikrobiologi:**
     * *Replikasi Virus Bakteriofag T4:* **Siklus Litik (5 tahap)** & **Siklus Lisogenik lengkap (6 tahap)** sampai pembelahan biner menjadi koloni sel anakan berprofag, dilengkapi **Play/Pause**, **Ulang**, dan tombol **Induksi Radiasi UV**.
     * *Identifikasi Bakteri Gram & Archaea Ekstremofil:* Simulasi **4 tahap Pewarnaan Gram** (*Asli → Kristal Violet → Iodin → Alkohol → Safranin*) beserta tombol otomatis, diagram penampang dinding sel diperbesar (peptidoglikan, membran luar LPS, asam teikoat, dan lipid eter Archaea).
     * *Keragaman Protista Air Tawar:* Lapang pandang mikroskop skala $50\,\mu\text{m}$ untuk *Paramecium*, *Euglena* (fototaksis positif), dan *Amoeba*.
     * *Fungi & Uji Antibiosis Penicillium:* Cawan petri agar dengan penggaris ukur **zona bening (mm)**, lama inkubasi (1–7 hari), serta uji perbandingan **bakteri Gram + vs Gram -**.
   * **Bab 3 — Sel, Transpor & Klasifikasi:** Osmosis & Plasmolisis (*Rhoeo discolor*), Transpor Membran Aktif ($\text{Na}^+/\text{K}^+$) & Pasif, Klasifikasi 5 Kingdom, dan Kunci Determinasi Dikotom.
   * **Bab 4 — Fisiologi Manusia:** Sistem Saraf & Penghantaran Impuls Sinapsis serta Sistem Peredaran Darah Jantung & Gelombang EKG.
   * **Bab 5 — Genetika & Ekosistem:** Uji Zat Makanan (Lugol, Benedict, Biuret, Sudan III), Sintesis Protein & Analisis Mutasi Genetik, Persilangan Hukum Mendel, serta Dinamika Ekosistem & Piramida Energi.
   * *Dilengkapi kontrol waktu (`Normal`, `Slow-Mo 0.25x`, `Pause`, `Reset`), 4 sensor digital real-time, grafik kurva dinamis, dan **Mode Tantangan Praktikum Mandiri**.*

### 🧬 B. Interactive Biology Explorer

5. **BioLearn & Bioprocess Animation:** Panduan belajar per bab yang terhubung langsung ke modul simulasi (termasuk tautan **Virus & Replikasi** langsung ke simulator bakteriofag T4), serta animasi bertahap **Mitosis**, **Meiosis**, **Fotosintesis**, **Sintesis Protein**, dan **Peredaran Darah Ganda**.
6. **Human Anatomy Explorer:** Kanvas animasi interaktif untuk 5 sistem utama lengkap dengan tombol sorot bagian organ:
   * **Jantung:** 4 ruang berdetak, pembuluh besar, dan grafik **EKG (P-Q-R-S-T)** sinkron.
   * **Ginjal & Nefron (Sistem Ekskresi):** Penampang makro ginjal + zoom **nefron lengkap** (filtrasi, reabsorpsi, lengkung Henle, augmentasi).
   * **Paru-paru & Alveolus (Sistem Pernapasan):** Trakea bercincin, paru kanan 3 lobus & kiri 2 lobus, diafragma bergerak, serta zoom difusi $\text{O}_2/\text{CO}_2$ di alveolus–kapiler.
   * **Otak & Neuron Multipolar:** Serebrum, serebelum, batang otak, dan konduksi saltatori impuls listrik.
   * **Sistem Pencernaan:** Esofagus, hati, empedu, pankreas, lambung berbentuk J, usus besar & halus, serta zoom **vilus usus halus**.
7. **Cell Explorer, DNA Explorer & BioInfo:** Eksplorasi organel sel tumbuhan–hewan, replikasi–transkripsi–translasi DNA, kalkulator kadar `%GC` & komplemen sekuens DNA.
8. **Taxonomy Explorer, Histology Explorer & Ecosystem Simulator:** Perbandingan 10 spesies & kladogram otomatis, gambar jaringan mikroskopis berpin interaktif, serta grafik mangsa–predator **Lotka-Volterra**.
9. **Bio Case Investigation & BioChallenge:** Studi kasus pemecahan masalah ilmiah berbasis data dan kuis interaktif berjenjang (*Easy, Medium, Hard*).

### 📊 C. Research & Data Laboratory

10. **Digital Lab Notebook:** Buku catatan laboratorium digital untuk menyimpan judul, rumusan masalah, hipotesis, alat/bahan, langkah kerja, dan hasil pengamatan secara otomatis di browser (`localStorage`).
11. **Experiment Comparison & Heatmap:** Tabel dan grafik batang perbandingan hasil pengukuran antarperlakuan serta peta panas (*heatmap*) aktivitas enzim suhu vs pH.
12. **Microscope Image Annotation & Live Monitoring:** Anotasi foto mikroskop dan pemantauan grafik parameter suhu, kelembapan relatif, cahaya, serta pH secara *real-time*.

### 📄 D. Scientific Report

13. **Scientific Report Builder:** Penyusun laporan praktikum **7 bagian ilmiah terstruktur** (Latar Belakang & Rumusan Masalah, Hipotesis & Variabel, Alat/Bahan & Metode, Tabel Data Hasil, Analisis & Pembahasan, Kesimpulan, Daftar Pustaka) yang siap diekspor menjadi dokumen **PDF**.

## 🚀 Cara Menjalankan Aplikasi

1. **Ekstrak / Simpan Semua File:** Pastikan seluruh file aplikasi berada dalam satu folder yang sama.
2. **Buka di Browser:** Klik ganda file **`index.html`** atau akses melalui **GitHub Pages** menggunakan browser modern (**Google Chrome**, **Microsoft Edge**, atau **Mozilla Firefox**).
3. **Hard Refresh Setelah Update:** Jika kamu baru memperbarui file di GitHub, tekan **`Ctrl + Shift + R`** (atau **`Cmd + Shift + R`** di Mac) agar browser memuat versi terbaru.
4. **Izin Kamera (Opsional):** Klik **Allow / Izinkan** jika ingin menggunakan kontrol gestur tangan (*hand-tracking*). Tanpa kamera pun seluruh fitur tetap dapat dioperasikan 100% dengan **mouse** atau **layar sentuh**.

## 🛠️ Teknologi yang Digunakan

* **Frontend:** HTML5 (`<canvas>` 2D Rendering), CSS3 (Flexbox, Grid, Print Media Queries)
* **Logika & Simulasi:** Vanilla JavaScript (ES6+), Web Audio API (sintesis efek suara laboratorium), Web Storage API (`localStorage`)
* **Computer Vision:** MediaPipe Hands (deteksi titik sendi jari untuk gestur rotasi, cubit/zoom, dan tuang)

## 👨‍💻 Biodata Pengembang

* **Nama:** Hiranya Jasmine Ramadhani
* **Instansi:** SMAN 1 BLITAR
* **Instagram:** [@hinyaanya](https://instagram.com/hinyaanya)
