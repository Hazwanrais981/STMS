// =============================================================
// STMS - Data demo (benih) yang deterministik.
// Setiap kali "Set Semula Data Demo" dipanggil, data ini dijana
// semula secara tepat sama.
// =============================================================

// PRNG deterministik (LCG) supaya data benih sentiasa seragam
let _seed = 42;
function rnd() {
  _seed = (_seed * 1103515245 + 12345) % 2147483648;
  return _seed / 2147483648;
}
function int(min, max) {
  return Math.floor(rnd() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[Math.floor(rnd() * arr.length)];
}

const KATA_LALUAN_DEMO = "Demo@1234";

const NAMA_PESERTA = [
  ["u4", "Nurul Aisyah", "nurul@alamin.my"],
  ["u5", "Muhammad Aiman", "aiman@alamin.my"],
  ["u6", "Aina Sofea", "aina@alamin.my"],
  ["u7", "Danial Hakim", "danial@alamin.my"],
  ["u8", "Balqis Nadhirah", "balqis@alamin.my"],
  ["u9", "Farid Idris", "farid@alamin.my"],
  ["u10", "Khadijah Yusof", "khadijah@alamin.my"],
  ["u11", "Ilham Mustaqim", "ilham@alamin.my"],
  ["u12", "Rayyan Azlan", "rayyan@alamin.my"],
  ["u13", "Mastura Ismail", "mastura@alamin.my"],
  ["u14", "Zaid Hamdan", "zaid@alamin.my"],
  ["u15", "Liyana Amran", "liyana@alamin.my"],
  ["u16", "Syafiq Roslan", "syafiq@alamin.my"],
  ["u17", "Husna Mohd Bakar", "husna@alamin.my"],
  ["u18", "Aqil Najmi", "aqil@alamin.my"],
  ["u19", "Damia Huda", "damia@alamin.my"],
  ["u20", "Irfan Fakharuddin", "irfan@alamin.my"],
  ["u21", "Nabila Azman", "nabila@alamin.my"],
  ["u22", "Firdaus Rahim", "firdaus@alamin.my"],
  ["u23", "Intan Soleha", "intan@alamin.my"],
];

const USERS_ADMIN = [
  { id: "u1", nama: "Ahmad Farid Osman", emel: "admin@alamin.my", peranan: "Pentadbir", status: "aktif" },
  { id: "u2", nama: "Faizal Rahman", emel: "jurulatih@alamin.my", peranan: "Jurulatih", status: "aktif" },
  { id: "u3", nama: "Siti Zahra Mohd Ali", emel: "peserta@alamin.my", peranan: "Peserta", status: "aktif" },
];

const TRAINERS = [
  {
    id: "t1", nama: "Faizal Rahman", userId: "u2",
    kepakaran: ["Pembelajaran Mesin", "Python", "Sains Data"],
    bio: "Jurulatih kanan dengan pengalaman industri dan akademik dalam pembelajaran mesin serta sains data. Berminat menjadikan AI mudah difahami oleh semua.",
    pengalamanTahun: 8,
    penilaianPurata: 4.8,
    status: "aktif",
  },
  {
    id: "t2", nama: "Dr. Aisyah Karim", userId: null,
    kepakaran: ["AI Generatif", "Prompt Engineering", "Etika AI"],
    bio: "Pakar AI generatif dan etika AI. Menyelia pembangunan garis panduan tadbir urus AI untuk organisasi awam dan swasta Malaysia.",
    pengalamanTahun: 10,
    penilaianPurata: 4.9,
    status: "aktif",
  },
  {
    id: "t3", nama: "Kumaran Raj", userId: null,
    kepakaran: ["Sains Data", "Visualisasi Data", "Python"],
    bio: "Sarjana sains data yang menumpukan pada analitik praktikal dan pencerapan data untuk keputusan perniagaan.",
    pengalamanTahun: 7,
    penilaianPurata: 4.6,
    status: "aktif",
  },
  {
    id: "t4", nama: "Prof. Lim Wei Han", userId: null,
    kepakaran: ["Pembelajaran Mendalam", "Penglihatan Komputer"],
    bio: "Profesor pembelajaran mendalam dengan 12 tahun pengalaman penyelidikan dalam rangkaian neural, CNN dan transformer.",
    pengalamanTahun: 12,
    penilaianPurata: 4.7,
    status: "aktif",
  },
  {
    id: "t5", nama: "Hafiz Zulkifli", userId: null,
    kepakaran: ["AI untuk Perniagaan", "Automasi Proses"],
    bio: "Perunding transformasi digital yang membantu organisasi melaksanakan AI untuk produktiviti pejabat dan automasi.",
    pengalamanTahun: 6,
    penilaianPurata: 4.5,
    status: "aktif",
  },
];

const CATEGORIES = [
  { id: "cat1", nama: "Asas AI", penerangan: "Pengenalan dan konsep asas kecerdasan buatan untuk semua peringkat." },
  { id: "cat2", nama: "Pembelajaran Mesin", penerangan: "Kursus berkaitan algoritma dan teknik pembelajaran mesin." },
  { id: "cat3", nama: "AI Generatif & Prompt Engineering", penerangan: "Penggunaan model generatif dan teknik pengarahan (prompt)." },
  { id: "cat4", nama: "Etika & Tadbir Urus AI", penerangan: "Aspek etika, privasi, dan tadbir urus penggunaan AI." },
  { id: "cat5", nama: "AI untuk Perniagaan", penerangan: "Penggunaan AI untuk produktiviti dan perniagaan." },
];

const COURSES = [
  {
    id: "c1", tajuk: "Pengenalan Kecerdasan Buatan (AI)", categoryId: "cat1", tahap: "Pemula",
    tempohJam: 6, trainerId: "t1", status: "terbit", tarikhCipta: "2026-02-10",
    penerangan: "Kursus pengenalan yang menerangkan apa itu kecerdasan buatan, sejarah perkembangannya, dan bagaimana AI digunakan dalam kehidupan harian di Malaysia.",
  },
  {
    id: "c2", tajuk: "Asas Pembelajaran Mesin (Machine Learning)", categoryId: "cat2", tahap: "Pemula",
    tempohJam: 10, trainerId: "t1", status: "terbit", tarikhCipta: "2026-02-25",
    penerangan: "Kursus asas pembelajaran mesin merangkumi pembelajaran terselia dan tidak terselia, penilaian model, serta pengenalan algoritma popular.",
  },
  {
    id: "c3", tajuk: "AI Generatif dan Prompt Engineering", categoryId: "cat3", tahap: "Pertengahan",
    tempohJam: 8, trainerId: "t2", status: "terbit", tarikhCipta: "2026-03-14",
    penerangan: "Belajar cara menggunakan model bahasa besar (LLM), menghasilkan prompt yang berkesan dan amalan terbaik AI generatif.",
  },
  {
    id: "c4", tajuk: "Python untuk Sains Data dan AI", categoryId: "cat2", tahap: "Pertengahan",
    tempohJam: 12, trainerId: "t3", status: "terbit", tarikhCipta: "2026-04-02",
    penerangan: "Kursus praktikal Python untuk sains data: asas Python, manipulasi data dengan Pandas dan NumPy, serta visualisasi data.",
  },
  {
    id: "c5", tajuk: "Pembelajaran Mendalam (Deep Learning)", categoryId: "cat2", tahap: "Lanjutan",
    tempohJam: 14, trainerId: "t4", status: "terbit", tarikhCipta: "2026-04-20",
    penerangan: "Kursus lanjutan rangkaian neural: dari perceptron kepada CNN, RNN dan seni bina Transformer.",
  },
  {
    id: "c6", tajuk: "Etika, Risiko dan Tadbir Urus AI", categoryId: "cat4", tahap: "Pemula",
    tempohJam: 4, trainerId: "t2", status: "terbit", tarikhCipta: "2026-05-05",
    penerangan: "Memahami bias dan keadilan dalam AI, privasi dan PDPA 2010, serta rangka kerja tadbir urus AI yang bertanggungjawab.",
  },
  {
    id: "c7", tajuk: "AI untuk Produktiviti Pejabat", categoryId: "cat5", tahap: "Pemula",
    tempohJam: 5, trainerId: "t5", status: "terbit", tarikhCipta: "2026-05-22",
    penerangan: "Gunakan AI untuk mengautomasikan tugasan, meringkaskan dokumen dan menganalisis data pejabat dengan selamat.",
  },
  {
    id: "c8", tajuk: "Membina Aplikasi AI dengan API", categoryId: "cat3", tahap: "Lanjutan",
    tempohJam: 10, trainerId: "t2", status: "draf", tarikhCipta: "2026-06-18",
    penerangan: "Kursus lanjutan membina aplikasi AI: integrasi API LLM, RAG asas dan penyebaran aplikasi kepada pengguna.",
  },
];

const MODULES = [
  { id: "m1", courseId: "c1", tajuk: "Apa itu AI", susunan: 1 },
  { id: "m2", courseId: "c1", tajuk: "Sejarah AI", susunan: 2 },
  { id: "m3", courseId: "c1", tajuk: "AI dalam kehidupan harian", susunan: 3 },
  { id: "m4", courseId: "c2", tajuk: "Pembelajaran Terselia & Tidak Terselia", susunan: 1 },
  { id: "m5", courseId: "c2", tajuk: "Penilaian Model", susunan: 2 },
  { id: "m6", courseId: "c2", tajuk: "Pengenalan Algoritma ML", susunan: 3 },
  { id: "m7", courseId: "c3", tajuk: "Model Bahasa Besar (LLM)", susunan: 1 },
  { id: "m8", courseId: "c3", tajuk: "Teknik Prompt", susunan: 2 },
  { id: "m9", courseId: "c3", tajuk: "Amalan Terbaik Prompt", susunan: 3 },
  { id: "m10", courseId: "c4", tajuk: "Python Asas", susunan: 1 },
  { id: "m11", courseId: "c4", tajuk: "Pandas & NumPy", susunan: 2 },
  { id: "m12", courseId: "c4", tajuk: "Visualisasi Data", susunan: 3 },
  { id: "m13", courseId: "c5", tajuk: "Rangkaian Neural", susunan: 1 },
  { id: "m14", courseId: "c5", tajuk: "CNN", susunan: 2 },
  { id: "m15", courseId: "c5", tajuk: "RNN & Transformer", susunan: 3 },
  { id: "m16", courseId: "c6", tajuk: "Bias & Keadilan", susunan: 1 },
  { id: "m17", courseId: "c6", tajuk: "Privasi & PDPA 2010", susunan: 2 },
  { id: "m18", courseId: "c6", tajuk: "Rangka Kerja Tadbir Urus AI", susunan: 3 },
  { id: "m19", courseId: "c7", tajuk: "Automasi Tugasan", susunan: 1 },
  { id: "m20", courseId: "c7", tajuk: "Ringkasan Dokumen", susunan: 2 },
  { id: "m21", courseId: "c7", tajuk: "Analisis Data dengan AI", susunan: 3 },
  { id: "m22", courseId: "c8", tajuk: "Integrasi API LLM", susunan: 1 },
  { id: "m23", courseId: "c8", tajuk: "RAG Asas", susunan: 2 },
  { id: "m24", courseId: "c8", tajuk: "Penyebaran Aplikasi", susunan: 3 },
];

// Bank soalan (5-6 soalan bagi setiap kursus; indeks 0 = jawapan betul
// kemudian digemar semula supaya kedudukan jawapan betul berselerak).
const BANK_SOALAN = {
  c1: [
    ["Apakah maksud Kecerdasan Buatan (AI)?", ["Bidang yang membina sistem mampu melaksanakan tugasan memerlukan kecerdasan manusia", "Perisian pemprosesan perkataan", "Alat pengiraan kewangan", "Rangkaian media sosial"]],
    ["Yang manakah BUKAN contoh AI dalam kehidupan harian?", ["Kalkulator asas", "Penyaringan spam emel", "Pembantu maya seperti Siri", "Sistem cadangan filem"]],
    ["Kepanjangan singkatan LLM ialah?", ["Large Language Model", "Local Learning Machine", "Long Link Manager", "Logical Layer Model"]],
    ["Siapakah yang memperkenalkan istilah 'Artificial Intelligence' pada 1956?", ["John McCarthy", "Alan Turing", "Elon Musk", "Bill Gates"]],
    ["Pendekatan AI yang meniru neuron biologi dipanggil?", ["Rangkaian neural buatan", "Pengaturcaraan linear", "Pangkalan data berhubungan", "Pemprosesan batch"]],
    ["Sistem yang belajar daripada data untuk membuat ramalan dipanggil?", ["Pembelajaran mesin", "Sistem pengurusan kandungan", "Pemampat fail", "Pelayan web"]],
  ],
  c2: [
    ["Apakah maksud 'Pembelajaran Terselia' (Supervised Learning)?", ["Model belajar daripada data berlabel (jawapan diketahui)", "Model belajar tanpa sebarang label", "Model belajar melalui ganjaran dan hukuman", "Model menyalin data secara langsung"]],
    ["Pembelajaran Tanpa Terselia paling sesuai untuk?", ["Pengklusteran data tanpa label", "Meramal harga rumah", "Mengelas imej berlabel", "Menjawab soalan peperiksaan"]],
    ["Antara berikut, yang manakah kaedah penilaian model?", ["Matriks kekeliruan", "Senarai belanja", "Papan kekunci", "Pemacu kilat"]],
    ["Overfitting bermaksud?", ["Model terlalu padan dengan data latihan dan gagal menggeneralisasi", "Model terlalu mudah", "Model tidak mempunyai data", "Model dilatih terlalu lama sahaja"]],
    ["Algoritma k-NN digunakan untuk?", ["Pengelasan berdasarkan jiran terdekat", "Menyimpan fail", "Mengekstrak teks", "Memampatkan imej"]],
    ["Pembelajaran Pengukuhan (Reinforcement Learning) menggunakan?", ["Ganjaran dan hukuman", "Data berlabel sahaja", "Data tanpa label sahaja", "Tiada data langsung"]],
  ],
  c3: [
    ["Apakah itu Model Bahasa Besar (LLM)?", ["Model dilatih dengan teks berskala besar untuk memahami dan menjana bahasa", "Perisian hamparan", "Pelayan emel", "Pangkalan data imej"]],
    ["Prompt yang baik sepatutnya?", ["Jelas, spesifik dan memberi konteks", "Sangat pendek tanpa konteks", "Mengandungi banyak emoji", "Ditulis dalam bahasa ikod"]],
    ["'Hallucination' dalam AI generatif bermaksud?", ["Model menghasilkan maklumat palsu tetapi berbunyi munasabah", "Model terlalu perlahan", "Model terlalu tepat", "Model tidak boleh dijalankan"]],
    ["Teknik memberi beberapa contoh dalam prompt dipanggil?", ["Few-shot prompting", "Zero-shot prompting", "Overfitting", "Bootstrapping"]],
    ["Amalan terbaik berinteraksi dengan LLM ialah?", ["Mengulang dan memperhalusi prompt berdasarkan jawapan", "Bertanya sekali sahaja dan berputus asa", "Menghantar data sulit tanpa semakan", "Menggunakan prompt yang sama untuk semua tugasan"]],
    ["Model AI generatif yang menghasilkan teks dipanggil?", ["Penjana teks (text generator)", "Pemampat data", "Pemproses isyarat", "Pelayan teks"]],
  ],
  c4: [
    ["Pustaka Python untuk manipulasi data jadual ialah?", ["Pandas", "Pygame", "Flask", "Requests"]],
    ["NumPy digunakan untuk?", ["Pengiraan berangka tatasusunan", "Membina laman web", "Menghantar emel", "Merekabentuk UI"]],
    ["Fungsi Pandas untuk membaca fail CSV ialah?", ["read_csv()", "open_csv()", "load_table()", "import_csv()"]],
    ["Pustaka visualisasi popular dalam Python ialah?", ["Matplotlib", "NumPy", "Pillow", "SQLite"]],
    ["Struktur data Python yang boleh diubah (mutable) ialah?", ["Senarai (list)", "Rentetan (string)", "Tuples", "Nombor bulat"]],
    ["Jupyter Notebook digunakan untuk?", ["Analisis data interaktif dan dokumentasi kod", "Menyunting video", "Mengurus rangkaian", "Menghantar invois"]],
  ],
  c5: [
    ["Unit asas rangkaian neural dipanggil?", ["Perceptron", "Pixel", "Token", "Frame"]],
    ["Fungsi pengaktifan ReLU ditakrifkan sebagai?", ["max(0, x)", "1/(1+e^-x)", "sin(x)", "log(x)"]],
    ["CNN paling sesuai untuk?", ["Pengenalan imej", "Menganalisis muzik", "Menghantar mesej", "Menyimpan fail"]],
    ["Seni bina Transformer terkenal kerana?", ["Mekanisme perhatian (attention)", "Penggunaan disket", "Pengiraan manual", "Tiada latihan"]],
    ["Masalah 'gradient vanishing' dikaitkan dengan?", ["Rangkaian neural terlalu dalam", "Data terlalu kecil", "Ram terlalu banyak", "Pelayan terlalu perlahan"]],
    ["RNN paling sesuai untuk data?", ["Berjujuk (sequence)", "Imej pegun", "Jadual statik", "Bunyi berek"]],
  ],
  c6: [
    ["Akta perlindungan data peribadi utama di Malaysia ialah?", ["PDPA 2010", "Akta Kerja 1955", "Akta Pit 1989", "SOSMA 2012"]],
    ["Bias dalam AI boleh berlaku apabila?", ["Data latihan tidak mewakili semua kumpulan", "Model terlalu pantas", "Data disimpan dalam awan", "Model dibina dengan Python"]],
    ["Prinsip akauntabiliti AI bermaksud?", ["Manusia perlu bertanggungjawab atas keputusan AI", "AI bertanggungjawab sepenuhnya", "Tiada pihak bertanggungjawab", "Pengguna sahaja yang bertanggungjawab"]],
    ["Transparensi model AI bermaksud?", ["Keputusan model boleh dijelaskan", "Kod model mesti percuma", "Model mesti awam", "Data mesti diterbitkan"]],
    ["Keadilan (fairness) dalam AI diukur melalui?", ["Kesan model yang saksama ke atas semua kumpulan", "Kelajuan model", "Saiz model", "Harga model"]],
    ["Tadbir urus AI bertanggungjawab memerlukan?", ["Polisi, pemantauan dan semakan berkala", "Pembelian AI termahal", "Menghapuskan semua AI", "Mengautomasikan semua keputusan"]],
  ],
  c7: [
    ["Automasi tugasan pejabat dengan AI paling sesuai untuk?", ["Tugasan berulang dan berasaskan peraturan", "Keputusan strategik tertinggi tanpa semakan", "Tugasan rahsia tanpa kawalan", "Semua tugasan tanpa terkecuali"]],
    ["AI boleh membantu meringkaskan dokumen dengan?", ["Mengekstrak perkara penting dan menjana ringkasan", "Memadam dokumen", "Menyulitkan dokumen", "Menterjemah tanpa semakan automatik"]],
    ["Risiko menghantar data sulit ke AI awam ialah?", ["Kebocoran privasi data", "Fail menjadi lebih kecil", "Dokumen lebih kemas", "Emel lebih pantas"]],
    ["Cara paling selamat menggunakan AI dengan data sulit ialah?", ["Menggunakan tika AI dalaman yang diluluskan", "Menghantar semua data ke internet", "Mengabaikan privasi", "Menyalin data ke media sosial"]],
    ["Amalan terbaik menggunakan AI dalam e-mel ialah?", ["Menulis draf dan menyemak nada sebelum dihantar", "Menghantar tanpa membaca", "Menyalin bulat-bulat", "Menghapuskan semakan"]],
    ["Analitik dibantu AI membantu dengan?", ["Menemui corak data yang manusia mudah terlepas", "Menghapuskan keperluan data", "Menjamin keputusan", "Menggantikan pengurus"]],
  ],
  c8: [
    ["API LLM digunakan untuk?", ["Menghantar prompt dan menerima jawapan secara programatik", "Menghantar faks", "Menyimpan fail tempatan", "Mencetak dokumen"]],
    ["Kepanjangan RAG ialah?", ["Retrieval-Augmented Generation", "Rapid AI Gateway", "Random Algorithm Generator", "Real Analysis Grid"]],
    ["Kelebihan utama RAG ialah?", ["Menjawab berdasarkan dokumen sendiri dan mengurangkan halusinasi", "Menambah saiz model", "Mempercepat internet", "Memadam data"]],
    ["Kunci API (API key) perlu?", ["Disimpan dengan selamat dan tidak didedahkan di pelayan hadapan", "Dikongsi di media sosial", "Ditulis dalam kod hadapan", "Diwarisi kepada semua"]],
    ["Embedding dalam AI ialah?", ["Perwakilan vektor bagi teks", "Fail imej", "Jenis pemacu", "Bahasa pengaturcaraan"]],
    ["Penyebaran (deployment) aplikasi AI bermaksud?", ["Mengeluarkan aplikasi kepada pengguna sebenar", "Melatih model", "Memusnahkan model", "Menulis dokumentasi"]],
  ],
};

// Komen ulasan (untuk reviews)
const KOMEN_ULASAN = [
  "Kursus yang sangat berguna dan mudah difahami. Jurulatih menjelaskan dengan contoh tempatan.",
  "Kandungan tersusun rapi. Saya dapat mengaplikasinya terus di tempat kerja.",
  "Sesi amali yang menarik. Bahan bantu mengajar lengkap.",
  "Baik, tetapi saya berharap lebih banyak kajian kes Malaysia.",
  "Penerangan jelas dan interaktif. Sangat disyorkan untuk pemula.",
  "Kuiz membantu saya mengukuhkan pemahaman. Terima kasih Al Amin!",
  "Tempoh kursus sesuai. Sesi Zoom berjalan lancar.",
  "Saya belajar banyak walaupun tiada latar belakang teknikal.",
];

function buildSeed() {
  _seed = 42; // reset supaya deterministik

  const db = {
    users: [],
    trainers: [],
    categories: [],
    courses: [],
    modules: [],
    lessons: [],
    materials: [],
    quizzes: [],
    questions: [],
    enrollments: [],
    progress: [],
    quizAttempts: [],
    sessions: [],
    attendance: [],
    reviews: [],
  };

  // ---------- users ----------
  USERS_ADMIN.forEach((u, i) => {
    db.users.push({
      ...u,
      kataLaluan: KATA_LALUAN_DEMO,
      avatar: null,
      tarikhDaftar: i === 0 ? "2026-01-05" : i === 1 ? "2026-01-08" : "2026-01-12",
    });
  });
  NAMA_PESERTA.forEach(([id, nama, emel], i) => {
    db.users.push({
      id, nama, emel,
      kataLaluan: KATA_LALUAN_DEMO,
      peranan: "Peserta",
      avatar: null,
      status: "aktif",
      tarikhDaftar: `2026-01-${String(15 + (i % 15)).padStart(2, "0")}`,
    });
  });

  // ---------- trainers & categories ----------
  db.trainers = TRAINERS.map((t) => ({ ...t, kepakaran: [...t.kepakaran] }));
  db.categories = CATEGORIES.map((c) => ({ ...c }));
  db.modules = MODULES.map((m) => ({ ...m }));
  db.courses = COURSES.map((c) => ({ ...c, gambar: null }));

  // ---------- lessons per module ----------
  let lessonId = 1;
  for (const m of MODULES) {
    const templates = [
      { tajuk: `Pengenalan: ${m.tajuk}`, minit: 20 },
      { tajuk: `Konsep & teknik: ${m.tajuk}`, minit: 25 },
      { tajuk: `Amali & kajian kes: ${m.tajuk}`, minit: 30 },
    ];
    templates.forEach((t, i) => {
      db.lessons.push({
        id: `l${lessonId++}`,
        moduleId: m.id,
        tajuk: t.tajuk,
        tempohMinit: t.minit + int(-5, 5),
        susunan: i + 1,
        kandungan: `Dalam pelajaran "${t.tajuk}", anda akan memahami topik ${m.tajuk} secara berperingkat. Penerangan diberikan berserta contoh yang relevan dalam konteks Malaysia. Fokus utama pelajaran ini ialah penguasaan konsep sebelum meneruskan latihan amalan. Sila lengkapkan kuiz pada akhir modul untuk mengukuhkan pemahaman anda.`,
      });
    });
  }

  // ---------- materials ----------
  const PDF_URL = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
  const VIDEO_URL = "https://www.w3schools.com/html/mov_bbb.mp4";
  let matId = 1;
  const pautanBank = [
    ["Dokumentasi rasmi MDN", "https://developer.mozilla.org/"],
    ["Google AI untuk Semua", "https://ai.google/education"],
    ["Panduan PDPA Malaysia", "https://www.pdpa.gov.my"],
    ["Kertas kerja Etika AI UNESCO", "https://www.unesco.org/en/artificial-intelligence/recommendation-ethics"],
    ["Dokumentasi Pandas", "https://pandas.pydata.org/docs/"],
    ["Hugging Face Learning", "https://huggingface.co/learn"],
  ];
  for (const c of COURSES) {
    const mods = MODULES.filter((m) => m.courseId === c.id);
    // Slaid untuk modul 1 pelajaran 1
    db.materials.push({
      id: `b${matId++}`, lessonId: `l${(mods[0].id.slice(1) - 1) * 3 + 1}`, tajuk: `Slaid: ${mods[0].tajuk}`,
      jenis: "slaid", url: PDF_URL, saizKB: 1240, dimuatNaikOleh: c.trainerId, teks: null,
    });
    // Video untuk modul 1 pelajaran 2
    db.materials.push({
      id: `b${matId++}`, lessonId: `l${(mods[0].id.slice(1) - 1) * 3 + 2}`, tajuk: `Video: Demo ${mods[0].tajuk}`,
      jenis: "video", url: VIDEO_URL, saizKB: 9800, dimuatNaikOleh: c.trainerId, teks: null,
    });
    // Nota untuk modul 1 pelajaran 3
    db.materials.push({
      id: `b${matId++}`, lessonId: `l${(mods[0].id.slice(1) - 1) * 3 + 3}`, tajuk: `Nota ringkas: ${mods[0].tajuk}`,
      jenis: "nota", url: "", saizKB: 12, dimuatNaikOleh: c.trainerId,
      teks: `Nota ${mods[0].tajuk}: Ringkasan tiga perkara utama, contoh penggunaan di Malaysia, dan soalan refleksi untuk pelatih.`,
    });
    // PDF untuk modul 2 pelajaran 1
    db.materials.push({
      id: `b${matId++}`, lessonId: `l${(mods[1].id.slice(1) - 1) * 3 + 1}`, tajuk: `Nota PDF: ${mods[1].tajuk}`,
      jenis: "pdf", url: PDF_URL, saizKB: 860, dimuatNaikOleh: c.trainerId, teks: null,
    });
    // Pautan untuk modul 2 pelajaran 2
    const pl = pautanBank[(Number(c.id.slice(1)) - 1) % pautanBank.length];
    db.materials.push({
      id: `b${matId++}`, lessonId: `l${(mods[1].id.slice(1) - 1) * 3 + 2}`, tajuk: `Rujukan: ${pl[0]}`,
      jenis: "pautan", url: pl[1], saizKB: 0, dimuatNaikOleh: c.trainerId, teks: null,
    });
    // Nota tambahan untuk modul 3 pelajaran 1
    db.materials.push({
      id: `b${matId++}`, lessonId: `l${(mods[2].id.slice(1) - 1) * 3 + 1}`, tajuk: `Nota latihan: ${mods[2].tajuk}`,
      jenis: "nota", url: "", saizKB: 9, dimuatNaikOleh: c.trainerId,
      teks: `Latihan ${mods[2].tajuk}: Cuba selesaikan latihan diberi, kemudian bandingkan jawapan anda bersama rakan sekumpulan.`,
    });
  }

  // ---------- quizzes & questions ----------
  let quizId = 1, qstId = 1;
  for (const m of MODULES) {
    const courseId = m.courseId;
    const bank = BANK_SOALAN[courseId];
    db.quizzes.push({
      id: `qz${quizId}`,
      moduleId: m.id,
      tajuk: `Kuiz: ${m.tajuk}`,
      markahLulus: 60,
      maksPercubaan: 3,
    });
    const startIdx = (Number(m.id.slice(1)) - 1) % 2; // mula pada indeks berbeza
    for (let k = 0; k < 5; k++) {
      const raw = bank[(startIdx + k) % bank.length];
      // kitar kedudukan jawapan betul supaya tidak sentiasa di tempat pertama
      const correctIdx = (k + Number(m.id.slice(1))) % 4;
      const pilihan = [...raw[1]];
      const betul = pilihan.shift();
      pilihan.splice(correctIdx, 0, betul);
      db.questions.push({
        id: `so${qstId++}`,
        quizId: `qz${quizId}`,
        soalan: raw[0],
        pilihan,
        jawapanBetul: correctIdx,
        markah: 1,
      });
    }
    quizId++;
  }

  // ---------- enrollments ----------
  let enrId = 1;
  const kursusTerbit = ["c1", "c2", "c3", "c4", "c5", "c6", "c7"];
  const tarikhBase = new Date(2026, 5, 1); // Jun 2026
  function daftar(userId, courseId, tarikh) {
    const id = `e${enrId++}`;
    db.enrollments.push({
      id, userId, courseId, tarikhDaftar: tarikh, kemajuanPeratus: 0, status: "aktif",
    });
    return id;
  }
  // peserta demo (u3): 3 pendaftaran dengan kemajuan pertengahan
  daftar("u3", "c1", "2026-06-02");
  daftar("u3", "c3", "2026-06-15");
  daftar("u3", "c6", "2026-07-01");

  const persenBank = [0, 0, 15, 30, 40, 50, 60, 75, 85, 100, 100];
  for (const [uid] of NAMA_PESERTA) {
    const bil = int(2, 3);
    const pilihan = [...kursusTerbit].sort(() => rnd() - 0.5).slice(0, bil);
    for (const cid of pilihan) {
      const d = new Date(tarikhBase);
      d.setDate(d.getDate() + int(0, 120));
      daftar(uid, cid, d.toISOString().slice(0, 10));
    }
  }

  // ---------- progress + status selesai ----------
  const lessonsByCourse = {};
  for (const m of MODULES) {
    lessonsByCourse[m.courseId] = [
      ...(lessonsByCourse[m.courseId] || []),
      ...db.lessons.filter((l) => l.moduleId === m.id).sort((a, b) => a.susunan - b.susunan),
    ];
  }
  db.enrollments.forEach((e, idx) => {
    let pct = 0;
    if (e.userId === "u3") {
      pct = { c1: 45, c3: 35, c6: 65 }[e.courseId] ?? 40;
    } else {
      pct = persenBank[idx % persenBank.length];
    }
    e.kemajuanPeratus = pct;
    if (pct === 100) e.status = "selesai";
    const senarai = lessonsByCourse[e.courseId] || [];
    const bilSelesai = Math.round((pct / 100) * senarai.length);
    senarai.slice(0, bilSelesai).forEach((l, i) => {
      db.progress.push({
        id: `pg${db.progress.length + 1}`,
        enrollmentId: e.id,
        lessonId: l.id,
        selesai: true,
        tarikhSelesai: `2026-09-${String(5 + (i % 20)).padStart(2, "0")}`,
      });
    });
  });

  // ---------- quizAttempts ----------
  let attId = 1;
  db.enrollments.forEach((e, idx) => {
    if (e.kemajuanPeratus <= 0) return;
    const mods = MODULES.filter((m) => m.courseId === e.courseId);
    const quiz = db.quizzes.find((q) => q.moduleId === mods[0].id);
    if (!quiz) return;
    if (e.userId === "u3") {
      db.quizAttempts.push({ id: `qa${attId++}`, userId: e.userId, quizId: quiz.id, markah: 80, lulus: true, tarikh: "2026-09-12" });
      return;
    }
    const markah = pick([40, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100]);
    db.quizAttempts.push({
      id: `qa${attId++}`,
      userId: e.userId,
      quizId: quiz.id,
      markah,
      lulus: markah >= 60,
      tarikh: `2026-10-${String(3 + (idx % 25)).padStart(2, "0")}`,
    });
    // sesetengah peserta mencuba kuiz kedua
    if (idx % 4 === 0) {
      const quiz2 = db.quizzes.find((q) => q.moduleId === mods[1].id);
      if (quiz2) {
        db.quizAttempts.push({
          id: `qa${attId++}`, userId: e.userId, quizId: quiz2.id,
          markah: pick([50, 65, 70, 85]), lulus: false, tarikh: "2026-10-28",
        });
        const last = db.quizAttempts[db.quizAttempts.length - 1];
        last.lulus = last.markah >= 60;
      }
    }
  });

  // ---------- sessions ----------
  const lokasiBank = [
    "Bilik Latihan Al Amin, Kuala Lumpur",
    "Al Amin Hub, Shah Alam",
    "Zoom (atas talian)",
    "Pusat Latihan Al Amin, Johor Bahru",
  ];
  const sesiData = [
    ["s1", "c1", "2026-12-05", "09:00", "17:00", 30],
    ["s2", "c1", "2026-12-12", "09:00", "17:00", 30],
    ["s3", "c2", "2026-12-08", "09:00", "17:00", 25],
    ["s4", "c3", "2026-12-10", "14:00", "18:00", 20],
    ["s5", "c3", "2026-12-17", "09:00", "13:00", 20],
    ["s6", "c4", "2026-12-14", "09:00", "17:00", 20],
    ["s7", "c5", "2026-12-19", "09:00", "17:00", 15],
    ["s8", "c6", "2026-12-21", "09:00", "13:00", 40],
    ["s9", "c7", "2026-12-15", "09:00", "14:00", 30],
    ["s10", "c1", "2026-11-20", "09:00", "17:00", 30], // sesi lepas (dengan kehadiran)
  ];
  sesiData.forEach(([id, courseId, tarikh, mula, tamat, kapasiti], i) => {
    const course = db.courses.find((c) => c.id === courseId);
    db.sessions.push({
      id, courseId, trainerId: course.trainerId, tarikh, masaMula: mula, masaTamat: tamat,
      lokasi: lokasiBank[i % lokasiBank.length], kapasiti,
    });
  });

  // ---------- attendance (sesi lepas s10) ----------
  const pesertaC1 = db.enrollments.filter((e) => e.courseId === "c1");
  pesertaC1.forEach((e, i) => {
    db.attendance.push({
      id: `hd${i + 1}`,
      sessionId: "s10",
      userId: e.userId,
      status: ["hadir", "hadir", "lewat", "tidak hadir"][i % 4],
    });
  });

  // ---------- reviews ----------
  let revId = 1;
  for (const cid of kursusTerbit) {
    const enroll = db.enrollments.filter((e) => e.courseId === cid).slice(0, 4);
    enroll.forEach((e, i) => {
      db.reviews.push({
        id: `rv${revId++}`,
        courseId: cid,
        userId: e.userId,
        bintang: [5, 4, 4, 3, 5, 5][i % 6],
        komen: KOMEN_ULASAN[(Number(cid.slice(1)) + i) % KOMEN_ULASAN.length],
        tarikh: `2026-10-${String(10 + i).padStart(2, "0")}`,
      });
    });
  }

  // ---------- Contoh penyiapan penuh (untuk demo sijil) ----------
  // u4 (Nurul Aisyah) menyempurnakan kursus c6 sepenuhnya berserta kuiz lulus.
  let enrSijil = db.enrollments.find((e) => e.userId === "u4" && e.courseId === "c6");
  if (!enrSijil) {
    enrSijil = {
      id: `e${enrId++}`,
      userId: "u4",
      courseId: "c6",
      tarikhDaftar: "2026-08-02",
      kemajuanPeratus: 0,
      status: "aktif",
    };
    db.enrollments.push(enrSijil);
  }
  enrSijil.kemajuanPeratus = 100;
  enrSijil.status = "selesai";
  db.progress = db.progress.filter((p) => p.enrollmentId !== enrSijil.id);
  (lessonsByCourse["c6"] || []).forEach((l, i) => {
    db.progress.push({
      id: `pg${db.progress.length + 1}`,
      enrollmentId: enrSijil.id,
      lessonId: l.id,
      selesai: true,
      tarikhSelesai: `2026-11-${String(2 + (i % 20)).padStart(2, "0")}`,
    });
  });
  db.quizAttempts = db.quizAttempts.filter((a) => a.userId !== "u4");
  MODULES.filter((m) => m.courseId === "c6").forEach((m) => {
    const quiz = db.quizzes.find((q) => q.moduleId === m.id);
    if (quiz) {
      db.quizAttempts.push({
        id: `qa${attId++}`,
        userId: "u4",
        quizId: quiz.id,
        markah: pick([85, 90, 100]),
        lulus: true,
        tarikh: "2026-11-25",
      });
    }
  });

  return db;
}

module.exports = { buildSeed, KATA_LALUAN_DEMO };
