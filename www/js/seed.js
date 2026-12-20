/* Data awal: contoh materi + soal (bisa dihapus / diganti lewat Setting) dan hadiah bawaan */
GP.seed = (() => {
  let n = 0;
  const q = (pre, pertanyaan, benar, ...salah) => ({ id: pre + '-' + String(++n).padStart(3, '0'), pertanyaan, benar, salah });

  function pkn() {
    n = 0; const p = 'pkn';
    return [
      q(p, 'Sila pertama Pancasila berbunyi?', 'Ketuhanan Yang Maha Esa', 'Kemanusiaan yang adil dan beradab', 'Persatuan Indonesia', 'Keadilan sosial bagi seluruh rakyat Indonesia'),
      q(p, 'Lambang sila ketiga Pancasila adalah?', 'Pohon beringin', 'Bintang', 'Rantai', 'Kepala banteng'),
      q(p, 'Hari Kemerdekaan Indonesia diperingati setiap tanggal?', '17 Agustus', '10 November', '28 Oktober', '2 Mei'),
      q(p, 'Siapa yang membacakan teks Proklamasi?', 'Ir. Soekarno', 'Ki Hajar Dewantara', 'R.A. Kartini', 'Pangeran Diponegoro'),
      q(p, 'Semboyan negara Indonesia adalah?', 'Bhinneka Tunggal Ika', 'Tut Wuri Handayani', 'Garuda Pancasila', 'Merah Putih'),
      q(p, 'Bendera Indonesia berwarna?', 'Merah di atas, putih di bawah', 'Putih di atas, merah di bawah', 'Merah, kuning, hijau', 'Biru dan putih'),
      q(p, 'Lagu kebangsaan Indonesia adalah?', 'Indonesia Raya', 'Garuda Pancasila', 'Halo-Halo Bandung', 'Maju Tak Gentar'),
      q(p, 'Sikap saling membantu dan bekerja sama disebut?', 'Gotong royong', 'Egois', 'Individualis', 'Acuh tak acuh'),
      q(p, 'Musyawarah dilakukan untuk?', 'Mencapai mufakat', 'Menang sendiri', 'Bertengkar', 'Menghindari masalah'),
      q(p, 'Salah satu kewajiban siswa di sekolah adalah?', 'Menaati tata tertib', 'Datang sesuka hati', 'Mencoret dinding', 'Mengejek teman'),
    ];
  }
  function ipa() {
    n = 0; const p = 'ipa';
    return [
      q(p, 'Planet yang paling dekat dengan Matahari adalah?', 'Merkurius', 'Venus', 'Bumi', 'Mars'),
      q(p, 'Hewan pemakan tumbuhan disebut?', 'Herbivora', 'Karnivora', 'Omnivora', 'Insektivora'),
      q(p, 'Proses tumbuhan membuat makanan sendiri disebut?', 'Fotosintesis', 'Respirasi', 'Penguapan', 'Pembekuan'),
      q(p, 'Air yang membeku akan berubah wujud menjadi?', 'Padat', 'Cair', 'Gas', 'Uap'),
      q(p, 'Alat pernapasan manusia adalah?', 'Paru-paru', 'Jantung', 'Lambung', 'Ginjal'),
      q(p, 'Sumber energi terbesar di bumi adalah?', 'Matahari', 'Bulan', 'Angin', 'Batu bara'),
      q(p, 'Gas yang kita hirup untuk bernapas adalah?', 'Oksigen', 'Karbon dioksida', 'Nitrogen', 'Hidrogen'),
      q(p, 'Jumlah panca indra manusia adalah?', '5', '4', '6', '3'),
      q(p, 'Hewan yang berkembang biak dengan bertelur adalah?', 'Ayam', 'Kucing', 'Sapi', 'Kambing'),
      q(p, 'Perubahan air menjadi uap disebut?', 'Menguap', 'Membeku', 'Mencair', 'Mengembun'),
    ];
  }
  function mtk() {
    n = 0; const p = 'mtk';
    return [
      q(p, '7 × 8 = ...', '56', '54', '48', '64'),
      q(p, '125 + 75 = ...', '200', '190', '210', '180'),
      q(p, '100 − 37 = ...', '63', '67', '73', '53'),
      q(p, '1/2 + 1/4 = ...', '3/4', '2/6', '1/6', '1'),
      q(p, 'Bangun datar yang keempat sisinya sama panjang dan memiliki empat sudut siku-siku adalah?', 'Persegi', 'Segitiga', 'Lingkaran', 'Trapesium'),
      q(p, '144 : 12 = ...', '12', '14', '11', '10'),
      q(p, 'Persegi panjang memiliki berapa sudut siku-siku?', '4', '3', '5', '2'),
      q(p, '15 × 4 = ...', '60', '50', '45', '64'),
      q(p, 'Setengah dari 90 adalah?', '45', '40', '35', '50'),
      q(p, '1 jam sama dengan berapa menit?', '60', '100', '30', '24'),
    ];
  }
  function bindo() {
    n = 0; const p = 'bin';
    return [
      q(p, 'Lawan kata (antonim) dari "besar" adalah?', 'Kecil', 'Tinggi', 'Panjang', 'Luas'),
      q(p, 'Kata baku yang benar adalah?', 'Apotek', 'Apotik', 'Appotek', 'Apotex'),
      q(p, 'Persamaan kata (sinonim) dari "cantik" adalah?', 'Indah', 'Buruk', 'Jelek', 'Kusam'),
      q(p, 'Huruf kapital digunakan pada awal?', 'Kalimat', 'Tengah kata', 'Akhir kalimat', 'Setiap kata'),
      q(p, 'Tanda baca yang dipakai di akhir kalimat tanya adalah?', 'Tanda tanya (?)', 'Titik (.)', 'Seru (!)', 'Koma (,)'),
      q(p, 'Manakah yang termasuk kata benda?', 'Meja', 'Berlari', 'Cantik', 'Cepat'),
      q(p, 'Manakah yang termasuk kata kerja?', 'Menulis', 'Buku', 'Merah', 'Besar'),
      q(p, 'Antonim dari kata "rajin" adalah?', 'Malas', 'Giat', 'Tekun', 'Ulet'),
      q(p, 'Cerita rakyat Malin Kundang berasal dari daerah?', 'Sumatera Barat', 'Jawa Barat', 'Bali', 'Papua'),
      q(p, 'Sinonim dari kata "pandai" adalah?', 'Pintar', 'Bodoh', 'Malas', 'Lambat'),
    ];
  }
  function bing() {
    n = 0; const p = 'eng';
    return [
      q(p, '"Apple" artinya?', 'Apel', 'Jeruk', 'Pisang', 'Anggur'),
      q(p, '"Cat" artinya?', 'Kucing', 'Anjing', 'Burung', 'Ikan'),
      q(p, '"Red" artinya?', 'Merah', 'Biru', 'Hijau', 'Kuning'),
      q(p, '"Book" artinya?', 'Buku', 'Pensil', 'Meja', 'Tas'),
      q(p, 'Jawaban yang tepat untuk "How are you?" adalah?', "I'm fine, thank you", 'Good night', 'See you', 'Excuse me'),
      q(p, '"Five" adalah angka?', '5', '4', '6', '3'),
      q(p, '"Water" artinya?', 'Air', 'Api', 'Angin', 'Tanah'),
      q(p, '"Good morning" artinya?', 'Selamat pagi', 'Selamat malam', 'Selamat siang', 'Selamat tinggal'),
      q(p, '"School" artinya?', 'Sekolah', 'Rumah', 'Pasar', 'Kantor'),
      q(p, '"Thank you" artinya?', 'Terima kasih', 'Maaf', 'Tolong', 'Permisi'),
    ];
  }

  function create() {
    const mk = (nama, emoji, soal) => ({
      id: 'm-' + nama.toLowerCase().replace(/[^a-z0-9]+/g, '-'), nama, emoji, url: '', soal, sumber: 'contoh',
      jumlahSoal: 10, waktu: 30, minPersen: 70, updated: Date.now(),
    });
    return {
      materi: [
        mk('PKN', '🦅', pkn()),
        mk('IPA', '🧪', ipa()),
        mk('Matematika', '🧮', mtk()),
        mk('Bahasa Indonesia', '📖', bindo()),
        mk('Bahasa Inggris', '🔤', bing()),
      ],
      hadiah: [
        { id: 'h-zonk', nama: 'Zonk, coba lagi!', emoji: '😅', bobot: 40, stok: null, zonk: true, aktif: true },
        { id: 'h-stiker', nama: 'Stiker Bintang', emoji: '⭐', bobot: 30, stok: null, zonk: false, aktif: true },
        { id: 'h-eskrim', nama: 'Es Krim', emoji: '🍦', bobot: 20, stok: null, zonk: false, aktif: true },
        { id: 'h-jajan', nama: 'Jajan Rp10.000', emoji: '💰', bobot: 8, stok: null, zonk: false, aktif: true },
        { id: 'h-spesial', nama: 'Hadiah Spesial', emoji: '🎁', bobot: 2, stok: null, zonk: false, aktif: true },
      ],
    };
  }

  return { create };
})();
