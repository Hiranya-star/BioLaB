# 📓 AI Development Logbook — Virtual BioLab SMA

**Proyek:** Virtual BioLab SMA (Laboratorium Virtual, Eksplorasi Konsep, & Riset Biologi Interaktif)  
**Pengembang:** HIRANYA JASMINE — SMAN 1 BLITAR
**Asisten Pengembangan AI:** Gemini (Google)  
**Teknologi:** HTML5 Canvas, CSS3, Vanilla JavaScript (ES6+), Web Audio API, LocalStorage, MediaPipe Hands

---

## 🎯 Ringkasan Proyek
Dokumen ini mencatat riwayat iterasi, keputusan desain, pemecahan masalah teknis, dan penyempurnaan fitur selama pengembangan **Virtual BioLab SMA** dari prototipe simulasi praktikum awal menjadi platform laboratorium virtual dan riset terpadu untuk jenjang SMA (Kelas 10–12).

---

## 📅 Log Iterasi Pengembangan

### Iterasi 1: Pengembangan Fondasi Simulasi Praktikum Biologi SMA (Bab 1–5)
* **Tujuan:** Menyediakan laboratorium praktikum biologi berbasis web dengan visualisasi interaktif, instrumen digital, grafik *real-time*, dan interaksi gestur tangan (*hand-tracking*).
* **Implementasi:**
  * Membangun mesin simulasi untuk 5 klaster materi Biologi SMA (Bioteknologi & Metabolisme, Mikrobiologi, Sel & Transpor, Fisiologi Manusia, serta Genetika & Ekosistem).
  * Mengintegrasikan pustaka **MediaPipe Hands** untuk interaksi gestur kamera (menuang bahan fermentasi, rotasi model 3D, dan zoom cubit).
  * Menambahkan HUD kontrol waktu (`Normal`, `Slow-Mo 0.25x`, `Pause`), 4 sensor digital, grafik kurva dinamis, efek suara Web Audio, serta mode tantangan soal mandiri.

### Iterasi 2: Penyempurnaan Detail Replikasi Virus Bakteriofag T4
* **Masalah yang Ditemukan:** Pada modul replikasi virus sebelumnya, animasi proses injeksi materi genetik (asam nukleat) dan penetrasi dinding sel bakteri masih terlalu sederhana.
* **Solusi & Pembaruan:**
  * Merancang ulang animasi siklus **Litik dan Lisogenik** menjadi **5 tahap detail** (*Adsorpsi*, *Penetrasi & Injeksi DNA*, *Sintesis & Replikasi*, *Perakitan Virion*, serta *Lisis / Integrasi Profag*).
  * Menambahkan visualisasi untai ganda DNA virus berwarna emas di dalam kepala kapsid ikosahedral yang mengalir masuk melewati tabung inti ekor saat selubung ekor berkontraksi menembus peptidoglikan bakteri.
  * Menyertakan tombol kontrol per tahapan serta tombol **Induksi UV** untuk memicu peralihan dari siklus lisogenik ke litik.

### Iterasi 3: Perancangan Arsitektur Platform Terpadu (4 Pilar & 12 Fitur)
* **Tujuan:** Memperluas cakupan aplikasi agar tidak hanya sebatas simulasi praktikum, melainkan mencakup seluruh siklus metode ilmiah (observasi, eksplorasi konsep, pencatatan data, hingga penyusunan laporan).
* **Arsitektur Baru (4 Pilar Utama):**
  1. **A. Virtual Laboratory:** *Virtual Microscope*, *Specimen Library*, *3D Biology Viewer*, dan *Experiment Simulator*.
  2. **B. Interactive Biology Explorer:** *Cell Explorer*, *DNA Explorer*, dan *Bio Case Investigation*.
  3. **C. Research & Data Laboratory:** *Digital Lab Notebook* (`localStorage`), *Experiment Comparison*, *Microscope Image Annotation*, dan *Live Experiment Monitoring*.
  4. **D. Scientific Report:** *Scientific Report Builder* dengan fitur ekspor cetak PDF (`@media print`).

### Iterasi 4: Redesain Antarmuka Ringkas (Homescreen & Collapsible Sidebar)
* **Masalah yang Ditemukan:** Bertambahnya jumlah fitur menjadi 12 modul berpotensi membuat layar terasa penuh apabila seluruh kontrol ditampilkan sekaligus.
* **Solusi & Pembaruan:**
  * Merancang halaman depan (**Homescreen**) dengan kartu navigasi 4 pilar utama, pencarian cepat materi/spesimen, dan pintasan praktikum.
  * Mengubah menu samping menjadi **Collapsible Sidebar (`☰`)** dengan sistem akordeon yang dapat dilipat agar area kanvas praktikum dan mikroskop mendapatkan ruang layar maksimal.

### Iterasi 5: Penggabungan Penuh Fitur Lama ke Platform Baru (Zero Feature Loss)
* **Masalah yang Ditemukan:** Pada prototipe awal arsitektur 12 modul, sebagian dari 14 modul praktikum lama dan detail animasi 5 tahap replikasi virus sempat belum terhubung ke ruang kerja baru.
* **Solusi & Pembaruan:**
  * Menggabungkan seluruh **14 modul praktikum Bab 1–5** dari versi lama ke dalam *Experiment Simulator (A4)* secara utuh tanpa menghilangkan satu pun fitur.
  * Menghubungkan hasil simulasi langsung ke **Digital Lab Notebook (C8)** dan **Experiment Comparison (C9)**, serta menyatukan renderer 3D mikroorganisme lama dengan model sel dan organ di **3D Biology Viewer (A3)**.
  * Merapikan struktur file menjadi 6 file terpadu (`index.html`, `style.css`, `modules_biotech_micro.js`, `modules_cell_physio_gen.js`, `data_modules.js`, dan `app.js` sebagai pengganti `core.js`).

### Iterasi 6: Dokumentasi & Penyesuaian Tata Letak Identitas Pengembang
* **Pembaruan:**
  * Menyusun dokumentasi proyek (`README.md`) dan catatan log pengembangan (`AI_LOGBOOK.md`).
  * Menambahkan *footer* biodata pengembang pada bagian bawah **Homescreen** serta menyesuaikan tata letak perataan kiri (`justify-content: flex-start`) agar tautan profil tidak tertutup oleh widget preview kamera di pojok kanan bawah.

---

## 🧩 Ringkasan Kontribusi AI & Peran Pengembang
| Aspek Pengembangan | Peran Pengembang (Siswa/Kreator) | Peran Asisten AI (Gemini) |
| :--- | :--- | :--- |
| **Konsep & Kurikulum** | Menentukan ruang lingkup materi Biologi SMA, merancang struktur 4 pilar (12 fitur), serta mengevaluasi kesesuaian alur praktikum. | Memetakan konsep kurikulum menjadi spesifikasi teknis dan menyarankan integrasi antarmodul. |
| **Desain UI/UX** | Mengusulkan konsep *Homescreen* ringkas, *Collapsible Sidebar*, penempatan biodata, serta menguji tata letak di browser. | Menerjemahkan kebutuhan tata letak menjadi kode HTML5/CSS3 responsif dan memperbaiki tumpang tindih elemen. |
| **Pemrograman & Visual** | Melakukan pengujian fungsional tiap simulasi, mengevaluasi detail visual (seperti injeksi DNA virus), dan melaporkan bug. | Menyusun kode simulasi `<canvas>`, integrasi sensor/grafik, *MediaPipe Hands*, serta penyimpanan laporan `localStorage`. |
