// ================= DATA SPECIMEN LIBRARY, 3D MODELS, CELL, DNA & BIO CASES =================
const SPECIMEN_DATA = [
  { name: "Sel Epidermis Bawang Merah", latin: "Allium cepa", category: "Sel & Organel", size: "150–250 µm", desc: "Sel tumbuhan berbentuk bata memanjang dengan dinding sel selulosa tegas, nukleus di tepi, dan vakuola sentral besar.", actionType: "microscope", actionTarget: "onion" },
  { name: "Sel Epitel Pipi Manusia", latin: "Homo sapiens", category: "Sel & Organel", size: "50–70 µm", desc: "Sel hewan berbentuk pipih tidak beraturan tanpa dinding sel, memiliki membran plasma tipis dan nukleus di tengah.", actionType: "microscope", actionTarget: "cheek" },
  { name: "Kloroplas & Stomata Daun", latin: "Tradescantia spathacea", category: "Jaringan & Organ", size: "30–45 µm", desc: "Mulut daun (stomata) diapit sepasang sel penjaga berbentuk ginjal yang mengatur pertukaran gas CO2 dan O2.", actionType: "microscope", actionTarget: "rhoeo" },
  { name: "Bakteri Batang & Bulat", latin: "Bacillus subtilis & E. coli", category: "Mikroorganisme", size: "1–5 µm", desc: "Organisme prokariotik uniseluler tanpa membran inti, berdinding peptidoglikan, dan berkembang biak melalui pembelahan biner.", actionType: "microscope", actionTarget: "bacteria" },
  { name: "Ciliata Air Tawar", latin: "Paramecium caudatum", category: "Mikroorganisme", size: "180–300 µm", desc: "Protista mirip hewan berbentuk sandal dengan rambut getar (silia), vakuola kontraktil osmoregulator, dan makronukleus.", actionType: "microscope", actionTarget: "paramecium" },
  { name: "Jantung Manusia (4 Ruang)", latin: "Cor humanum", category: "Jaringan & Organ", size: "12 cm × 8.5 cm", desc: "Organ pemompa darah sistem peredaran darah ganda yang terdiri dari atrium kanan-kiri dan ventrikel kanan-kiri.", actionType: "viewer3d", actionTarget: "heart_organ" },
  { name: "Bakteriofag T4", latin: "Escherichia virus T4", category: "Virus & Fungi", size: "90 nm × 200 nm", desc: "Virus kompleks pemakan bakteri E. coli dengan kapsid ikosahedral berisi DNA untai ganda, selubung kontraktil, dan serabut ekor.", actionType: "viewer3d", actionTarget: "virus_t4" },
  { name: "Kapang Tempe (Rhizopus)", latin: "Rhizopus oryzae", category: "Virus & Fungi", size: "Hifa Ø 6–15 µm", desc: "Jamur Zygomycota tidak bersekat (senositik) dengan stolon, rizoid penembus substrat kedelai, dan sporangiofor.", actionType: "viewer3d", actionTarget: "fungi_rhizopus" },
  { name: "Ragi Roti & Fermentasi", latin: "Saccharomyces cerevisiae", category: "Virus & Fungi", size: "5–10 µm", desc: "Jamur uniseluler Ascomycota yang bereproduksi dengan tunas (budding) dan mengubah glukosa menjadi etanol serta CO2.", actionType: "growth", actionTarget: "fungi" },
  { name: "Jamur Penicillium", latin: "Penicillium chrysogenum", category: "Virus & Fungi", size: "Konidia Ø 3–5 µm", desc: "Jamur Ascomycota berhifa sekat dengan konidiofor menyerupai kuas; penghasil antibiotik penisilin.", actionType: "viewer3d", actionTarget: "fungi_ascomycota" },
  { name: "Parasit Malaria", latin: "Plasmodium falciparum", category: "Mikroorganisme", size: "1.5–4 µm", desc: "Protozoa Sporozoa parasit intraseluler yang menginfeksi sel hati dan eritrosit manusia melalui vektor nyamuk Anopheles.", actionType: "microscope", actionTarget: "paramecium" },
  { name: "Tumbuhan Paku & Lumut", latin: "Nephrolepis & Bryophyta", category: "Organisme", size: "5–60 cm", desc: "Tumbuhan berspora yang mengalami pergiliran keturunan (metagenesis) antara fase gametofit dan sporofit.", actionType: "simulator", actionTarget: "taxonomy" }
];

