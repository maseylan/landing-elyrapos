// ponytail: satu tempat untuk semua konten landing — ganti angka/testimoni/WA di sini

export const SITE = {
  name: "Elyra POS",
  appUrl: "https://app.eylanstudio.online",
  registerUrl: "https://app.eylanstudio.online/register",
  // TODO: ganti dengan nomor WhatsApp asli (format internasional tanpa +)
  whatsapp: "6285163675175",
  whatsappText: "Halo! Saya ingin mengetahui Elyra POS lebih lanjut.",
};

export const NAV_MENUS = [
  {
    label: "Layanan",
    children: [
      {
        items: [
          { label: "Kasir", href: "/#kasir" },
          { label: "Stok", href: "/#stok" },
          { label: "Meja", href: "/#meja" },
          { label: "Laporan", href: "/#laporan" },
        ],
      },
    ],
  },
  {
    label: "Jenis usaha",
    children: [
      {
        items: [
          { label: "Restoran", href: "/restoran" },
          { label: "Kedai kopi", href: "/kedai-kopi" },
          { label: "Toko", href: "/retail" },
        ],
      },
    ],
  },
];

export const NAV_LINKS = [
  { label: "Harga", href: "/pricing" },
  { label: "Chat WhatsApp", href: `https://wa.me/${SITE.whatsapp}` },
  { label: "FAQ", href: "/faq" },
];

export const MERCHANTS = [
  {
    name: "Aplikasi kasir restoran",
    body: "Pilih meja, catat pesanan, dan cetak tiket dapur.",
    image: "restoran-3d",
    href: "/restoran",
  },
  {
    name: "Kedai kopi",
    body: "Menu cepat, stok bahan, dan pelanggan langganan.",
    image: "kopi-3d",
    href: "/kedai-kopi",
  },
  {
    name: "Toko",
    body: "Ribuan produk, barcode, dan stok antaroutlet.",
    image: "retail-3d",
    href: "/retail",
  },
];


export const FAQ_ITEMS = [
  {
    question: "Apa itu Elyra POS?",
    answer:
      "Elyra POS adalah aplikasi kasir (Point of Sale) berbasis cloud. Seluruh transaksi, stok, dan laporan usaha tersimpan terpusat dan bisa diakses kapan saja dari perangkat mana pun secara real-time.",
  },
  {
    question: "Bagaimana cara mulai memakai aplikasi kasir Elyra?",
    answer:
      "Daftar dulu di app.eylanstudio.online dan verifikasi email Anda. Ruang usaha langsung disiapkan otomatis. Setelah masuk, tinggal atur produk, buat outlet, lalu mulai bertransaksi.",
  },
  {
    question: "Berapa biaya berlangganan Elyra POS?",
    answer:
      "Paket Free gratis dan sudah berisi semua fitur. Paket Enterprise fiturnya sama, tetapi server dan databasenya khusus untuk usaha Anda. Paket ini cocok untuk trafik tinggi, misalnya banyak outlet yang ramai bersamaan, dan harganya bisa ditanyakan lewat WhatsApp.",
  },
  {
    question: "Bagaimana cara mendaftar Elyra POS?",
    answer:
      "Buka app.eylanstudio.online/register, isi data usaha Anda, lalu verifikasi email. Butuh panduan? Tim kami siap membantu lewat WhatsApp.",
  },
];

export const SEO_ARTICLE = {
  title: "Tentang aplikasi kasir",
  paragraphs: [
    {
      heading: "Cara kerja aplikasi kasir online",
      body: "Setiap transaksi yang dibayar di kasir langsung tersimpan di server. Karena itu penjualan toko bisa dilihat dari mana saja, asalkan ada koneksi internet.",
    },
    {
      heading: "Bedanya dengan mesin kasir biasa",
      body: "Mesin kasir biasa hanya menjumlahkan harga. Di aplikasi kasir, transaksi yang sama juga mengurangi stok, menghitung diskon, dan masuk ke laporan laba rugi.",
    },
    {
      heading: "Mengelola penjualan offline dan online",
      body: "Dengan Elyra POS, penjualan di outlet dan pesanan jarak jauh berjalan dalam satu alur yang sama. Laporan langsung terlihat real-time, jadi keputusan bisnis bisa diambil lebih cepat.",
    },
  ],
};

