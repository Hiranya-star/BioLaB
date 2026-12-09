window.BIO_DATA = {
  specimens: [
    {
      cat: 'Sel & Organel',
      name: 'Sel Epidermis Bawang Merah',
      sci: 'Allium cepa',
      tax: 'Plantae • Magnoliophyta • Liliopsida',
      char: 'Berbentuk persegi panjang tersusun rapat seperti batu bata, berdinding sel selulosa tebal, memiliki inti sel (nukleus) dan vakuola besar tanpa kloroplas.',
      hab: 'Umbi lapis bawah tanah (jaringan pelindung luar).',
      func: 'Melindungi jaringan umbi di bawahnya dari kerusakan mekanis dan kekeringan.'
    },
    {
      cat: 'Sel & Organel',
      name: 'Sel Epitel Mukosa Pipi',
      sci: 'Homo sapiens',
      tax: 'Animalia • Chordata • Mammalia',
      char: 'Bentuk poligonal tidak beraturan, tidak memiliki dinding sel maupun plastida, membran plasma fleksibel, nukleus terletak di tengah.',
      hab: 'Lapisan rongga mulut bagian dalam manusia.',
      func: 'Melindungi jaringan di bawahnya dari gesekan makanan dan mikroorganisme.'
    },
    {
      cat: 'Jaringan & Organ',
      name: 'Daun Adam Hawa (Stomata)',
      sci: 'Tradescantia spathacea (Rhoeo discolor)',
      tax: 'Plantae • Magnoliophyta • Commelinaceae',
      char: 'Epidermis bawah mengandung pigmen antosianin berwarna ungu di dalam vakuola serta sel penjaga stomata berbentuk ginjal.',
      hab: 'Tumbuhan tropis darat di tempat lembap hingga terang.',
      func: 'Pertukaran gas CO₂/O₂ dan transpirasi uap air melalui celah stomata.'
    },
    {
      cat: 'Mikroorganisme',
      name: 'Bakteriofag T4',
      sci: 'Escherichia virus T4',
      tax: 'Duplodnaviria • Caudoviricetes',
      char: 'Aseluler (bukan sel), memiliki kepala ikosahedral berisi DNA untai ganda, selubung ekor kontraktil, dan serabut ekor.',
      hab: 'Parasit obligat intraseluler pada bakteri Escherichia coli.',
      func: 'Menyuntikkan DNA ke bakteri inang dan bereplikasi melalui siklus litik.'
    },
    {
      cat: 'Mikroorganisme',
      name: 'Bakteri Batang Gram-Negatif',
      sci: 'Escherichia coli',
      tax: 'Bacteria • Proteobacteria • Enterobacteriaceae',
      char: 'Prokariotik uniseluler berbentuk basil, dinding sel peptidoglikan tipis dengan membran luar LPS, memiliki flagela peritrik.',
      hab: 'Saluran pencernaan (usus besar) manusia dan hewan berdarah panas.',
      func: 'Membantu pembusukan sisa makanan dan sintesis vitamin K (simbiosis mutualisme).'
    },
    {
      cat: 'Organisme',
      name: 'Paramecium (Ciliata)',
      sci: 'Paramecium caudatum',
      tax: 'Protista • Ciliophora • Oligohymenophorea',
      char: 'Uniseluler eukariotik berbentuk sandal, bergerak menggunakan ribuan silia, memiliki makronukleus, mikronukleus, dan vakuola kontraktil.',
      hab: 'Perairan tawar yang kaya bahan organik (kolam, sawah).',
      func: 'Vakuola kontraktil berfungsi sebagai osmoregulator memompa kelebihan air keluar sel.'
    }
  ],

  organelles: {
    plant: [
      { id: 'wall', name: 'Dinding Sel', x: 340, y: 220, desc: 'Tersusun atas polisakarida selulosa; memberi bentuk kaku dan melindungi sel dari tekanan turgor berlebih.' },
      { id: 'nucleus', name: 'Nukleus (Inti Sel)', x: 245, y: 175, desc: 'Mengandung materi genetik DNA kromosom yang mengendalikan sintesis protein dan pembelahan sel.' },
      { id: 'chloroplast', name: 'Kloroplas', x: 430, y: 145, desc: 'Mengandung pigmen klorofil di tilakoid/grana untuk mengubah energi cahaya menjadi glukosa (fotosintesis).' },
      { id: 'vacuole', name: 'Vakuola Sentral', x: 355, y: 245, desc: 'Menyimpan air, cadangan makanan, pigmen antosianin, dan mempertahankan tekanan turgor sel.' },
      { id: 'mito', name: 'Mitokondria', x: 235, y: 280, desc: 'Tempat respirasi seluler aerob (siklus Krebs & transpor elektron) penghasil energi ATP.' }
    ],
    animal: [
      { id: 'membrane', name: 'Membran Plasma', x: 340, y: 220, desc: 'Lapisan fosfolipid bilayer bersifat selektif permeabel mengatur keluar-masuknya ion dan molekul.' },
      { id: 'nucleus', name: 'Nukleus & Nukleolus', x: 320, y: 205, desc: 'Pusat kendali genetik sel dan tempat perakitan subunit ribosom di dalam nukleolus.' },
      { id: 'mito', name: 'Mitokondria', x: 425, y: 170, desc: 'The powerhouse of cell; memiliki membran dalam berlekuk (krista) untuk sintesis ATP.' },
      { id: 'centriole', name: 'Sentriol (Sentrosom)', x: 255, y: 155, desc: 'Organel silindris khas sel hewan yang membentuk benang-benang spindel saat pembelahan mitosis/meiosis.' },
      { id: 'lysosome', name: 'Lisosom', x: 265, y: 275, desc: 'Vesikel berisi enzim hidrolitik untuk pencernaan intraseluler, fagositosis, dan autofagi organel rusak.' }
    ]
  },

  cases: [
    {
      title: 'Kasus 1: Ledakan Alga (Eutrofikasi) di Danau Pertanian',
      problem: 'Permukaan danau di dekat area persawahan mendadak tertutup lapisan alga hijau pekat (algal bloom) dan ratusan ikan ditemukan mati mengambang pada pagi hari.',
      data: 'Data Sensor: Kadar Nitrat & Fosfat meningkat 450%, Oksigen Terlarut (DO) turun dari 7,8 mg/L menjadi 1,4 mg/L, cahaya matahari hanya menembus kedalaman 15 cm.',
      questions: [
        'Apa penyebab utama melonjaknya populasi alga secara mendadak?',
        'Mengapa ikan-ikan mati pada pagi hari meskipun alga melakukan fotosintesis pada siang hari?'
      ],
      choices: [
        'Limpasan pupuk nitrat/fosfat memicu eutrofikasi; alga & bakteri pengurai menghabiskan oksigen terlarut (hipoksia) pada malam hari.',
        'Suhu air danau menurun drastis sehingga ikan membeku dan alga berkembang biak tanpa cahaya.'
      ],
      correctIdx: 0,
      solution: 'Pupuk pertanian (NPK) terbawa aliran air ke danau menyebabkan pengayaan nutrien (eutrofikasi). Alga menutupi permukaan sehingga tumbuhan air dasar mati, lalu bakteri aerob pengurai menghabiskan oksigen terlarut hingga ikan mati lemas (hipoksia).'
    },
    {
      title: 'Kasus 2: Infeksi Bakteri Resisten Antibiotik di Klinik',
      problem: 'Pasien mengalami infeksi saluran kemih yang tidak kunjung sembuh setelah diberi antibiotik Penisilin selama 7 hari.',
      data: 'Hasil Lab: Pewarnaan Gram menunjukkan bakteri berbentuk batang berwarna merah muda (Gram-negatif) dan memiliki plasmid R.',
      questions: [
        'Mengapa Penisilin tidak efektif membasmi bakteri pada kasus ini?',
        'Tindakan ilmiah apa yang harus dilakukan laboratorium sebelum menentukan antibiotik baru?'
      ],
      choices: [
        'Bakteri Gram-negatif memiliki membran luar LPS yang menghalangi Penisilin serta gen resistensi pada plasmid; perlu uji sensitivitas cakram antibiotik (Kirby-Bauer).',
        'Bakteri tersebut adalah virus sehingga harus diobati dengan vaksin pewarnaan safranin.'
      ],
      correctIdx: 0,
      solution: 'Membran luar lipopolisakarida (LPS) pada bakteri Gram-negatif menyaring Penisilin, ditambah keberadaan plasmid R penghasil enzim beta-laktamase. Uji kultur dan cakram antibiotik spektrum luas diperlukan untuk memilih obat yang tepat.'
    },
    {
      title: 'Kasus 3: Kegagalan Fermentasi Tapai Singkong',
      problem: 'Singkong yang diberi ragi (Saccharomyces cerevisiae) terasa sangat asam, berair keruh, dan tidak manis setelah diinkubasi dalam wadah terbuka di dekat dapur panas.',
      data: 'Data Observasi: Wadah tidak tertutup rapat (aerob) dan suhu lingkungan mencapai 44°C.',
      questions: [
        'Mengapa fermentasi alkohol gagal dan berubah menjadi asam?',
        'Bagaimana prosedur perbaikan berdasarkan prinsip bioteknologi konvensional?'
      ],
      choices: [
        'Kondisi aerob memungkinkan bakteri Acetobacter mengoksidasi etanol menjadi asam asetat (cuka); wadah harus ditutup rapat (anaerob) pada suhu ruang ~30°C.',
        'Ragi membutuhkan cahaya matahari langsung dan oksigen melimpah agar menghasilkan glukosa.'
      ],
      correctIdx: 0,
      solution: 'Fermentasi alkohol oleh Saccharomyces cerevisiae bersifat anaerob. Jika wadah terbuka, oksigen masuk dan bakteri kontaminan mengubah alkohol menjadi asam cuka.'
    }
  ]
};
// ================= TAMBAHAN KOLEKSI SPECIMEN LIBRARY =================
const EXTRA_SPECIMENS = [
  {
    name: "Bakteriofag T4",
    latin: "Escherichia virus T4",
    category: "Virus & Fungi",
    size: "90 nm × 200 nm",
    desc: "Virus kompleks pemakan bakteri E. coli yang memiliki kapsid ikosahedral berisi DNA untai ganda, selubung kontraktil, dan serabut ekor untuk injeksi materi genetik.",
    actionType: "viewer3d",
    actionTarget: "virus_t4"
  },
  {
    name: "Kapang Tempe (Rhizopus)",
    latin: "Rhizopus oryzae",
    category: "Virus & Fungi",
    size: "Hifa Ø 6–15 µm",
    desc: "Jamur Zygomycota tidak bersekat (senositik) dengan stolon, rizoid penembus substrat kedelai, dan sporangiofor tegak penghasil sporangiospora.",
    actionType: "viewer3d",
    actionTarget: "fungi_rhizopus"
  },
  {
    name: "Ragi Roti & Fermentasi",
    latin: "Saccharomyces cerevisiae",
    category: "Virus & Fungi",
    size: "5–10 µm",
    desc: "Jamur uniseluler divisi Ascomycota yang bereproduksi secara aseksual dengan membentuk tunas (budding) dan mengubah glukosa menjadi etanol serta CO2.",
    actionType: "growth",
    actionTarget: "fungi"
  },
  {
    name: "Jamur Penicillium",
    latin: "Penicillium chrysogenum",
    category: "Virus & Fungi",
    size: "Konidia Ø 3–5 µm",
    desc: "Jamur Ascomycota berhifa sekat dengan konidiofor bercabang menyerupai kuas; penghasil antibiotik penisilin pertama yang ditemukan Alexander Fleming.",
    actionType: "viewer3d",
    actionTarget: "fungi_ascomycota"
  },
  {
    name: "Parasit Malaria",
    latin: "Plasmodium falciparum",
    category: "Mikroorganisme",
    size: "1.5–4 µm (dalam eritrosit)",
    desc: "Protozoa Sporozoa parasit intraseluler yang menginfeksi sel hati dan eritrosit manusia melalui vektor nyamuk Anopheles betina.",
    actionType: "microscope",
    actionTarget: "paramecium"
  },
  {
    name: "Berkas Pengangkut (Xilem & Floem)",
    latin: "Zea mays (Batang Monokotil)",
    category: "Jaringan & Organ",
    size: "Pembuluh Ø 40–120 µm",
    desc: "Jaringan vaskuler tumbuhan: xilem berdinding lignin tebal pengangkut air/mineral dari akar, serta floem dengan sel pengiring pengangkut hasil fotosintesis.",
    actionType: "microscope",
    actionTarget: "rhoeo"
  }
];

