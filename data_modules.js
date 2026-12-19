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
  { name: "Jamur Ascomycota (Penicillium & Peziza)", latin: "Penicillium chrysogenum / Peziza", category: "Virus & Fungi", size: "Konidia Ø 3–5 µm", desc: "Kelompok Ascomycota berhifa sekat. Spesies Penicillium menghasilkan antibiotik penisilin; tampilan 3D memperlihatkan contoh tubuh buah apotesium berkantung askus.", actionType: "viewer3d", actionTarget: "fungi_ascomycota" },
  { name: "Parasit Malaria", latin: "Plasmodium falciparum", category: "Mikroorganisme", size: "1.5–4 µm", desc: "Protozoa Sporozoa parasit intraseluler yang menginfeksi sel hati dan eritrosit manusia melalui vektor nyamuk Anopheles. (Sediaan apus darah khusus belum tersedia di mikroskop virtual; buka Taxonomy Explorer untuk klasifikasi.)", actionType: "page", actionTarget: "taxonomy" },
  { name: "Tumbuhan Paku & Lumut", latin: "Nephrolepis & Bryophyta", category: "Organisme", size: "5–60 cm", desc: "Tumbuhan berspora yang mengalami pergiliran keturunan (metagenesis) antara fase gametofit dan sporofit.", actionType: "page", actionTarget: "taxonomy" },
  { name: "Virus Bersampul (Coronavirus)", latin: "SARS-CoV-2", category: "Virus & Fungi", size: "80–120 nm", desc: "Virus RNA untai tunggal beramplop lipid dengan glikoprotein Spike (S) pengikat reseptor ACE2 pada sel inang.", actionType: "viewer3d", actionTarget: "virus_covid" },
  { name: "Bakteri Escherichia coli", latin: "Escherichia coli", category: "Mikroorganisme", size: "1–3 µm", desc: "Bakteri Gram negatif berbentuk batang dengan membran luar LPS, plasmid, pili konjugasi, dan flagela.", actionType: "viewer3d", actionTarget: "bacteria_ecoli" },
  { name: "Jamur Tudung (Basidiomycota)", latin: "Agaricus / Pleurotus", category: "Virus & Fungi", size: "3–15 cm", desc: "Jamur makroskopis dengan tubuh buah basidiokarp (pileus, lamela, stipe, dan cincin) penghasil basidiospora.", actionType: "viewer3d", actionTarget: "fungi_basidiomycota" },
  { name: "Sel Tumbuhan (Eukariotik)", latin: "Cellula vegetalis", category: "Sel & Organel", size: "40–120 µm", desc: "Sel berdinding selulosa kaku dengan vakuola sentral besar dan kloroplas untuk fotosintesis.", actionType: "viewer3d", actionTarget: "plant_cell" },
  { name: "Sel Hewan (Eukariotik)", latin: "Cellula animalis", category: "Sel & Organel", size: "10–30 µm", desc: "Sel fleksibel tanpa dinding sel maupun kloroplas; dilengkapi sentriol untuk pembelahan sel.", actionType: "viewer3d", actionTarget: "animal_cell" },
  { name: "Mitokondria", latin: "Mitochondrion", category: "Sel & Organel", size: "0.5–3 µm", desc: "Organel bermembran ganda dengan lipatan krista tempat respirasi aerob (Siklus Krebs & rantai transpor elektron).", actionType: "viewer3d", actionTarget: "mitochondria" }
];