const MODELS_3D_INFO = {
  virus_t4: { title: "Bakteriofag T4", parts: ["Kapsid Ikosahedral (DNA)", "Selubung Ekor Kontraktil", "Serabut Ekor & Lempeng Dasar"], desc: "Virus penginfeksi bakteri E. coli. Lempeng dasar mengenali reseptor dinding sel lalu menyuntikkan DNA." },
  virus_covid: { title: "Virus Bersampul (Coronavirus)", parts: ["Glikoprotein Spike (S)", "Amplop Lipid Bilayer", "Kapsid Heliks & RNA (+)"], desc: "Protein Spike berikatan dengan reseptor ACE2 sel inang untuk memulai fusi membran." },
  bacteria_ecoli: { title: "Sel Bakteri (Escherichia coli)", parts: ["Dinding Peptidoglikan & Kapsul", "Nukleoid DNA Sirkuler & Plasmid", "Flagela & Pili Konjugasi"], desc: "Sel prokariotik tanpa membran inti dengan ribosom 70S tersebar di sitoplasma." },
  fungi_rhizopus: { title: "Zygomycota (Rhizopus oryzae)", parts: ["Sporangium & Sporangiospora", "Sporangiofor & Stolon", "Rizoid Penyerap Nutrisi"], desc: "Hifa senositik tidak bersekat; berperan dalam fermentasi kedelai menjadi tempe." },
  fungi_ascomycota: { title: "Ascomycota (Penicillium)", parts: ["Konidia (Spora Aseksual)", "Konidiofor Bercabang", "Hifa Bersekat (Septa)"], desc: "Menghasilkan metabolit sekunder antibiotik penisilin untuk menghambat bakteri." },
  fungi_basidiomycota: { title: "Basidiomycota (Jamur Tudung)", parts: ["Pileus (Tudung) & Lamela", "Basidiospora", "Stipe (Tangkai) & Miselium"], desc: "Tubuh buah makroskopis (basidiokarp) dengan bilah insang penghasil basidiospora." },
  plant_cell: { title: "Sel Tumbuhan (Eukariotik)", parts: ["Dinding Sel Selulosa", "Kloroplas (Tilakoid & Stroma)", "Vakuola Sentral & Nukleus"], desc: "Memiliki bentuk tetap berkat dinding sel selulosa dan mampu berfotosintesis." },
  animal_cell: { title: "Sel Hewan (Eukariotik)", parts: ["Membran Plasma Fosfolipid", "Nukleus & Retikulum Endoplasma", "Mitokondria & Sentriol"], desc: "Tidak memiliki dinding sel maupun plastida; memiliki sentriol untuk pembelahan sel." },
  heart_organ: { title: "Organ Jantung Manusia", parts: ["Atrium Kanan & Kiri", "Ventrikel Kanan & Kiri", "Aorta & Katup Semilunar"], desc: "Ventrikel kiri memiliki dinding miokardium paling tebal untuk memompa darah ke seluruh tubuh." },
  mitochondria: { title: "Organel Mitokondria", parts: ["Membran Luar Permeabel", "Krista (Lipatan Membran Dalam)", "Matriks & DNA Mitokondria"], desc: "Tempat respirasi seluler aerob (siklus Krebs dan rantai transpor elektron) penghasil ATP." }
};