export const FOOTER_COLUMNS = [
  {
    title: "Layanan",
    links: [
      { label: "Kasir", href: "/#kasir" },
      { label: "Stok", href: "/#stok" },
      { label: "Meja", href: "/#meja" },
    ],
  },
  {
    title: "Jenis usaha",
    links: [
      { label: "Restoran", href: "/restoran" },
      { label: "Kedai kopi", href: "/kedai-kopi" },
      { label: "Toko", href: "/retail" },
    ],
  },
  {
    title: "Bantuan",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Chat WhatsApp", href: `https://wa.me/${SITE.whatsapp}` },
    ],
  },
];

const WA_DEMO_HREF = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappText)}`;

export const PRICING_PLANS = [
  {
    name: "Free",
    price: "Rp0",
    desc: "Semua fitur, dengan penyimpanan 100 MB yang bisa ditambah. Outlet dan karyawan tidak dibatasi.",
    popular: true,
    cta: { label: "Daftar gratis", href: SITE.registerUrl },
  },
  {
    name: "Enterprise",
    price: "Harga sesuai kebutuhan",
    desc: "Untuk usaha dengan trafik tinggi. Fiturnya sama, server dan databasenya khusus untuk Anda.",
    popular: false,
    cta: { label: "Tanya harga lewat WhatsApp", href: WA_DEMO_HREF },
  },
];
export const PRICING_PER = "per bulan";

// nilai sel: "check" | teks bebas
export const PRICING_FEATURES = [
  {
    title: "Server dan database",
    rows: [
      { name: "Server aplikasi", values: ["Bersama toko lain", "Khusus usaha Anda"] },
      { name: "Server database", values: ["Bersama toko lain", "Khusus usaha Anda"] },
    ],
  },
  {
    title: "Kasir dan stok",
    rows: [
      { name: "Aplikasi kasir", values: ["check", "check"] },
      { name: "Laporan & dashboard real-time", values: ["check", "check"] },
      { name: "Manajemen stok", values: ["check", "check"] },
      { name: "Promo & diskon", values: ["check", "check"] },
      {
        name: "Manajemen karyawan",
        values: ["Tanpa batas", "Tanpa batas"],
      },
    ],
  },
  {
    title: "Penerimaan pembayaran",
    rows: [{ name: "E-wallet & QRIS", values: ["check", "check"] }],
  },
  {
    title: "Operasional lanjutan",
    rows: [
      { name: "Manajemen meja & denah", values: ["check", "check"] },
      { name: "Inventori lanjutan", values: ["check", "check"] },
    ],
  },
  {
    title: "Pelanggan",
    rows: [
      {
        name: "Data pelanggan",
        values: ["Tanpa batas", "Tanpa batas"],
      },
      { name: "Poin pelanggan", values: ["check", "check"] },
    ],
  },
  {
    title: "Bantuan",
    rows: [
      { name: "Live chat & WhatsApp", values: ["check", "check"] },
    ],
  },
];

// items: { q, a: paragraf[], steps?: langkah bernomor }
export const FAQ_TABS = [
  {
    id: "pos",
    title: "Elyra POS",
    subs: [
      {
        name: "Pertanyaan umum",
        items: [
          {
            q: "Apa itu Elyra POS?",
            a: [
              "Elyra POS adalah aplikasi kasir yang mencatat setiap transaksi toko Anda secara digital. Laporannya lengkap: transaksi harian, manajemen stok, promosi, hingga dashboard real-time, semuanya dalam satu layanan.",
            ],
          },
          {
            q: "Usaha seperti apa yang cocok memakai Elyra POS?",
            a: [
              "Restoran, kedai kopi, toko, dan penyedia jasa, dari yang baru mulai sampai yang bercabang banyak. Daftarnya gratis; tim kami akan menunjukkan fitur yang paling cocok untuk bisnis Anda.",
            ],
          },
          {
            q: "Apakah data usaha saya aman?",
            a: [
              "Data setiap usaha disimpan terpisah di server cloud kami dan hanya bisa diakses lewat login akun terverifikasi. Hak akses tiap pengguna (owner, supervisor, kasir) bisa dibatasi sesuai perannya.",
            ],
          },
          {
            q: "Apa yang harus saya siapkan untuk menggunakan Elyra POS?",
            a: [
              "Cukup perangkat dengan browser modern (Chrome, Edge, atau Safari) dan koneksi internet. Aplikasi kasir dan halaman kelolanya bisa dibuka dari HP, tablet, atau laptop.",
            ],
          },
          {
            q: "Apakah saya harus membayar untuk menggunakan Elyra POS?",
            a: [
              "Tidak. Paket Free bisa dipakai tanpa biaya dan tanpa batas waktu, dengan semua fitur dan penyimpanan 100 MB. Biaya baru ada kalau Anda menambah penyimpanan atau memakai paket Enterprise.",
            ],
          },
          {
            q: "Bagaimana cara mulai menggunakan Elyra POS?",
            a: [
              "Daftar di app.eylanstudio.online/register, verifikasi email, dan ruang usaha Anda siap otomatis. Setelah masuk, Anda tinggal mengatur produk dan outlet untuk mulai bertransaksi.",
            ],
          },
          {
            q: "Apakah saya bisa mendapatkan diskon atau promo jika berlangganan?",
            a: [
              "Paket Free memang tidak berbayar. Untuk paket Enterprise, harganya disesuaikan dengan kebutuhan Anda dan bisa dibicarakan lewat WhatsApp.",
            ],
          },
        ],
      },
      {
        name: "Cara berlangganan",
        items: [
          {
            q: "Bagaimana cara berlangganan?",
            a: [],
            steps: [
              "Daftar di app.eylanstudio.online/register.",
              "Verifikasi email Anda dan tunggu ruang usaha disiapkan secara otomatis.",
              "Masuk dan mulai berjualan. Toko baru langsung memakai paket Free, jadi tidak ada yang perlu dibayar.",
              "Butuh server dan database khusus? Tanyakan paket Enterprise lewat WhatsApp.",
            ],
          },
        ],
      },
      {
        name: "Cara menggunakan",
        items: [
          {
            q: "Bagaimana cara mulai berjualan?",
            a: ["Tiga langkah untuk mulai:"],
            steps: [
              "Masuk ke halaman kelola dari browser di HP, tablet, atau laptop.",
              "Tambahkan produk dan outlet usaha Anda.",
              "Mulai transaksi di aplikasi kasir.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "meja",
    title: "Manajemen meja",
    subs: [
      {
        name: "Pertanyaan umum",
        items: [
          {
            q: "Apa itu manajemen meja?",
            a: [
              "Manajemen Meja membantu bisnis kuliner mengatur meja lewat denah interaktif: status setiap meja dan pesanannya terlihat dalam satu layar.",
            ],
          },
          {
            q: "Apakah manajemen meja tersedia di semua paket?",
            a: [
              "Ya. Meja dan denahnya sudah termasuk di paket Free maupun Enterprise.",
            ],
          },
          {
            q: "Bagaimana meja dipakai untuk pesanan makan di tempat?",
            a: [
              "Kasir membuka shift, memilih meja pada denah, menambahkan pesanan, lalu memproses pembayaran saat pelanggan selesai. Pesanan satu meja tetap terkelompok sampai meja ditutup.",
            ],
          },
        ],
      },
      {
        name: "Cara menggunakan",
        items: [
          {
            q: "Bagaimana urutan pesanan makan di tempat?",
            a: [],
            steps: [
              "Kasir membuka shift di aplikasi kasir.",
              "Pelanggan datang dan memilih meja yang tersedia.",
              "Kasir memilih meja pada denah dan menambahkan pesanan.",
              "Pesanan diproses dan dihidangkan ke pelanggan.",
              "Saat pelanggan selesai, kasir memproses pembayaran dan menutup meja.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "karyawan",
    title: "Karyawan & outlet",
    subs: [
      {
        name: "Pertanyaan umum",
        items: [
          {
            q: "Apa itu manajemen karyawan?",
            a: [
              "Buat akun untuk setiap kasir dengan PIN masing-masing, batasi akses sesuai peran (owner, supervisor, kasir), dan pantau aktivitas karyawan dari backoffice.",
            ],
          },
          {
            q: "Berapa jumlah karyawan yang bisa saya daftarkan?",
            a: [
              "Tidak dibatasi. Di paket Free maupun Enterprise, Anda bisa menambah akun karyawan sebanyak yang diperlukan.",
            ],
          },
          {
            q: "Bagaimana sistem shift bekerja?",
            a: [
              "Kasir membuka shift sebelum berjualan dan menutupnya di akhir jam kerja. Saat menutup, kasir menghitung uang di laci, lalu aplikasi menunjukkan berapa lebih atau kurangnya.",
            ],
          },
          {
            q: "Apakah Elyra POS mendukung banyak outlet?",
            a: [
              "Ya. Setiap outlet punya stok, karyawan, dan laporan sendiri, sedangkan pemilik tetap bisa melihat semua outlet di satu halaman.",
            ],
          },
        ],
      },
      {
        name: "Cara menggunakan",
        items: [
          {
            q: "Bagaimana menambahkan karyawan?",
            a: [],
            steps: [
              "Masuk sebagai pemilik di halaman kelola.",
              "Buat outlet dan tambahkan karyawan dengan PIN masing-masing.",
              "Karyawan login ke aplikasi kasir menggunakan PIN dan membuka shift.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "laporan",
    title: "Laporan",
    subs: [
      {
        name: "Pertanyaan umum",
        items: [
          {
            q: "Laporan apa saja yang tersedia?",
            a: [
              "Laporan penjualan harian dan per periode, per produk, per shift, per karyawan, sampai ringkasan laba, semua terpusat di backoffice.",
            ],
          },
          {
            q: "Apakah laporan berjalan real-time?",
            a: [
              "Ya. Dashboard dan laporan diperbarui otomatis mengikuti setiap transaksi yang terjadi di outlet Anda.",
            ],
          },
          {
            q: "Bisakah laporannya diunduh?",
            a: ["Bisa. Buka laporannya di halaman kelola, lalu tekan Unduh."],
          },
          {
            q: "Bagaimana cara membuka laporan?",
            a: [
              "Masuk ke halaman kelola dari browser di HP atau laptop. Pemilik bisa melihat laporan semua outlet di satu tempat.",
            ],
          },
        ],
      },
      {
        name: "Cara menggunakan",
        items: [
          {
            q: "Bagaimana melihat laporan penjualan?",
            a: [],
            steps: [
              "Masuk ke halaman kelola.",
              "Buka menu laporan dan pilih periode yang diinginkan.",
              "Tentukan rentang tanggal, lalu tinjau atau unduh laporannya.",
            ],
          },
        ],
      },
    ],
  },
];

// statText: isi hanya dengan angka asli; kosong = blok statistik tidak tampil
export type BusinessPage = {
  slug: string;
  meta: { title: string; description: string };
  eyebrow: string;
  heroTitle: string;
  heroDesc: string;
  heroImage: string;
  statImage: string;
  statText?: string;
  mainTitle: string;
  orderFlow?: { title: string; steps: { title: string; body: string }[] };
  features: {
    image: string;
    title: string;
    body: string;
    link?: { label: string; href: string };
  }[];
  article: { title: string; paragraphs: { heading: string; body: string }[] };
};

export const BUSINESS_PAGES: BusinessPage[] = [
  {
    slug: "kedai-kopi",
    meta: {
      title: "Aplikasi kasir untuk kedai kopi | Elyra POS",
      description:
        "Aplikasi kasir untuk kedai kopi: manajemen stok, poin pelanggan, dan laporan penjualan real-time dalam satu sistem.",
    },
    eyebrow: "Kedai kopi",
    heroTitle: "Catat pesanan kopi lengkap dengan ukuran, gula, dan topping",
    heroDesc:
      "Kasir memilih dari layar, harganya terhitung sendiri, dan stoknya berkurang begitu pesanan dibayar.",
    heroImage: "kopi-3d",
    statImage: "kafe-tanaman",
    mainTitle: "Lihat menu mana yang paling laku",
    features: [
      {
        title: "Kenali pelanggan setia Anda",
        body: "Program loyalitas membantu Anda mengenal pelanggan langganan. Cermati pesanan favorit dan jam kunjungan mereka, lalu rancang promo di waktu-waktu lengang yang terasa personal.",
        image: "kafe-tanaman",
        link: { label: "Pelajari", href: "/faq#pos" },
      },
      {
        title: "Laporan harian jadi sumber ide menu baru",
        body: "Halaman Ringkasan mengurutkan menu dari yang paling banyak terjual, untuk hari ini, 7 hari, atau 30 hari terakhir.",
        image: "racikan-kopi",
        link: { label: "Pelajari", href: "/faq#laporan" },
      },
      {
        title: "Lihat barang yang hampir habis",
        body: "Isi batas minimum tiap produk. Yang sisanya sudah menyentuh batas itu tampil di halaman Stok menipis.",
        image: "biji-kopi",
        link: { label: "Pelajari", href: "/faq#pos" },
      },
    ],
    article: {
      title: "Aplikasi kasir di kedai kopi",
      paragraphs: [
        {
          heading: "Rekap penjualan selesai saat toko tutup",
          body: "Setiap transaksi tercatat begitu dibayar, lengkap dengan metode bayarnya. Saat tutup, kasir tinggal menghitung uang di laci dan mencocokkannya.",
        },
        {
          heading: "Isi ulang stok tepat waktu",
          body: "Elyra POS memantau stok setiap produk secara real-time dan menampilkan daftar stok yang menipis. Anda tahu kapan harus mengisi ulang tanpa menumpuk persediaan.",
        },
        {
          heading: "Poin untuk pelanggan yang sering datang",
          body: "Simpan nomor HP pelanggan, beri poin setiap belanja, lalu tukar poinnya dengan reward.",
        },
      ],
    },
  },
  {
    slug: "restoran",
    meta: {
      title: "Aplikasi kasir restoran | Elyra POS",
      description:
        "Pilih meja dari denah, catat pesanan, terima pembayaran, dan cetak tiket dapur dengan Elyra POS. Lihat contoh alur kasir restoran dari pesanan sampai lunas.",
    },
    eyebrow: "Restoran",
    heroTitle: "Aplikasi kasir restoran dengan denah meja dan tiket dapur",
    heroDesc: "Dengan Elyra POS, kasir bisa memilih meja dari denah, mencatat menu, dan menerima pembayaran. Nomor meja ikut tercetak di struk dan tiket dapur.",
    heroImage: "restoran-3d",
    statImage: "hidangan-restoran",
    mainTitle: "Yang dikerjakan kasir restoran setiap hari",
    orderFlow: {
      title: "Contoh alur pesanan di POS restoran",
      steps: [
        {
          title: "Pilih meja",
          body: "Dua tamu duduk di meja 04. Kasir memilih meja 04 dari denah agar nomor meja tercatat pada pesanan.",
        },
        {
          title: "Catat menu dan pembayaran",
          body: "Pada contoh bayar di awal ini, kasir memasukkan dua nasi goreng dan satu es teh, lalu mencatat pembayaran.",
        },
        {
          title: "Cetak struk dan tiket dapur",
          body: "Di layar Pembayaran berhasil, kasir menekan Cetak struk. Jika printer dapur sudah diatur, tiket berisi nomor meja 04 dan daftar menu ikut tercetak.",
        },
      ],
    },
    features: [
      {
        title: "Pilih meja langsung dari denah",
        body: "Susun denah sesuai ruangan restoran. Saat mencatat pesanan, pilih meja dari denah agar nomornya tercantum pada struk dan tiket dapur.",
        image: "ruang-restoran",
        link: { label: "Pelajari", href: "/faq#meja" },
      },
      {
        title: "Lihat penjualan restoran dari HP atau laptop",
        body: "Buka laporan untuk melihat penjualan dan metode pembayaran yang tercatat di outlet.",
        image: "grafik-data",
        link: { label: "Pelajari", href: "/faq#laporan" },
      },
      {
        title: "Gunakan beberapa terminal kasir dalam satu outlet",
        body: "Setiap terminal bisa membuka shift sendiri dan mencatat uang kas serta transaksinya.",
        image: "kasir-tablet",
      },
      {
        title: "Uang di laci dicocokkan setiap tutup shift",
        body: "Kasir menghitung uang di laci, lalu aplikasi menunjukkan berapa lebih atau kurangnya.",
        image: "koki-dapur",
      },
    ],
    article: {
      title: "Aplikasi kasir di restoran",
      paragraphs: [
        {
          heading: "Rekap penjualan untuk satu atau beberapa outlet",
          body: "Setelah pembayaran selesai, transaksi tersimpan di outlet tempat pesanan dicatat. Pemilik restoran bisa membuka laporan penjualan dari HP atau laptop.",
        },
        {
          heading: "Manajemen meja dan denah interaktif",
          body: "Kasir memilih meja dari denah saat mencatat pesanan. Nomor meja yang dipilih dicantumkan saat struk dan tiket dapur dicetak.",
        },
        {
          heading: "Laporan menu terlaris",
          body: "Buka Ringkasan untuk melihat produk terlaris hari ini, dalam 7 hari terakhir, atau dalam 30 hari terakhir.",
        },
      ],
    },
  },
  {
    slug: "retail",
    meta: {
      title: "Aplikasi kasir untuk toko | Elyra POS",
      description:
        "Aplikasi kasir untuk toko: kelola ribuan produk, stok, dan laporan penjualan real-time dalam satu sistem.",
    },
    eyebrow: "Toko",
    heroTitle: "Catat penjualan dan stok toko dalam satu aplikasi kasir",
    heroDesc: "Cari barang lewat nama, SKU, atau barcode, dan lihat stoknya di setiap outlet.",
    heroImage: "retail-3d",
    statImage: "toko-pakaian",
    mainTitle: "Cari barang cepat saat antrean panjang",
    features: [
      {
        title: "Ribuan produk, satu tampilan yang ringkas",
        body: "Produk, stok, dan harga terangkum dalam satu sistem. Untuk mencarinya, scan barcodenya atau ketik nama dan SKU-nya.",
        image: "rak-pakaian",
        link: { label: "Pelajari", href: "/faq#pos" },
      },
      {
        title: "Kenali pelanggan lewat data penjualan",
        body: "Lihat produk yang paling laku dan berapa kali tiap pelanggan belanja, lalu atur promo dan poinnya.",
        image: "toko-pakaian",
        link: { label: "Pelajari", href: "/faq#pos" },
      },
      {
        title: "Keputusan bisnis berdasar fakta penjualan",
        body: "Produk terlaris, jam ramai, dan metode pembayaran favorit tampil dalam laporan real-time sebagai bahan langkah bisnis selanjutnya.",
        image: "laporan-laptop",
        link: { label: "Pelajari", href: "/faq#laporan" },
      },
    ],
    article: {
      title: "Kelebihan aplikasi kasir digital untuk toko Anda",
      paragraphs: [
        {
          heading: "Aplikasi kasir untuk toko",
          body: "Aplikasi kasir digital menggantikan cara manual yang rawan salah hitung. Setiap transaksi tercatat otomatis, stok terupdate real-time, dan laporan tersedia setiap saat.",
        },
        {
          heading: "Manajemen stok real-time",
          body: "Pantau pergerakan stok antaroutlet, terima peringatan saat stok menipis, dan rekonsiliasi persediaan dalam satu layar. Tidak ada lagi barang yang tak terdeteksi.",
        },
        {
          heading: "Laporan yang menjadi dasar keputusan",
          body: "Data penjualan harian, produk terlaris, hingga metode pembayaran favorit pelanggan membantu Anda menentukan strategi promosi dan pengadaan barang yang lebih tepat.",
        },
      ],
    },
  },
];