const MODELS_3D_INFO = {
  virus_t4: { title: "Bakteriofag T4", parts: ["Kapsid Ikosahedral (DNA)", "Selubung Ekor Kontraktil", "Serabut Ekor & Lempeng Dasar"], desc: "Virus penginfeksi bakteri E. coli. Lempeng dasar mengenali reseptor dinding sel lalu menyuntikkan DNA." },
  virus_covid: { title: "Virus Bersampul (Coronavirus)", parts: ["Glikoprotein Spike (S)", "Amplop Lipid Bilayer", "Kapsid Heliks & RNA (+)"], desc: "Protein Spike berikatan dengan reseptor ACE2 sel inang untuk memulai fusi membran." },
  bacteria_ecoli: { title: "Sel Bakteri (Escherichia coli)", parts: ["Dinding Peptidoglikan & Kapsul", "Nukleoid DNA Sirkuler & Plasmid", "Flagela & Pili Konjugasi"], desc: "Sel prokariotik tanpa membran inti dengan ribosom 70S tersebar di sitoplasma." },
  fungi_rhizopus: { title: "Zygomycota (Rhizopus oryzae)", parts: ["Sporangium & Sporangiospora", "Sporangiofor & Stolon", "Rizoid Penyerap Nutrisi"], desc: "Hifa senositik tidak bersekat; berperan dalam fermentasi kedelai menjadi tempe." },
  fungi_ascomycota: { title: "Ascomycota (Apotesium & Askus)", parts: ["Cawan Askokarp (Apotesium)", "Kantung Askus & 8 Askospora", "Hifa Bersekat (Septa)"], desc: "Tubuh buah berbentuk cawan (apotesium) yang tersusun dari hifa bersekat dan menghasilkan askospora di dalam kantung askus (contoh genus Penicillium dikenal lewat konidiofor bercabang penghasil antibiotik)." },
  fungi_basidiomycota: { title: "Basidiomycota (Jamur Tudung)", parts: ["Pileus (Tudung) & Lamela", "Stipe (Tangkai) & Cincin", "Miselium Vegetatif"], desc: "Tubuh buah makroskopis (basidiokarp): lamela di bawah tudung menghasilkan basidiospora, ditopang stipe bercincin di atas jaringan miselium." },
  plant_cell: { title: "Sel Tumbuhan (Eukariotik)", parts: ["Dinding Sel Selulosa", "Kloroplas (Tilakoid & Stroma)", "Vakuola Sentral & Nukleus"], desc: "Memiliki bentuk tetap berkat dinding sel selulosa dan mampu berfotosintesis." },
  animal_cell: { title: "Sel Hewan (Eukariotik)", parts: ["Membran Plasma Fosfolipid", "Nukleus & Retikulum Endoplasma", "Mitokondria & Sentriol"], desc: "Tidak memiliki dinding sel maupun plastida; memiliki sentriol untuk pembelahan sel." },
  heart_organ: { title: "Organ Jantung Manusia", parts: ["Atrium Kanan & Kiri", "Ventrikel Kanan & Kiri", "Aorta & Katup Semilunar"], desc: "Ventrikel kiri memiliki dinding miokardium paling tebal untuk memompa darah ke seluruh tubuh." },
  mitochondria: { title: "Organel Mitokondria", parts: ["Membran Luar Permeabel", "Krista (Lipatan Membran Dalam)", "Matriks & DNA Mitokondria"], desc: "Tempat respirasi seluler aerob (siklus Krebs dan rantai transpor elektron) penghasil ATP." },
  dna_helix: { title: "Struktur Heliks Ganda DNA", parts: ["Tulang Punggung Gula–Fosfat", "Pasangan Basa A–T (2 Ikatan H)", "Pasangan Basa G–C (3 Ikatan H)"], desc: "Dua untai antiparalel (5'→3' dan 3'→5') membentuk heliks ganda dengan pasangan basa komplementer menurut aturan Chargaff." }
};

