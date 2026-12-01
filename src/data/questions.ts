import { ScienceQuestion } from '../types/game';

export const SCIENCE_QUESTIONS: ScienceQuestion[] = [
  // ===== SISTEM ORGAN MANUSIA =====
  {
    id: 'org-1',
    topic: 'Sistem Organ Manusia',
    difficulty: 1,
    question: 'Organ utama yang berfungsi memompa darah ke seluruh tubuh manusia adalah...',
    options: ['Paru-paru', 'Jantung', 'Ginjal', 'Hati'],
    correctIndex: 1,
    explanation: 'Jantung adalah organ berotot yang memompa darah kaya oksigen ke seluruh tubuh dan darah kaya CO₂ ke paru-paru.',
  },
  {
    id: 'org-2',
    topic: 'Sistem Organ Manusia',
    difficulty: 2,
    question: 'Organ ekskresi yang bertugas menyaring darah dan menghasilkan urine adalah...',
    options: ['Ginjal', 'Lambung', 'Pankreas', 'Limpa'],
    correctIndex: 0,
    explanation: 'Ginjal menyaring zat sisa metabolisme dari darah melalui unit nefron hingga membentuk urine.',
  },
  {
    id: 'org-3',
    topic: 'Sistem Organ Manusia',
    difficulty: 3,
    question: 'Bagian sistem peredaran darah yang membawa darah keluar dari jantung menuju seluruh tubuh disebut...',
    options: ['Vena pulmonalis', 'Arteri (Aorta)', 'Kapiler limfa', 'Vena cava'],
    correctIndex: 1,
    explanation: 'Arteri (terutama aorta) membawa darah kaya oksigen keluar dari bilik kiri jantung ke seluruh tubuh.',
  },
  {
    id: 'org-4',
    topic: 'Sistem Organ Manusia',
    difficulty: 4,
    question: 'Urutan organisasi kehidupan pada manusia dari tingkat terkecil ke terbesar yang benar adalah...',
    options: [
      'Jaringan -> Sel -> Organ -> Sistem Organ',
      'Sel -> Jaringan -> Organ -> Sistem Organ',
      'Organ -> Sel -> Jaringan -> Sistem Organ',
      'Sel -> Organ -> Jaringan -> Sistem Organ',
    ],
    correctIndex: 1,
    explanation: 'Unit terkecil kehidupan adalah sel; kumpulan sel sejenis membentuk jaringan, jaringan membentuk organ, dan organ bekerja sama menjadi sistem organ.',
  },

  // ===== SISTEM PERNAPASAN =====
  {
    id: 'nap-1',
    topic: 'Sistem Pernapasan',
    difficulty: 1,
    question: 'Tempat terjadinya pertukaran gas oksigen (O₂) dan karbon dioksida (CO₂) di dalam paru-paru adalah...',
    options: ['Trakea', 'Bronkus', 'Alveolus', 'Faring'],
    correctIndex: 2,
    explanation: 'Alveolus memiliki dinding sangat tipis dan dikelilingi pembuluh kapiler sehingga pertukaran O₂ dan CO₂ berlangsung secara difusi.',
  },
  {
    id: 'nap-2',
    topic: 'Sistem Pernapasan',
    difficulty: 2,
    question: 'Pada pernapasan perut, saat kita menarik napas (inspirasi), otot diafragma akan...',
    options: [
      'Relaksasi dan melengkung ke atas',
      'Berkontraksi dan mendatar',
      'Menyempit dan berhenti bergerak',
      'Mengembang ke arah luar rongga dada',
    ],
    correctIndex: 1,
    explanation: 'Saat inspirasi pernapasan perut, otot diafragma berkontraksi sehingga posisinya mendatar, volume rongga dada membesar, dan udara masuk.',
  },
  {
    id: 'nap-3',
    topic: 'Sistem Pernapasan',
    difficulty: 3,
    question: 'Katup pangkal tenggorokan yang menutup saluran pernapasan saat kita menelan makanan disebut...',
    options: ['Epiglotis', 'Laring', 'Pleura', 'Bronkiolus'],
    correctIndex: 0,
    explanation: 'Epiglotis mencegah makanan atau minuman masuk ke dalam saluran napas (trakea) saat proses menelan berlangsung.',
  },
  {
    id: 'nap-4',
    topic: 'Sistem Pernapasan',
    difficulty: 4,
    question: 'Gangguan pernapasan akibat penyempitan saluran napas yang dipicu alergi debu atau udara dingin disebut...',
    options: ['Asma', 'Pneumonia', 'TBC', 'Emfisema'],
    correctIndex: 0,
    explanation: 'Asma ditandai oleh penyempitan bronkiolus akibat reaksi alergi atau iritasi, menyebabkan napas terasa sesak dan berbunyi.',
  },

  // ===== SISTEM PENCERNAAN =====
  {
    id: 'cer-1',
    topic: 'Sistem Pencernaan',
    difficulty: 1,
    question: 'Enzim ptialin (amilase) di dalam rongga mulut berfungsi mengubah amilum (zat tepung) menjadi...',
    options: ['Asam amino', 'Asam lemak', 'Maltosa (gula sederhana)', 'Vitamin'],
    correctIndex: 2,
    explanation: 'Air liur mengandung enzim amilase/ptialin yang memecah amilum menjadi gula sederhana seperti maltosa.',
  },
  {
    id: 'cer-2',
    topic: 'Sistem Pencernaan',
    difficulty: 2,
    question: 'Asam klorida (HCl) yang dihasilkan oleh dinding lambung memiliki fungsi penting untuk...',
    options: [
      'Menyerap sari-sari makanan',
      'Membunuh kuman penyakit yang masuk bersama makanan',
      'Mengubah lemak menjadi gliserol',
      'Membentuk feses di usus besar',
    ],
    correctIndex: 1,
    explanation: 'HCl menciptakan suasana asam di lambung untuk membunuh bakteri/kuman serta mengaktifkan pepsinogen menjadi pepsin.',
  },
  {
    id: 'cer-3',
    topic: 'Sistem Pencernaan',
    difficulty: 2,
    question: 'Penyerapan sari-sari makanan ke dalam aliran darah paling banyak terjadi di organ...',
    options: ['Kerongkongan', 'Lambung', 'Usus halus', 'Usus besar'],
    correctIndex: 2,
    explanation: 'Usus halus memiliki jonjot usus (vili) yang memperluas bidang penyerapan sari makanan ke kapiler darah.',
  },
  {
    id: 'cer-4',
    topic: 'Sistem Pencernaan',
    difficulty: 3,
    question: 'Gerakan meremas-remas yang dilakukan otot kerongkongan untuk mendorong makanan menuju lambung disebut gerak...',
    options: ['Peristaltik', 'Taktis', 'Refleks', 'Osmotik'],
    correctIndex: 0,
    explanation: 'Gerak peristaltik adalah kontraksi berirama otot polos dinding saluran pencernaan yang mendorong bolus makanan ke lambung.',
  },

  // ===== LISTRIK DAN MAGNET =====
  {
    id: 'lis-1',
    topic: 'Listrik dan Magnet',
    difficulty: 2,
    question: 'Jika dua kutub magnet yang sejenis (misalnya Utara dan Utara) didekatkan, maka keduanya akan...',
    options: ['Tarik-menarik kuat', 'Tolak-menolak', 'Tidak bereaksi', 'Menghasilkan cahaya'],
    correctIndex: 1,
    explanation: 'Sifat dasar magnet: kutub sejenis (U-U atau S-S) saling tolak-menolak, sedangkan kutub berlawanan (U-S) saling tarik-menarik.',
  },
  {
    id: 'lis-2',
    topic: 'Listrik dan Magnet',
    difficulty: 3,
    question: 'Sebuah rangkaian listrik memiliki tegangan 12 Volt dan hambatan 4 Ohm. Menurut Hukum Ohm, kuat arusnya adalah...',
    options: ['2 Ampere', '3 Ampere', '8 Ampere', '48 Ampere'],
    correctIndex: 1,
    explanation: 'Hukum Ohm: I = V / R = 12 Volt / 4 Ohm = 3 Ampere.',
  },
  {
    id: 'lis-3',
    topic: 'Listrik dan Magnet',
    difficulty: 4,
    question: 'Pada rangkaian paralel, jika salah satu lampu padam atau putus, maka lampu lainnya akan...',
    options: [
      'Ikut padam seluruhnya',
      'Tetap menyala normal',
      'Meledak seketika',
      'Menyala lalu mati dalam 2 detik',
    ],
    correctIndex: 1,
    explanation: 'Rangkaian paralel memiliki cabang arus masing-masing sehingga putusnya satu cabang tidak memutus aliran listrik pada cabang lain.',
  },
  {
    id: 'lis-4',
    topic: 'Listrik dan Magnet',
    difficulty: 4,
    question: 'Cara membuat elektromagnet agar medan magnetnya semakin kuat adalah dengan...',
    options: [
      'Mengurangi jumlah lilitan kawat',
      'Menambah jumlah lilitan dan memperbesar arus listrik',
      'Mengganti inti besi dengan plastik',
      'Memutus sumber tegangan baterai',
    ],
    correctIndex: 1,
    explanation: 'Kekuatan elektromagnet berbanding lurus dengan jumlah lilitan kawat, besar kuat arus listrik, dan penggunaan inti besi lunak.',
  },
  {
    id: 'lis-5',
    topic: 'Listrik dan Magnet',
    difficulty: 5,
    question: 'Alat yang berfungsi menaikkan atau menurunkan tegangan listrik bolak-balik (AC) berdasarkan induksi elektromagnetik adalah...',
    options: ['Resistor', 'Transformator (Trafo)', 'Kapasitor', 'Amperemeter'],
    correctIndex: 1,
    explanation: 'Transformator (step-up dan step-down) bekerja berdasarkan induksi elektromagnetik antara kumparan primer dan sekunder.',
  },

  // ===== ENERGI DAN PERUBAHAN ENERGI =====
  {
    id: 'en-1',
    topic: 'Energi dan Perubahan Energi',
    difficulty: 1,
    question: 'Panel surya pada robot ramah lingkungan mengubah energi cahaya matahari secara langsung menjadi energi...',
    options: ['Energi bunyi', 'Energi listrik', 'Energi nuklir', 'Energi pegas'],
    correctIndex: 1,
    explanation: 'Sel fotovoltaik pada panel surya menangkap foton cahaya matahari dan mengubahnya menjadi arus listrik searah.',
  },
  {
    id: 'en-2',
    topic: 'Energi dan Perubahan Energi',
    difficulty: 1,
    question: 'Energi yang dimiliki oleh robot yang sedang melaju kencang di lintasan balap disebut energi...',
    options: ['Energi potensial pegas', 'Energi kinetik', 'Energi kimia', 'Energi nuklir'],
    correctIndex: 1,
    explanation: 'Setiap benda yang bergerak memiliki energi kinetik dengan rumus Ek = 1/2 × m × v².',
  },
  {
    id: 'en-3',
    topic: 'Energi dan Perubahan Energi',
    difficulty: 2,
    question: 'Manakah yang termasuk sumber energi terbarukan (dapat diperbarui secara alami)?',
    options: ['Batu bara', 'Minyak bumi', 'Energi angin & matahari', 'Gas alam fosil'],
    correctIndex: 2,
    explanation: 'Angin, matahari, air, dan panas bumi adalah sumber energi terbarukan yang tidak habis dipakai dan rendah emisi karbon.',
  },
  {
    id: 'en-4',
    topic: 'Energi dan Perubahan Energi',
    difficulty: 3,
    question: 'Sebuah benda bermassa 2 kg berada di ketinggian 5 meter (g = 10 m/s²). Energi potensial gravitasinya adalah...',
    options: ['10 Joule', '25 Joule', '100 Joule', '200 Joule'],
    correctIndex: 2,
    explanation: 'Rumus energi potensial gravitasi: Ep = m × g × h = 2 × 10 × 5 = 100 Joule.',
  },
  {
    id: 'en-5',
    topic: 'Energi dan Perubahan Energi',
    difficulty: 4,
    question: 'Bunyi Hukum Kekekalan Energi menyatakan bahwa energi...',
    options: [
      'Dapat diciptakan dari ruang hampa',
      'Akan musnah ketika dipakai terus-menerus',
      'Tidak dapat diciptakan atau dimusnahkan, hanya berubah bentuk',
      'Selalu berkurang setiap kali berpindah tempat',
    ],
    correctIndex: 2,
    explanation: 'Hukum Kekekalan Energi menyatakan jumlah total energi selalu tetap; energi hanya bertransformasi dari satu bentuk ke bentuk lain.',
  },

  // ===== EKOSISTEM =====
  {
    id: 'eko-1',
    topic: 'Ekosistem',
    difficulty: 1,
    question: 'Dalam sebuah ekosistem hutan, tumbuhan hijau berperan sebagai...',
    options: ['Produsen', 'Konsumen tingkat I', 'Pengurai (Dekomposer)', 'Predator puncak'],
    correctIndex: 0,
    explanation: 'Tumbuhan hijau bersifat autotrof karena mampu membuat makanannya sendiri melalui fotosintesis, sehingga disebut produsen.',
  },
  {
    id: 'eko-2',
    topic: 'Ekosistem',
    difficulty: 1,
    question: 'Manakah di bawah ini yang termasuk komponen abiotik (benda tak hidup) dalam ekosistem?',
    options: ['Jamur dan bakteri', 'Cahaya matahari, air, dan tanah', 'Burung dan serangga', 'Pohon bakau dan terumbu karang'],
    correctIndex: 1,
    explanation: 'Komponen abiotik meliputi faktor fisik dan kimia tak hidup seperti cahaya matahari, suhu, air, udara, dan mineral tanah.',
  },
  {
    id: 'eko-3',
    topic: 'Ekosistem',
    difficulty: 2,
    question: 'Hubungan simbiosis antara lebah yang mendapat nektar dan bunga yang terbantu penyerbukannya disebut...',
    options: ['Parasitisme', 'Komensalisme', 'Mutualisme', 'Kompetisi'],
    correctIndex: 2,
    explanation: 'Simbiosis mutualisme adalah interaksi antara dua makhluk hidup yang saling menguntungkan kedua belah pihak.',
  },
  {
    id: 'eko-4',
    topic: 'Ekosistem',
    difficulty: 3,
    question: 'Bakteri dan jamur yang menguraikan sisa makhluk hidup mati menjadi unsur hara tanah berperan sebagai...',
    options: ['Produsen', 'Dekomposer (Pengurai)', 'Herbivora', 'Karnivora'],
    correctIndex: 1,
    explanation: 'Dekomposer menguraikan bahan organik mati menjadi zat anorganik sederhana yang kembali menyuburkan tanah bagi tumbuhan.',
  },

  // ===== PENCEMARAN LINGKUNGAN =====
  {
    id: 'cem-1',
    topic: 'Pencemaran Lingkungan',
    difficulty: 2,
    question: 'Sampah plastik di laut sangat berbahaya bagi ekosistem karena sifatnya yang...',
    options: [
      'Mudah larut dalam air laut',
      'Sangat sulit terurai secara alami (non-biodegradable)',
      'Menjadi pupuk bagi terumbu karang',
      'Mengeluarkan oksigen berlebih',
    ],
    correctIndex: 1,
    explanation: 'Plastik membutuhkan ratusan tahun untuk terurai dan dapat pecah menjadi mikroplastik yang tertelan ikan dan biota laut.',
  },
  {
    id: 'cem-2',
    topic: 'Pencemaran Lingkungan',
    difficulty: 3,
    question: 'Pertumbuhan alga (ganggang) secara berlebihan di danau akibat limpasan pupuk pertanian disebut...',
    options: ['Eutrofikasi', 'Reboisasi', 'Kondensasi', 'Sublimasi'],
    correctIndex: 0,
    explanation: 'Eutrofikasi (blooming algae) menutupi permukaan air, menghalangi sinar matahari, dan menurunkan kadar oksigen terlarut sehingga ikan mati.',
  },
  {
    id: 'cem-3',
    topic: 'Pencemaran Lingkungan',
    difficulty: 3,
    question: 'Prinsip pengelolaan sampah 3R yang benar untuk mengurangi pencemaran adalah...',
    options: [
      'Run, Rest, Repeat',
      'Reduce, Reuse, Recycle',
      'Read, Record, Review',
      'Remove, Replace, Rebuild',
    ],
    correctIndex: 1,
    explanation: 'Reduce (mengurangi pemakaian), Reuse (menggunakan kembali), dan Recycle (mendaur ulang) efektif menekan volume limbah.',
  },
  {
    id: 'cem-4',
    topic: 'Pencemaran Lingkungan',
    difficulty: 4,
    question: 'Gas beracun tidak berwarna dan tidak berbau dari pembakaran tidak sempurna kendaraan bermotor yang mengikat hemoglobin darah adalah...',
    options: ['Oksigen (O₂)', 'Karbon monoksida (CO)', 'Nitrogen (N₂)', 'Helium (He)'],
    correctIndex: 1,
    explanation: 'Karbon monoksida (CO) memiliki daya ikat jauh lebih tinggi terhadap hemoglobin dibanding O₂, sehingga menghambat suplai oksigen ke sel tubuh.',
  },

  // ===== PERUBAHAN IKLIM =====
  {
    id: 'ikl-1',
    topic: 'Perubahan Iklim',
    difficulty: 2,
    question: 'Gas rumah kaca utama yang meningkat drastis akibat pembakaran bahan bakar fosil dan penggundulan hutan adalah...',
    options: ['Oksigen (O₂)', 'Karbon dioksida (CO₂)', 'Argon (Ar)', 'Neon (Ne)'],
    correctIndex: 1,
    explanation: 'Karbon dioksida (CO₂) memerangkap panas radiasi inframerah di atmosfer bumi sehingga memicu pemanasan global.',
  },
  {
    id: 'ikl-2',
    topic: 'Perubahan Iklim',
    difficulty: 3,
    question: 'Salah satu dampak langsung pemanasan global terhadap wilayah pesisir di seluruh dunia adalah...',
    options: [
      'Menurunnya permukaan air laut',
      'Mencairnya es kutub dan naiknya permukaan air laut',
      'Membekunya seluruh samudra tropis',
      'Hilangnya gaya gravitasi bumi',
    ],
    correctIndex: 1,
    explanation: 'Kenaikan suhu rata-rata global mencairkan gletser dan lapisan es kutub serta memicu pemuaian termal air laut.',
  },
  {
    id: 'ikl-3',
    topic: 'Perubahan Iklim',
    difficulty: 4,
    question: 'Lapisan di atmosfer bumi yang berfungsi menyerap sebagian besar radiasi ultraviolet (UV) berbahaya dari matahari adalah...',
    options: ['Lapisan ozon (O₃)', 'Lapisan karbon', 'Lapisan metana', 'Lapisan litosfer'],
    correctIndex: 0,
    explanation: 'Lapisan ozon (O₃) di stratosfer melindungi makhluk hidup dari radiasi UV-B dan UV-C berlebih.',
  },
  {
    id: 'ikl-4',
    topic: 'Perubahan Iklim',
    difficulty: 5,
    question: 'Tindakan nyata yang paling efektif membantu menyerap emisi CO₂ di atmosfer secara alami adalah...',
    options: [
      'Membakar sampah plastik di halaman',
      'Reboisasi dan menjaga kelestarian hutan mangrove',
      'Menggunakan kendaraan berbahan bakar batu bara',
      'Menyalakan AC ruangan sepanjang hari',
    ],
    correctIndex: 1,
    explanation: 'Hutan daratan dan ekosistem mangrove merupakan penyerap karbon (carbon sink) alami terbesar melalui proses fotosintesis.',
  },

  // ===== TATA SURYA =====
  {
    id: 'tat-1',
    topic: 'Tata Surya',
    difficulty: 2,
    question: 'Planet terbesar di dalam Tata Surya kita yang memiliki Bintik Merah Raksasa adalah...',
    options: ['Mars', 'Saturnus', 'Jupiter', 'Neptunus'],
    correctIndex: 2,
    explanation: 'Jupiter adalah planet gas raksasa terbesar di Tata Surya dengan badai raksasa abadi yang disebut Great Red Spot.',
  },
  {
    id: 'tat-2',
    topic: 'Tata Surya',
    difficulty: 3,
    question: 'Pergantian siang dan malam di Bumi terjadi sebagai akibat langsung dari peristiwa...',
    options: [
      'Revolusi Bumi mengelilingi Matahari',
      'Rotasi Bumi pada porosnya',
      'Revolusi Bulan mengelilingi Bumi',
      'Gerhana Matahari total',
    ],
    correctIndex: 1,
    explanation: 'Bumi berotasi pada porosnya setiap sekitar 24 jam sehingga bagian Bumi bergantian menghadap dan membelakangi Matahari.',
  },
  {
    id: 'tat-3',
    topic: 'Tata Surya',
    difficulty: 4,
    question: 'Planet yang dijuluki "Planet Merah" karena permukaan tanahnya kaya akan oksida besi adalah...',
    options: ['Venus', 'Merkurius', 'Mars', 'Uranus'],
    correctIndex: 2,
    explanation: 'Mars tampak berwarna kemerahan akibat kandungan besi oksida (karat) yang melimpah pada debu dan batuan permukaannya.',
  },
  {
    id: 'tat-4',
    topic: 'Tata Surya',
    difficulty: 5,
    question: 'Gerhana Matahari terjadi ketika posisi benda langit berada pada satu garis lurus dengan urutan...',
    options: [
      'Matahari — Bumi — Bulan',
      'Matahari — Bulan — Bumi',
      'Bumi — Matahari — Bulan',
      'Bulan — Matahari — Mars',
    ],
    correctIndex: 1,
    explanation: 'Saat Gerhana Matahari, Bulan berada di antara Matahari dan Bumi sehingga bayangan Bulan jatuh ke permukaan Bumi.',
  },
  {
    id: 'tat-5',
    topic: 'Tata Surya',
    difficulty: 5,
    question: 'Sabuk asteroid utama di Tata Surya terletak di antara orbit dua planet, yaitu...',
    options: [
      'Merkurius dan Venus',
      'Bumi dan Mars',
      'Mars dan Jupiter',
      'Saturnus dan Uranus',
    ],
    correctIndex: 2,
    explanation: 'Sabuk asteroid utama memisahkan kelompok planet dalam (terestrial) dan planet luar (raksasa gas) antara Mars dan Jupiter.',
  },

  // ===== TEKNOLOGI RAMAH LINGKUNGAN =====
  {
    id: 'tek-1',
    topic: 'Teknologi Ramah Lingkungan',
    difficulty: 1,
    question: 'Kendaraan listrik dinilai lebih ramah lingkungan dibandingkan kendaraan bensin karena...',
    options: [
      'Tidak menghasilkan emisi gas buang dari knalpot saat melaju',
      'Menggunakan bahan bakar batu bara cair',
      'Menghasilkan suara mesin yang lebih bising',
      'Memerlukan oli mesin dua kali lebih banyak',
    ],
    correctIndex: 0,
    explanation: 'Motor listrik bekerja tanpa pembakaran fosil di dalam mesin sehingga menghasilkan nol emisi knalpot (zero tailpipe emission).',
  },
  {
    id: 'tek-2',
    topic: 'Teknologi Ramah Lingkungan',
    difficulty: 2,
    question: 'Teknologi pengolahan kotoran ternak dan limbah organik menjadi bahan bakar gas metana untuk memasak disebut...',
    options: ['Biogas', 'Batu bara sintetis', 'Solar panel', 'Geotermal'],
    correctIndex: 0,
    explanation: 'Biogas dihasilkan dari fermentasi anaerobik bahan organik oleh bakteri metanogen, sekaligus mengurangi limbah peternakan.',
  },
  {
    id: 'tek-3',
    topic: 'Teknologi Ramah Lingkungan',
    difficulty: 3,
    question: 'Pembangkit Listrik Tenaga Panas Bumi (PLTP / Geotermal) memanfaatkan sumber energi yang berasal dari...',
    options: [
      'Pasang surut gelombang laut',
      'Uap panas dari dalam lapisan kerak bumi',
      'Angin di puncak gedung bertingkat',
      'Cahaya bulan di malam hari',
    ],
    correctIndex: 1,
    explanation: 'PLTP memanfaatkan panas alami dari dalam bumi (reservoir geotermal) untuk menghasilkan uap pemutar turbin generator.',
  },
  {
    id: 'tek-4',
    topic: 'Teknologi Ramah Lingkungan',
    difficulty: 4,
    question: 'Teknologi lubang resapan vertikal yang diisi sampah organik untuk mencegah banjir dan menyuburkan tanah disebut...',
    options: ['Biopori', 'Inkubator', 'Turbin uap', 'Ekskavator'],
    correctIndex: 0,
    explanation: 'Lubang resapan biopori mempercepat penyerapan air hujan ke dalam tanah sekaligus mengubah sampah organik menjadi kompos.',
  },
  {
    id: 'tek-5',
    topic: 'Teknologi Ramah Lingkungan',
    difficulty: 5,
    question: 'Sel bahan bakar hidrogen (Hydrogen Fuel Cell) menghasilkan energi listrik dan produk sampingan yang sangat bersih berupa...',
    options: ['Asap sulfur pekat', 'Uap air (H₂O)', 'Gas karbon monoksida', 'Debu timbal'],
    correctIndex: 1,
    explanation: 'Reaksi elektrokimia antara hidrogen (H₂) dan oksigen (O₂) di dalam fuel cell menghasilkan listrik serta produk samping berupa air murni (H₂O).',
  },
];

export function pickScienceQuestion(
  levelId: number,
  levelTopics: string[],
  usedIds: Set<string>,
  isBoss: boolean
): ScienceQuestion {
  const targetMinDiff = isBoss ? Math.min(5, levelId + 1) : Math.max(1, levelId - 1);
  const targetMaxDiff = Math.min(5, levelId + (isBoss ? 1 : 0));

  // Prefer unused questions matching level topics & difficulty
  let pool = SCIENCE_QUESTIONS.filter(
    (q) =>
      !usedIds.has(q.id) &&
      levelTopics.includes(q.topic) &&
      q.difficulty >= targetMinDiff &&
      q.difficulty <= targetMaxDiff
  );

  // Relax difficulty constraint if needed
  if (pool.length === 0) {
    pool = SCIENCE_QUESTIONS.filter((q) => !usedIds.has(q.id) && levelTopics.includes(q.topic));
  }

  // Relax topic constraint if needed
  if (pool.length === 0) {
    pool = SCIENCE_QUESTIONS.filter((q) => !usedIds.has(q.id));
  }

  // Fallback to full pool if all questions have been seen
  if (pool.length === 0) {
    pool = SCIENCE_QUESTIONS;
  }

  return pool[Math.floor(Math.random() * pool.length)];
}