if (typeof SPECIMEN_DATA !== 'undefined') {
  SPECIMEN_DATA.push(...EXTRA_SPECIMENS);
}

// ================= TAMBAHAN KASUS & SOAL INVESTIGASI BERTINGKAT =================
const EXTRA_BIO_CASES = [
  {
    title: "Kasus 4: Keracunan Makanan Kaleng (Clostridium botulinum)",
    scenario: "Tiga warga mengalami penglihatan ganda, kelumpuhan otot wajah, dan sesak napas setelah menyantap makanan kaleng rumahan yang kalengnya tampak menggembung.",
    data: "Isolasi laboratorium menemukan bakteri batang Gram-positif anaerob obligat pembentuk endospora yang menghasilkan toksin botulinum penghambat asetilkolin di sinapsis saraf-otot.",
    questions: [
      {
        q: "1. Mengapa kaleng makanan tersebut dapat menggembung sebelum dibuka?",
        opts: [
          "Respirasi anaerob bakteri menghasilkan akumulasi gas CO2 dan H2",
          "Reaksi oksidasi lapisan timah kaleng dengan oksigen",
          "Pemuaian cairan kaldu akibat penyimpanan di suhu ruang"
        ],
        ans: 0,
        exp: "Metabolisme anaerob Clostridium menghasilkan gas yang menaikkan tekanan internal kaleng."
      },
      {
        q: "2. Mengapa perebusan biasa pada suhu 100°C selama 10 menit sering gagal mematikan bakteri ini?",
        opts: [
          "Memiliki dinding sel kitin yang tebal",
          "Membentuk struktur dorman endospora yang tahan suhu tinggi",
          "Memiliki kapsul lendir tahan asam lambung"
        ],
        ans: 1,
        exp: "Endospora bakteri tahan terhadap air mendidih biasa sehingga memerlukan sterilisasi autoklaf (121°C bertekanan)."
      },
      {
        q: "3. Bagaimana mekanisme toksin botulinum menyebabkan kelumpuhan otot?",
        opts: [
          "Menghancurkan selubung mielin akson motorik secara permanen",
          "Menghambat pelepasan neurotransmiter asetilkolin di celah sinapsis",
          "Menurunkan kadar kalsium darah secara drastis"
        ],
        ans: 1,
        exp: "Tanpa pelepasan asetilkolin ke reseptor sarkolema, impuls saraf gagal memicu kontraksi otot."
      }
    ]
  },
  {
    title: "Kasus 5: Analisis Pewarisan Sifat Thalassemia pada Keluarga",
    scenario: "Sepasang suami istri tampak sehat tanpa gejala anemia berat, namun anak pertama mereka didiagnosis menderita Thalassemia mayor dan memerlukan transfusi darah berkala.",
    data: "Pemeriksaan genetika menunjukkan mutasi gen resesif autosomal (th) yang mengganggu sintesis rantai polipeptida beta-globin pada hemoglobin.",
    questions: [
      {
        q: "1. Berdasarkan silsilah tersebut, apa genotipe kedua orang tua?",
        opts: [
          "Keduanya homozigot dominan (ThTh)",
          "Keduanya heterozigot pembawa sifat / carrier (Thth)",
          "Salah satu homozigot resesif (thth) dan lainnya normal (ThTh)"
        ],
        ans: 1,
        exp: "Orang tua fenotipe normal yang menurunkan alel resesif (thth) pada anaknya pasti bergenotipe heterozigot carrier (Thth)."
      },
      {
        q: "2. Berapa peluang anak berikutnya lahir normal dan tidak membawa sifat (ThTh)?",
        opts: ["25%", "50%", "75%"],
        ans: 0,
        exp: "Persilangan Thth × Thth menghasilkan rasio genotipe 1 ThTh (25%) : 2 Thth (50%) : 1 thth (25%)."
      },
      {
        q: "3. Mengapa penderita Thalassemia mayor mengalami anemia kronis?",
        opts: [
          "Sumsum tulang gagal memproduksi sel darah putih",
          "Eritrosit rapuh dan cepat lisis akibat struktur hemoglobin tidak normal",
          "Pembuluh darah arteri mengalami penyempitan"
        ],
        ans: 1,
        exp: "Kekurangan rantai globin menyebabkan eritrosit mudah pecah (hemolisis) sehingga kadar Hb turun."
      }
    ]
  },
  {
    title: "Kasus 6: Pemutihan Terumbu Karang (Coral Bleaching)",
    scenario: "Suhu permukaan laut meningkat sekitar 2,5°C selama musim kemarau panjang. Ekosistem terumbu karang dangkal berubah menjadi putih pucat dan rapuh.",
    data: "Pengamatan jaringan polip karang memperlihatkan keluarnya mikroalga fotosintetik (Zooxanthellae) dari lapisan endodermis polip karang.",
    questions: [
      {
        q: "1. Bentuk interaksi simbiosis apa yang terputus akibat kenaikan suhu laut tersebut?",
        opts: [
          "Parasitisme antara karang dan ikan",
          "Mutualisme antara polip karang dan alga Zooxanthellae",
          "Komensalisme antara terumbu karang dan plankton"
        ],
        ans: 1,
        exp: "Zooxanthellae memasok glukosa dan O2 hasil fotosintesis, sementara karang memberi tempat berlindung serta CO2."
      },
      {
        q: "2. Mengapa terumbu karang terlihat berwarna putih setelah alga keluar?",
        opts: [
          "Rangka kapur (CaCO3) polip yang transparan terlihat langsung",
          "Polip karang memproduksi pigmen putih pelindung UV",
          "Terjadi pengendapan garam natrium klorida di permukaan karang"
        ],
        ans: 0,
        exp: "Warna cerah karang berasal dari pigmen fotosintetik Zooxanthellae; saat alga pergi, rangka kapur putih tampak jelas."
      },
      {
        q: "3. Apa dampak jangka panjang jika suhu perairan tidak segera turun?",
        opts: [
          "Polip karang mengalami kelaparan energi dan kematian massal",
          "Karang berubah menjadi tumbuhan laut berakar",
          "Kadar oksigen terlarut meningkat pesat di malam hari"
        ],
        ans: 0,
        exp: "Sekitar 90% kebutuhan energi polip karang berasal dari fotosintesis Zooxanthellae."
      }
    ]
  }
];

if (typeof BIO_CASES !== 'undefined') {
  BIO_CASES.push(...EXTRA_BIO_CASES);
}