const BIO_CASES = [
  {
    "title": "Ledakan Alga (Eutrofikasi) di Danau Pertanian",
    "chapter": "Bab 5: Ekosistem",
    "simTarget": "ecosystem",
    "scenario": "Warga sekitar danau melaporkan permukaan air berubah hijau pekat dan ratusan ikan mati mengambang dalam 2 minggu terakhir setelah musim pemupukan di lahan pertanian sekitar.",
    "data": [
      "Kadar Nitrat (NO₃⁻): 18 mg/L (Normal: < 2 mg/L)",
      "Kadar Fosfat (PO₄³⁻): 4,2 mg/L (Normal: < 0,1 mg/L)",
      "Oksigen Terlarut (DO): 1,8 mg/L (Normal: > 5 mg/L)",
      "Kecerahan Secchi: 0,25 m (Sangat keruh)"
    ],
    "questions": [
      {
        "q": "Apa penyebab utama kematian massal ikan di danau tersebut?",
        "opts": [
          "Penurunan drastis oksigen terlarut (hipoksia) akibat dekomposisi alga yang mati",
          "Peningkatan pH air secara langsung oleh akar padi",
          "Kekurangan karbon dioksida untuk fotosintesis ikan",
          "Penurunan suhu permukaan air akibat tutupan alga"
        ],
        "ans": 0,
        "exp": "Pupuk berlebih memicu booming alga. Saat alga mati, bakteri dekomposer mengonsumsi oksigen terlarut dalam jumlah besar sehingga ikan mati lemas (hipoksia)."
      },
      {
        "q": "Langkah mitigasi ekologis jangka panjang yang paling tepat adalah...",
        "opts": [
          "Menambahkan lebih banyak pupuk urea agar alga tetap hidup",
          "Membuat zona penyangga vegetasi (buffer strip) dan mengurangi limpasan pupuk",
          "Membuang limbah deterjen untuk menetralkan nitrat",
          "Menguras seluruh air danau secara berkala"
        ],
        "ans": 1,
        "exp": "Zona penyangga tanaman air/riparian menyerap kelebihan nutrien nitrat dan fosfat sebelum masuk ke perairan danau."
      }
    ]
  },
  {
    "title": "Infeksi Bakteri Resisten Antibiotik di Klinik",
    "chapter": "Bab 2: Mikrobiologi",
    "simTarget": "simulator",
    "simTopic": "bacteria",
    "scenario": "Seorang pasien pasca-operasi mengalami infeksi luka akibat Staphylococcus aureus yang tidak membaik setelah diberi antibiotik beta-laktam dosis standar.",
    "data": [
      "Pewarnaan Gram: Kokus ungu bergerombol (Gram positif)",
      "Uji Cakram Difusi Penisilin: Zona hambat 6 mm (Resisten)",
      "Uji Cakram Difusi Vankomisin: Zona hambat 22 mm (Sensitif)"
    ],
    "questions": [
      {
        "q": "Mekanisme biologis utama penyebab munculnya strain bakteri resisten adalah...",
        "opts": [
          "Bakteri mengubah dinding sel menjadi dinding selulosa",
          "Seleksi alam terhadap mutan/pemilik plasmid resistensi akibat penggunaan antibiotik tidak tuntas",
          "Antibiotik berubah menjadi sumber energi karbon bagi bakteri",
          "Virus bakteriofag menghancurkan sel darah putih pasien"
        ],
        "ans": 1,
        "exp": "Penggunaan antibiotik tidak tepat menyeleksi bakteri yang memiliki gen resistensi (sering dibawa oleh plasmid R)."
      }
    ]
  },
  {
    "title": "Kegagalan Fermentasi Tapai Singkong",
    "chapter": "Bab 1: Bioteknologi",
    "simTarget": "simulator",
    "simTopic": "fermentation",
    "scenario": "Kelompok praktikum membuat tapai singkong, tetapi setelah 3 hari singkong tidak menjadi manis, terasa keras, berbau asam menyengat, dan ditumbuhi jamur hitam di permukaan.",
    "data": [
      "Suhu inkubasi tercatat: 48 °C (Dekat oven lab)",
      "Wadah penutup: Terbuka sebagian",
      "pH akhir sampel: 3,4 (Sangat asam)"
    ],
    "questions": [
      {
        "q": "Mengapa Saccharomyces cerevisiae gagal menghasilkan alkohol dan rasa manis yang optimal?",
        "opts": [
          "Suhu 48 °C terlalu tinggi dan oksigen berlebih memicu oksidasi menjadi asam asetat",
          "Singkong tidak mengandung amilum sama sekali",
          "Fermentasi alkohol membutuhkan cahaya matahari langsung",
          "Ragi hanya bekerja pada pH di atas 10"
        ],
        "ans": 0,
        "exp": "Suhu optimum fermentasi tapai berkisar 25–30 °C dalam kondisi anaerob. Suhu tinggi merusak enzim ragi dan paparan oksigen memicu kontaminasi bakteri asam."
      }
    ]
  },
  {
    "title": "Keracunan Makanan Kaleng (Clostridium botulinum)",
    "chapter": "Bab 2: Mikrobiologi",
    "simTarget": "simulator",
    "simTopic": "bacteria",
    "scenario": "Beberapa orang mengalami penglihatan kabur, sulit menelan, dan kelemahan otot setelah mengonsumsi makanan kaleng yang bagian tutupnya menggembung.",
    "data": [
      "Kondisi kaleng: Menggembung (tekanan gas CO₂/H₂ tinggi)",
      "Sifat bakteri: Basil anaerob obligat, pembentuk endospora",
      "Toksin terdeteksi: Botulinum (neurotoksin)"
    ],
    "questions": [
      {
        "q": "Mengapa Clostridium botulinum dapat bertahan hidup meski makanan kaleng sudah dipanaskan kurang sempurna?",
        "opts": [
          "Karena membentuk endospora yang sangat tahan panas dan lingkungan ekstrem",
          "Karena memiliki klorofil untuk fotosintesis di dalam kaleng",
          "Karena mampu menyerap oksigen dari baja kaleng",
          "Karena bereproduksi secara seksual di suhu dingin"
        ],
        "ans": 0,
        "exp": "Endospora bakteri tahan terhadap pemanasan biasa; sterilisasi komersial membutuhkan suhu tinggi bertekanan (autoklaf/retort)."
      }
    ]
  },
  {
    "title": "Analisis Pewarisan Sifat Thalassemia pada Keluarga",
    "chapter": "Bab 5: Genetika",
    "simTarget": "bioinfo",
    "scenario": "Sepasang orang tua yang tampak sehat memiliki seorang anak yang didiagnosis thalassemia mayor (anemia berat karena kelainan sintesis rantai globin hemoglobin).",
    "data": [
      "Ayah: Sehat (Carrier / Heterozigot Tt)",
      "Ibu: Sehat (Carrier / Heterozigot Tt)",
      "Anak pertama: Thalassemia mayor (tt)"
    ],
    "questions": [
      {
        "q": "Berapa peluang pasangan tersebut memiliki anak berikutnya yang lahir sehat normal (bukan pembawa sifat / TT)?",
        "opts": [
          "25%",
          "50%",
          "75%",
          "100%"
        ],
        "ans": 0,
        "exp": "Persilangan Tt × Tt menghasilkan rasio genotipe 1 TT (normal): 2 Tt (carrier): 1 tt (thalassemia mayor), sehingga peluang TT adalah 25%."
      }
    ]
  },
  {
    "title": "Pemutihan Terumbu Karang (Coral Bleaching)",
    "chapter": "Bab 5: Ekosistem",
    "simTarget": "ecosystem",
    "scenario": "Suhu laut meningkat 2,5 °C selama 3 bulan berturut-turut. Terumbu karang di perairan dangkal berubah warna dari cokelat keemasan menjadi putih pucat.",
    "data": [
      "Suhu permukaan laut: 31,2 °C (Ambang batas: 29,0 °C)",
      "Densitas Zooxanthellae: Turun 85%",
      "pH air laut: 7,95 (Mengalami pengasaman ringan)"
    ],
    "questions": [
      {
        "q": "Hubungan simbiosis apa yang terganggu saat terjadi pemutihan karang?",
        "opts": [
          "Mutualisme antara polip karang dan alga dinoflagelata (Zooxanthellae)",
          "Parasitisme antara ikan badut dan anemon laut",
          "Komensalisme antara hiu dan ikan remora",
          "Predasi antara plankton dan karang batu"
        ],
        "ans": 0,
        "exp": "Stres suhu menyebabkan polip karang mengeluarkan alga simbion Zooxanthellae yang memberi warna sekaligus menyuplai hasil fotosintesis."
      }
    ]
  },
  {
    "title": "Mutasi Genetik Virus Influenza (Antigenic Drift)",
    "chapter": "Bab 2: Mikrobiologi",
    "simTarget": "simulator",
    "simTopic": "virus",
    "scenario": "Seseorang tetap terinfeksi flu pada musim berikutnya meskipun tahun lalu sudah divaksinasi influenza.",
    "data": [
      "Materi genetik virus: RNA bersegmen (rantai tunggal)",
      "Perubahan asam amino pada protein Hemaglutinin (HA): 6 titik substitusi",
      "Afinitas antibodi lama terhadap strain baru: Turun 68%"
    ],
    "questions": [
      {
        "q": "Mengapa virus RNA seperti Influenza lebih cepat bermutasi dibanding banyak virus DNA?",
        "opts": [
          "Enzim RNA polimerase tidak memiliki mekanisme proofreading yang akurat",
          "Virus RNA memiliki inti sel eukariotik yang besar",
          "Virus RNA melakukan pembelahan biner sangat lambat",
          "Antibiotik merangsang pembentukan kapsid baru"
        ],
        "ans": 0,
        "exp": "Tanpa mekanisme koreksi (proofreading), kesalahan penyalinan RNA sering terjadi sehingga protein permukaan virus berubah (antigenic drift)."
      }
    ]
  },
  {
    "title": "Gangguan Filtrasi Nefron Ginjal & Proteinuria",
    "chapter": "Bab 4: Fisiologi Manusia",
    "simTarget": "anatomy3d",
    "scenario": "Hasil uji laboratorium urine seorang pasien menunjukkan urine berbusa dan perubahan warna ungu saat ditetesi reagen Biuret.",
    "data": [
      "Uji Biuret pada urine: Positif (+) Ungu",
      "Uji Benedict pada urine: Negatif (-) Biru",
      "Laju Filtrasi Glomerulus (GFR): 58 mL/menit (Menurun)"
    ],
    "questions": [
      {
        "q": "Bagian nefron ginjal manakah yang paling mungkin mengalami kerusakan membran?",
        "opts": [
          "Glomerulus (kapsula Bowman)",
          "Tubulus kolektivus",
          "Uretra",
          "Kandung kemih"
        ],
        "ans": 0,
        "exp": "Protein berukuran besar seharusnya tidak lolos filtrasi di glomerulus. Adanya protein dalam urine (proteinuria) menandakan kerusakan membran filtrasi glomerulus."
      }
    ]
  },
  {
    "title": "Defisiensi Enzim Pencernaan (Intoleransi Laktosa)",
    "chapter": "Bab 4: Fisiologi Manusia",
    "simTarget": "anatomy3d",
    "scenario": "Seorang siswa mengalami kembung, kram perut, dan diare setiap kali meminum susu sapi segar, tetapi tidak bermasalah saat mengonsumsi yogurt.",
    "data": [
      "Kadar gas H₂ napas pasca-minum susu: Meningkat tajam (> 30 ppm)",
      "Aktivitas enzim laktase di usus halus: Sangat rendah",
      "pH feses: Asam (5,2)"
    ],
    "questions": [
      {
        "q": "Mengapa yogurt umumnya lebih dapat ditoleransi dibandingkan susu segar pada kondisi ini?",
        "opts": [
          "Bakteri asam laktat pada yogurt sudah membantu memecah sebagian laktosa menjadi asam laktat",
          "Yogurt tidak mengandung air dan protein",
          "Yogurt menetralkan enzim pepsin di lambung",
          "Susu segar mengandung selulosa yang tidak tercerna"
        ],
        "ans": 0,
        "exp": "Fermentasi yogurt oleh bakteri memecah laktosa, sehingga mengurangi beban kerja enzim laktase di usus halus."
      }
    ]
  },
  {
    "title": "Suksesi Hutan Ekologis Pasca-Kebakaran",
    "chapter": "Bab 5: Ekosistem",
    "simTarget": "ecosystem",
    "scenario": "Dua tahun setelah kebakaran hutan hebat, tim peneliti memantau kembalinya vegetasi di lahan bekas terbakar yang tanahnya masih mengandung abu kaya mineral.",
    "data": [
      "Tahun ke-0: Tanah gundul tertutup abu (biji dorman masih ada di tanah)",
      "Tahun ke-1: Tumbuh rumput liar dan pakis pionir",
      "Tahun ke-2: Mulai muncul semak berkayu dan tunas pohon cepat tumbuh"
    ],
    "questions": [
      {
        "q": "Jenis suksesi ekologis apa yang sedang berlangsung di area hutan tersebut?",
        "opts": [
          "Suksesi sekunder karena tanah dan sisa kehidupan sebelumnya masih ada",
          "Suksesi primer karena dimulai dari batuan vulkanik steril",
          "Klimaks ekosistem permanen",
          "Eutrofikasi daratan"
        ],
        "ans": 0,
        "exp": "Suksesi sekunder terjadi ketika gangguan merusak vegetasi tetapi lapisan tanah dan bank biji masih tersisa, sehingga pemulihan lebih cepat dibanding suksesi primer."
      }
    ]
  }
];
