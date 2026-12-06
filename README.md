# 🧬 Virtual BioLab SMA

**Platform Laboratorium Virtual, Eksplorasi Konsep, & Riset Biologi Interaktif Berbasis Web**

Virtual BioLab SMA adalah aplikasi laboratorium virtual berbasis web (HTML5 Canvas, CSS3, dan Vanilla JavaScript) yang dirancang khusus untuk pembelajaran dan praktikum Biologi tingkat SMA (Kelas 10, 11, dan 12). Aplikasi ini menggabungkan simulasi eksperimen interaktif, mikroskop digital, penjelajah model 3D berbasis gestur tangan (*hand-tracking*), pencatatan data riset digital, hingga penyusunan laporan ilmiah siap ekspor PDF dalam satu antarmuka ringkas.

## 📂 Struktur File Proyek

Pastikan keenam file berikut berada di dalam **satu folder yang sama** agar aplikasi berjalan dengan sempurna:

```
Virtual-BioLab-SMA/
├── index.html                  # Struktur utama antarmuka (Homescreen, Collapsible Sidebar & 12 Ruang Kerja)
├── style.css                   # Tata letak responsif, tema gelap laboratorium, dan aturan cetak PDF (@media print)
├── modules_biotech_micro.js    # Mesin simulasi praktikum Bab 1 (Bioteknologi & Metabolisme) & Bab 2 (Mikrobiologi)
├── modules_cell_physio_gen.js  # Mesin simulasi praktikum Bab 3 (Sel), Bab 4 (Fisiologi), & Bab 5 (Genetika & Ekosistem)
├── data_modules.js             # Basis data spesimen, organel sel, studi kasus investigasi, dan kuis interaktif
├── app.js                      # Pengendali utama navigasi, mikroskop, 3D viewer, webcam, sensor, & notebook
└── README.md                   # Dokumentasi panduan penggunaan aplikasi

```

*(Catatan: File `core.js` dari versi awal telah dilebur dan diperbarui sepenuhnya ke dalam `app.js`.)*

## ✨ Fitur Utama (4 Pilar & 12 Modul Terpadu)

### 🏠 Navigasi & Antarmuka Ringkas

* **Homescreen (Beranda):** Gerbang utama berisi ringkasan 4 pilar riset, bilah pencarian cepat materi/spesimen, dan tombol pintasan langsung ke praktikum.

* **Collapsible Sidebar (`☰`):** Menu navigasi samping dengan sistem akordeon yang dapat dilipat/disembunyikan kapan saja untuk memaksimalkan luas layar praktikum.

* **Kontrol Gestur Webcam (MediaPipe Hands) & Efek Suara:** Mendukung interaksi tangan melalui kamera untuk memutar model 3D 360°, mencubit untuk zoom, serta menuang dan mengaduk campuran pada praktikum bioteknologi.

### 🔬 A. Virtual Laboratory

1. **Virtual Microscope:** Pengamatan preparat digital (*Allium cepa*, Epitel Pipi, *Rhoeo discolor*, Bakteri, *Paramecium*) dengan pengaturan perbesaran (`100x–1000x`), fokus lensa, pencahayaan diafragma, label identifikasi, serta integrasi langsung ke fitur anotasi dan catatan lab.

2. **Specimen Library:** Katalog referensi sel, jaringan, organ, dan mikroorganisme lengkap dengan nama ilmiah, klasifikasi taksonomi, karakteristik, habitat, dan fungsi biologis.

3. **3D Biology Viewer:** Visualisasi model tiga dimensi yang dapat diputar 360°, diperbesar, dan dibedah lapisannya (*Exploded View*), mencakup Bakteriofag T4, Coronavirus/HIV, *E. coli*, Jamur (*Zygomycota, Ascomycota, Basidiomycota*), Sel Tumbuhan, Sel Hewan, Jantung Manusia, dan Mitokondria.