const BIO_CASES = [
  {
    chapter: "Bab 5 • Ekologi & Lingkungan",
    title: "Kasus 1: Ledakan Alga (Eutrofikasi) di Danau Pertanian",
    scenario: "Permukaan danau di dekat area pertanian intensif tertutup lapisan alga hijau pekat (algal bloom), diikuti kematian massal ikan pada dini hari.",
    data: "Kadar nitrat (NO₃⁻) dan fosfat (PO₄³⁻) air meningkat 6x lipat; kadar oksigen terlarut (DO) pada pukul 04.00 pagi turun hingga 1,4 mg/L (ambang normal ikan > 5 mg/L).",
    questions: [
      { q: "1. Apa pemicu utama ledakan populasi fitoplankton dan alga di danau tersebut?", opts: ["Limbah pupuk pertanian kaya nitrat dan fosfat yang terbawa aliran air", "Penurunan suhu air danau secara alami", "Berkurangnya intensitas cahaya matahari"], ans: 0, exp: "Nutrien nitrat (NO3-) dan fosfat (PO4^3-) menyuburkan pertumbuhan alga secara tak terkendali (eutrofikasi)." },
      { q: "2. Mengapa ikan banyak mati pada dini hari (pukul 04.00 pagi)?", opts: ["Alga menghasilkan racun sianida hanya pada malam hari", "Respirasi massal alga & bakteri pengurai menghabiskan oksigen terlarut saat tidak ada fotosintesis", "Suhu air membeku pada dini hari"], ans: 1, exp: "Tanpa cahaya matahari di malam hari, alga tidak berfotosintesis melainkan terus berespirasi menyerap O2." },
      { q: "3. Solusi jangka panjang terbaik untuk mencegah eutrofikasi berulang adalah...", opts: ["Menaburkan kaporit ke seluruh danau", "Mengatur dosis pupuk berimbang dan membuat zona penyangga vegetasi di tepi danau", "Menutup permukaan danau dengan terpal plastik"], ans: 1, exp: "Sabuk hijau vegetasi tepi perairan mampu menyerap kelebihan nitrat-fosfat sebelum masuk ke badan air." }
    ]
  },
  {
    chapter: "Bab 2 • Mikrobiologi (Bakteri)",
    title: "Kasus 2: Infeksi Bakteri Resisten Antibiotik di Klinik",
    scenario: "Pasien dengan infeksi saluran kemih tidak kunjung sembuh setelah mengonsumsi antibiotik amoksisilin selama 5 hari secara tidak teratur.",
    data: "Uji kultur dan difusi cakram menunjukkan koloni bakteri tetap tumbuh rapat hingga menyentuh cakram amoksisilin (zona hambat 0 mm), namun peka terhadap siprofloksasin (zona 24 mm).",
    questions: [
      { q: "1. Fenomena biologis apa yang teramati dari hasil uji difusi cakram tersebut?", opts: ["Bakteri mengalami mutasi / memperoleh gen resistensi antibiotik", "Antibiotik mempercepat pembelahan biner bakteri", "Media agar tidak mengandung nutrisi"], ans: 0, exp: "Zona hambat 0 mm menandakan bakteri kebal terhadap kerja amoksisilin." },
      { q: "2. Bagaimana bakteri dapat menyebarkan sifat resistensi ke bakteri lain di sekitarnya?", opts: ["Melalui transfer plasmid R lewat proses konjugasi (pili)", "Melalui fotosintesis anaerob", "Melalui pembentukan endospora di luar tubuh"], ans: 0, exp: "Plasmid R membawa gen pengode enzim beta-laktamase yang dapat berpindah antar-bakteri melalui konjugasi." },
      { q: "3. Langkah medis tepat berdasarkan uji sensitivitas laboratorium adalah...", opts: ["Menggandakan dosis amoksisilin hingga 10 kali lipat", "Mengganti antibiotik sesuai hasil uji kepekaan kultur dan menghabiskan resep tepat waktu", "Menghentikan semua pengobatan tanpa kontrol"], ans: 1, exp: "Pemilihan antibiotik berbasis uji kultur memastikan efektivitas terapi dan menekan seleksi strain resisten." }
    ]
  },
  {
    chapter: "Bab 1 • Bioteknologi & Metabolisme",
    title: "Kasus 3: Kegagalan Fermentasi Tapai Singkong",
    scenario: "Singkong rebus yang telah diberi ragi tapai dan disimpan dalam wadah tertutup selama 3 hari terasa sangat asam, berair keruh, dan tidak manis.",
    data: "Pengamatan mikroskopis menunjukkan dominasi bakteri batang Gram-positif penghasil asam laktat dan asam asetat (pH 3,6), sementara sel khamir Saccharomyces sedikit.",
    questions: [
      { q: "1. Apa penyebab utama rasa tapai berubah menjadi sangat asam alih-alih manis?", opts: ["Kontaminasi bakteri asam laktat/asetat akibat wadah atau alat kurang steril", "Kadar gula singkong terlalu tinggi", "Suhu ruang terlalu dingin (10°C)"], ans: 0, exp: "Kontaminasi bakteri mengubah glukosa menjadi asam laktat dan etanol menjadi asam asetat." },
      { q: "2. Peran utama khamir Saccharomyces cerevisiae dalam pembuatan tapai yang berhasil adalah...", opts: ["Mengubah pati menjadi maltosa lalu glukosa dan sedikit alkohol aromatik", "Menguraikan selulosa menjadi lemak", "Menghasilkan oksigen murni di dalam wadah"], ans: 0, exp: "Konsorsium ragi tapai menghidrolisis amilum menjadi gula sederhana sehingga terasa manis." },
      { q: "3. Bagaimana prosedur higienis untuk mencegah kegagalan fermentasi berikutnya?", opts: ["Mencampur ragi saat singkong masih mendidih 100°C", "Mendinginkan singkong hingga suhu ruang (±30°C) dengan alat bersih sebelum penaburan ragi", "Membuka tutup wadah setiap 1 jam"], ans: 1, exp: "Singkong yang terlalu panas mematikan khamir, sedangkan alat bersih mencegah kontaminasi bakteri asam." }
    ]
  },
  {
    chapter: "Bab 2 & 4 • Mikrobiologi & Saraf",
    title: "Kasus 4: Keracunan Makanan Kaleng (Clostridium botulinum)",
    scenario: "Tiga warga mengalami penglihatan ganda, kelumpuhan otot wajah, dan sesak napas setelah menyantap makanan kaleng rumahan yang kalengnya tampak menggembung.",
    data: "Isolasi laboratorium menemukan bakteri batang Gram-positif anaerob obligat pembentuk endospora yang menghasilkan toksin botulinum penghambat asetilkolin di sinapsis saraf-otot.",
    questions: [
      { q: "1. Mengapa kaleng makanan tersebut dapat menggembung sebelum dibuka?", opts: ["Respirasi anaerob bakteri menghasilkan akumulasi gas CO2 dan H2", "Reaksi oksidasi lapisan timah kaleng dengan oksigen", "Pemuaian cairan kaldu akibat penyimpanan di suhu ruang"], ans: 0, exp: "Metabolisme anaerob Clostridium menghasilkan gas yang menaikkan tekanan internal kaleng." },
      { q: "2. Mengapa perebusan biasa pada suhu 100°C selama 10 menit sering gagal mematikan bakteri ini?", opts: ["Memiliki dinding sel kitin yang tebal", "Membentuk struktur dorman endospora yang tahan suhu tinggi", "Memiliki kapsul lendir tahan asam lambung"], ans: 1, exp: "Endospora bakteri tahan terhadap air mendidih biasa sehingga memerlukan sterilisasi autoklaf (121°C bertekanan)." },
      { q: "3. Bagaimana mekanisme toksin botulinum menyebabkan kelumpuhan otot?", opts: ["Menghancurkan selubung mielin akson motorik secara permanen", "Menghambat pelepasan neurotransmiter asetilkolin di celah sinapsis", "Menurunkan kadar kalsium darah secara drastis"], ans: 1, exp: "Tanpa pelepasan asetilkolin ke reseptor sarkolema, impuls saraf gagal memicu kontraksi otot." }
    ]
  },
  {
    chapter: "Bab 5 • Genetika & Hereditas",
    title: "Kasus 5: Analisis Pewarisan Sifat Thalassemia pada Keluarga",
    scenario: "Sepasang suami istri tampak sehat tanpa gejala anemia berat, namun anak pertama mereka didiagnosis menderita Thalassemia mayor dan memerlukan transfusi darah berkala.",
    data: "Pemeriksaan genetika menunjukkan mutasi gen resesif autosomal (th) yang mengganggu sintesis rantai polipeptida beta-globin pada hemoglobin (Hb = 6,2 g/dL).",
    questions: [
      { q: "1. Berdasarkan silsilah tersebut, apa genotipe kedua orang tua?", opts: ["Keduanya homozigot dominan (ThTh)", "Keduanya heterozigot pembawa sifat / carrier (Thth)", "Salah satu homozigot resesif (thth) dan lainnya normal (ThTh)"], ans: 1, exp: "Orang tua fenotipe normal yang menurunkan alel resesif (thth) pada anaknya pasti bergenotipe heterozigot carrier (Thth)." },
      { q: "2. Berapa peluang anak berikutnya lahir normal dan tidak membawa sifat (ThTh)?", opts: ["25%", "50%", "75%"], ans: 0, exp: "Persilangan Thth × Thth menghasilkan rasio genotipe 1 ThTh (25%) : 2 Thth (50%) : 1 thth (25%)." },
      { q: "3. Mengapa penderita Thalassemia mayor mengalami anemia kronis?", opts: ["Sumsum tulang gagal memproduksi sel darah putih", "Eritrosit rapuh dan cepat lisis akibat struktur hemoglobin tidak normal", "Pembuluh darah arteri mengalami penyempitan"], ans: 1, exp: "Kekurangan rantai globin menyebabkan eritrosit mudah pecah (hemolisis) sehingga kadar Hb turun." }
    ]
  },
  {
    chapter: "Bab 5 • Ekosistem Laut & Simbiosis",
    title: "Kasus 6: Pemutihan Terumbu Karang (Coral Bleaching)",
    scenario: "Suhu permukaan laut meningkat sekitar 2,5°C selama musim kemarau panjang. Ekosistem terumbu karang dangkal berubah menjadi putih pucat dan rapuh.",
    data: "Pengamatan jaringan polip karang memperlihatkan keluarnya mikroalga fotosintetik (Zooxanthellae) hingga 85% dari lapisan endodermis polip karang.",
    questions: [
      { q: "1. Bentuk interaksi simbiosis apa yang terputus akibat kenaikan suhu laut tersebut?", opts: ["Parasitisme antara karang dan ikan", "Mutualisme antara polip karang dan alga Zooxanthellae", "Komensalisme antara terumbu karang dan plankton"], ans: 1, exp: "Zooxanthellae memasok glukosa dan O2 hasil fotosintesis, sementara karang memberi tempat berlindung serta CO2." },
      { q: "2. Mengapa terumbu karang terlihat berwarna putih setelah alga keluar?", opts: ["Rangka kapur (CaCO3) polip yang transparan terlihat langsung", "Polip karang memproduksi pigmen putih pelindung UV", "Terjadi pengendapan garam natrium klorida di permukaan karang"], ans: 0, exp: "Warna cerah karang berasal dari pigmen fotosintetik Zooxanthellae; saat alga pergi, rangka kapur putih tampak jelas." },
      { q: "3. Apa dampak jangka panjang jika suhu perairan tidak segera turun?", opts: ["Polip karang mengalami kelaparan energi dan kematian massal", "Karang berubah menjadi tumbuhan laut berakar", "Kadar oksigen terlarut meningkat pesat di malam hari"], ans: 0, exp: "Sekitar 90% kebutuhan energi polip karang berasal dari fotosintesis Zooxanthellae." }
    ]
  },
  {
    chapter: "Bab 2 • Virologi & Mutasi",
    title: "Kasus 7: Wabah Flu Musiman & Pergeseran Antigenik Virus Influenza",
    scenario: "Vaksin influenza tahun lalu kurang efektif mencegah lonjakan kasus flu baru pada musim hujan tahun ini, meski masyarakat sudah divaksinasi.",
    data: "Sekuensing genom RNA bersegmen virus Influenza A menunjukkan perubahan asam amino pada glikoprotein permukaan Hemaglutinin (HA) dan Neuraminidase (NA).",
    questions: [
      { q: "1. Mengapa antibodi hasil vaksin tahun lalu gagal mengenali varian baru virus Influenza A?", opts: ["Perubahan struktur antigen Hemaglutinin (antigenic drift/shift) mengubah epitop pengikatan antibodi", "Virus Influenza berubah menjadi bakteri berspora", "Antibodi hanya bekerja pada DNA untai ganda"], ans: 0, exp: "Mutasi pada gen pengode Hemaglutinin mengubah bentuk permukaan virus sehingga antibodi spesifik lama tidak lagi cocok." },
      { q: "2. Fungsi utama glikoprotein Hemaglutinin (HA) pada siklus replikasi virus Influenza adalah...", opts: ["Mengikat reseptor asam sialat pada membran sel epitel saluran napas inang", "Menghancurkan dinding peptidoglikan bakteri", "Menyintesis ATP secara mandiri di luar sel"], ans: 0, exp: "Hemaglutinin berperan dalam tahap adsorpsi/penempelan virus ke sel epitel saluran pernapasan." },
      { q: "3. Mengapa virus RNA seperti Influenza memiliki laju mutasi lebih tinggi daripada virus DNA?", opts: ["Enzim RNA polimerase bergantung-RNA tidak memiliki mekanisme proofreading (koreksi basa)", "Virus RNA tidak memiliki materi genetik", "RNA tersusun atas ikatan peptida yang rapuh"], ans: 0, exp: "Ketiadaan aktivitas eksonuklease koreksi (proofreading) membuat kesalahan replikasi RNA sering dipertahankan sebagai mutasi." }
    ]
  },
  {
    chapter: "Bab 4 • Fisiologi Ekskresi",
    title: "Kasus 8: Gangguan Filtrasi Glomerulus & Albuminuria pada Pasien",
    scenario: "Seorang pasien mengeluh pembengkakan (edema) pada kelopak mata dan pergelangan kaki disertai urine yang berbusa pekat.",
    data: "Hasil urinalisis dengan reagen Biuret menunjukkan warna ungu positif (protein albumin 3,8 g/hari dalam urine), sedangkan glukosa urine negatif.",
    questions: [
      { q: "1. Bagian nefron ginjal manakah yang mengalami kerusakan berdasarkan temuan albumin dalam urine?", opts: ["Glomerulus dan kapsula Bowman (membran filtrasi)", "Lengkung Henle asenden", "Uretra dan kandung kemih"], ans: 0, exp: "Molekul protein besar seperti albumin seharusnya tertahan saat filtrasi di glomerulus; lolosnya albumin menandakan kerusakan glomerulus." },
      { q: "2. Mengapa hilangnya banyak albumin darah memicu pembengkakan jaringan (edema)?", opts: ["Tekanan osmotik koloid plasma darah menurun sehingga cairan keluar ke ruang antarsel", "Kadar sel darah merah meningkat dua kali lipat", "Jantung berhenti memompa darah ke vena kava"], ans: 0, exp: "Albumin menjaga tekanan onkotik plasma; penurunannya menyebabkan cairan merembes keluar kapiler menuju jaringan interstisial." },
      { q: "3. Apa tahap pembentukan urine yang berlangsung di tubulus kontortus proksimal setelah filtrasi?", opts: ["Reabsorpsi zat berguna seperti glukosa, asam amino, dan ion Na+", "Augmentasi sekresi ion H+ dan kreatinin", "Penyimpanan urine sekunder sebelum mikturisi"], ans: 0, exp: "Tubulus kontortus proksimal menyerap kembali (reabsorpsi) 100% glukosa dan asam amino dari urine primer." }
    ]
  },
  {
    chapter: "Bab 1 & 4 • Enzim & Sistem Pencernaan",
    title: "Kasus 9: Intoleransi Laktosa & Defisiensi Enzim Laktase",
    scenario: "Seorang siswa mengalami perut kembung, kram, dan diare osmotik setiap kali mengonsumsi susu sapi segar dalam jumlah banyak.",
    data: "Uji napas hidrogen (Hydrogen Breath Test) menunjukkan lonjakan gas H₂ setelah konsumsi 50 g laktosa akibat fermentasi laktosa tak tercerna oleh bakteri usus besar.",
    questions: [
      { q: "1. Enzim pencernaan manakah yang aktivitasnya rendah pada dinding usus halus siswa tersebut?", opts: ["Enzim laktase (penghidrolisis laktosa menjadi glukosa dan galaktosa)", "Enzim pepsin lambung", "Enzim amilase pankreas"], ans: 0, exp: "Laktase pada mikrovili usus halus memecah disakarida laktosa menjadi monosakarida glukosa dan galaktosa agar dapat diserap." },
      { q: "2. Mengapa laktosa yang lolos ke usus besar memicu diare berair?", opts: ["Laktosa bersifat hiperosmotik sehingga menarik air masuk ke lumen usus serta difermentasi bakteri menghasilkan gas", "Laktosa merusak lapisan email gigi", "Laktosa menghentikan gerakan peristaltik usus"], ans: 0, exp: "Akumulasi solut laktosa di kolon meningkatkan tekanan osmotik lumen usus dan menarik air keluar dari mukosa." },
      { q: "3. Produk bioteknologi olahan susu mana yang lebih aman dikonsumsi penderita intoleransi laktosa?", opts: ["Yoghurt hasil fermentasi Lactobacillus bulgaricus dan Streptococcus thermophilus", "Susu kental manis tinggi laktosa", "Susu segar tanpa perlakuan enzim"], ans: 0, exp: "Bakteri asam laktat pada yoghurt telah menguraikan sebagian besar laktosa menjadi asam laktat." }
    ]
  },
  {
    chapter: "Bab 3 & 5 • Suksesi Ekologi & Fisiologi Tumbuhan",
    title: "Kasus 10: Pemulihan Hutan Pegunungan Pasca-Kebakaran (Suksesi Sekunder)",
    scenario: "Kawasan hutan pinus pegunungan seluas 40 hektare terbakar hebat, menyisakan lapisan tanah dan abu mineral tanpa vegetasi pohon tegak.",
    data: "Pemantauan 3 tahun pasca-kebakaran mencatat tumbuhnya lumut, rumput pionir, paku-pakuan, dan semak belukar yang secara bertahap meningkatkan kelembapan dan bahan organik tanah.",
    questions: [
      { q: "1. Jenis suksesi ekologi apakah yang terjadi pada ekosistem hutan pasca-kebakaran tersebut?", opts: ["Suksesi sekunder karena tanah dan bank biji/spora dasar masih tersisa", "Suksesi primer pada batuan vulkanik baru", "Klimaks abiotik permanen"], ans: 0, exp: "Suksesi sekunder terjadi ketika komunitas awal terganggu (misalnya kebakaran) namun substrat tanah masih ada." },
      { q: "2. Apa peran penting tumbuhan pionir (rumput dan herba awal) dalam proses suksesi?", opts: ["Mencegah erosi tanah, menahan kelembapan, dan menambah humus saat mati", "Menghalangi seluruh biji pohon untuk berkecambah selamanya", "Menghabiskan seluruh nitrogen tanah secara permanen"], ans: 0, exp: "Vegetasi perintis memperbaiki struktur fisika-kimia tanah sehingga spesies semak dan pohon klimaks dapat tumbuh." },
      { q: "3. Manakah urutan tahapan perkembangan komunitas menuju ekosistem klimaks yang benar?", opts: ["Tumbuhan pionir (rumput/herba) → Semak belukar → Pohon muda → Hutan klimaks", "Hutan klimaks → Lumut kerak → Semak belukar", "Pohon besar → Rumput → Batuan gundul"], ans: 0, exp: "Suksesi berlangsung bertahap dari spesies pionir toleran cahaya hingga komunitas klimaks yang stabil." }
    ]
  }
];
