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