4. **Experiment Simulator (14 Modul Praktikum Lengkap):**

   * **Bab 1 — Bioteknologi & Metabolisme:** Fermentasi Konvensional & Modern (interaksi gestur tuang webcam), Fotosintesis Ingenhousz (*Hydrilla*), dan Uji Enzim Katalase.

   * **Bab 2 — Mikrobiologi:** Replikasi Virus Bakteriofag T4 (Siklus Litik & Lisogenik 5 tahap lengkap dengan injeksi untai asam nukleat DNA), Kultur Bakteri (Pewarnaan Gram, *Archaebacteria* vs. *Eubacteria*, & Uji Antibiotik), serta Anatomi 3D Mikroorganisme.

   * **Bab 3 — Sel, Transpor & Klasifikasi:** Osmosis & Plasmolisis (*Rhoeo discolor*), Transpor Membran Aktif ($\text{Na}^+/\text{K}^+$) & Pasif, Klasifikasi 5 Kingdom, dan Kunci Determinasi Dikotom.

   * **Bab 4 — Fisiologi Manusia:** Sistem Saraf & Penghantaran Impuls Sinapsis serta Sistem Peredaran Darah Jantung & Gelombang EKG.

   * **Bab 5 — Genetika & Ekosistem:** Uji Zat Makanan (Lugol, Benedict, Biuret, Sudan III), Sintesis Protein & Analisis Mutasi Genetik, Persilangan Hukum Mendel, serta Dinamika Ekosistem & Piramida Energi.

   * *Dilengkapi kontrol waktu (`Normal`, `Slow-Mo 0.25x`, `Pause`, `Reset`), 4 sensor digital real-time, grafik kurva dinamis, dan **Mode Tantangan Praktikum Mandiri**.*

### 🧬 B. Interactive Biology Explorer

5. **Cell Explorer:** Eksplorasi interaktif bagian-bagian sel tumbuhan dan sel hewan, perbandingan organel, serta kuis identifikasi fungsi organel.

6. **DNA Explorer:** Simulasi struktur heliks ganda DNA, aturan pasangan basa nitrogen ($\text{A}=\text{T}$ dan $\text{G}\equiv\text{C}$), replikasi semikonservatif, proses transkripsi-translasi, dan kuis kodon.

7. **Bio Case Investigation:** Studi kasus pemecahan masalah ilmiah (eutrofikasi danau, resistensi bakteri terhadap antibiotik, dan kegagalan fermentasi tapai) berbasis analisis data.

### 📊 C. Research & Data Laboratory

 8. **Digital Lab Notebook:** Buku catatan laboratorium digital untuk menyimpan judul, rumusan masalah, hipotesis, alat/bahan, langkah kerja, dan hasil pengamatan secara otomatis di browser (`localStorage`).

 9. **Experiment Comparison:** Tabel dan grafik batang untuk membandingkan hasil pengukuran antarvariabel atau antarperlakuan percobaan secara berdampingan.

10. **Microscope Image Annotation:** Alat untuk mengunggah foto mikroskop atau menangkap layar dari *Virtual Microscope*, lalu menambahkan titik penanda berwarna, panah, dan keterangan struktur.

11. **Live Experiment Monitoring:** Pemantauan grafik parameter suhu, kelembapan relatif, intensitas cahaya, dan pH secara *real-time* (berjalan otomatis dalam mode simulasi tanpa memerlukan perangkat keras eksternal).

### 📄 D. Scientific Report

12. **Scientific Report Builder:** Penyusun laporan praktikum sistematis yang menarik data langsung dari *Digital Lab Notebook* ke dalam format kertas kerja ilmiah dan dapat diekspor langsung menjadi dokumen **PDF** melalui fitur cetak browser.

## 🚀 Cara Menjalankan Aplikasi

1. **Ekstrak Semua File:** Pastikan seluruh file aplikasi berada dalam satu folder yang sama.

2. **Buka di Browser:** Klik ganda file **`index.html`** atau buka menggunakan browser modern seperti **Google Chrome**, **Microsoft Edge**, atau **Mozilla Firefox**.

3. **Izin Kamera (Opsional):**

   * Saat browser meminta izin akses kamera (*Webcam*), klik **Allow / Izinkan** jika ingin menggunakan kontrol gestur tangan (*hand-tracking*).

   * Jika tidak memiliki kamera atau memilih menonaktifkannya, seluruh fitur tetap dapat dioperasikan 100% menggunakan **mouse** atau **layar sentuh**.

   * *Catatan: Fitur pelacakan kamera memerlukan koneksi internet ringan saat pertama kali dimuat untuk mengambil pustaka MediaPipe Hands dari CDN.*

## 🛠️ Teknologi yang Digunakan

* **Frontend:** HTML5 (`<canvas>` 2D Rendering), CSS3 (Flexbox, Grid, Print Media Queries)

* **Logika & Simulasi:** Vanilla JavaScript (ES6+), Web Audio API (sintesis efek suara laboratorium), Web Storage API (`localStorage`)

* **Computer Vision:** MediaPipe Hands (deteksi titik sendi jari untuk gestur rotasi, cubit/zoom, dan tuang)

## 👨‍💻 Biodata Pengembang

* **Nama:** Hiranya Jasmine Ramadhani
* **Instansi:** SMAN 1 BLITAr
* **Instagram:** [@hinyaanya](https://instagram.com/hinyaanya)
