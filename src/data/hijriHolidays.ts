export interface HijriHoliday {
  month: number; // 1-12
  day: number;
  name: string;
  description: string;
  amalan?: string;
}

export const HIJRI_MONTHS_ID = [
  'Muharram',
  'Safar',
  'Rabiul Awal',
  'Rabiul Akhir',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rajab',
  'Sya’ban',
  'Ramadhan',
  'Syawal',
  'Dzulqa’dah',
  'Dzulhijjah',
];

export const HIJRI_HOLIDAYS: HijriHoliday[] = [
  {
    month: 1,
    day: 1,
    name: 'Tahun Baru Islam (1 Muharram)',
    description: 'Awal penanggalan kalender Hijriah yang menandai peristiwa hijrah Nabi Muhammad SAW dari Makkah ke Madinah.',
    amalan: 'Doa awal tahun, muhasabah diri, memperbanyak amal saleh.',
  },
  {
    month: 1,
    day: 9,
    name: 'Puasa Tasu’a',
    description: 'Hari ke-9 bulan Muharram, disunnahkan berpuasa menyertai puasa Asyura.',
    amalan: 'Puasa sunnah Tasu’a.',
  },
  {
    month: 1,
    day: 10,
    name: 'Hari Asyura',
    description: 'Hari ke-10 Muharram; puasa Asyura menghapus dosa setahun yang lalu (HR. Muslim).',
    amalan: 'Puasa sunnah Asyura, menyantuni anak yatim, memperluas nafkah keluarga.',
  },
  {
    month: 3,
    day: 12,
    name: 'Maulid Nabi Muhammad SAW',
    description: 'Peringatan hari kelahiran Rasulullah SAW pada 12 Rabiul Awal.',
    amalan: 'Memperbanyak sholawat, membaca sirah nabawiyah, dan meneladani akhlak beliau.',
  },
  {
    month: 7,
    day: 27,
    name: 'Isra Mi’raj Nabi Muhammad SAW',
    description: 'Peristiwa perjalanan malam Rasulullah SAW dan diterimanya perintah sholat lima waktu.',
    amalan: 'Menjaga kualitas sholat lima waktu dan memperbanyak doa.',
  },
  {
    month: 8,
    day: 15,
    name: 'Nisfu Sya’ban',
    description: 'Pertengahan bulan Sya’ban sebagai persiapan rohani menyambut bulan suci Ramadhan.',
    amalan: 'Memperbanyak istighfar, sholat malam, dan puasa sunnah Ayyamul Bidh.',
  },
  {
    month: 9,
    day: 1,
    name: 'Awal Ramadhan',
    description: 'Hari pertama kewajiban puasa Ramadhan bagi seluruh umat Islam.',
    amalan: 'Puasa Ramadhan, sholat Tarawih, tadarus Al-Qur’an.',
  },
  {
    month: 9,
    day: 17,
    name: 'Nuzulul Qur’an',
    description: 'Peringatan turunnya wahyu pertama Al-Qur’an kepada Nabi Muhammad SAW.',
    amalan: 'Memperbanyak tilawah, tadabbur, dan khatam Al-Qur’an.',
  },
  {
    month: 9,
    day: 21,
    name: '10 Malam Terakhir Ramadhan (Lailatul Qadar)',
    description: 'Malam-malam ganjil di sepuluh hari terakhir Ramadhan untuk mencari malam yang lebih baik dari seribu bulan.',
    amalan: 'I’tikaf, qiyamul lail, doa Lailatul Qadar.',
  },
  {
    month: 10,
    day: 1,
    name: 'Hari Raya Idul Fitri',
    description: 'Hari kemenangan setelah menunaikan ibadah puasa Ramadhan, diawali dengan sholat Id dan zakat fitrah.',
    amalan: 'Menunaikan zakat fitrah sebelum sholat Id, takbir, silaturahmi, lalu puasa Syawal 6 hari.',
  },
  {
    month: 12,
    day: 9,
    name: 'Hari Arafah',
    description: 'Puncak ibadah haji (wukuf di Arafah); puasa Arafah bagi yang tidak berhaji menghapus dosa setahun lalu dan setahun akan datang (HR. Muslim).',
    amalan: 'Puasa Arafah, memperbanyak dzikir dan doa.',
  },
  {
    month: 12,
    day: 10,
    name: 'Hari Raya Idul Adha',
    description: 'Hari raya kurban yang memperingati keteladanan Nabi Ibrahim AS dan Nabi Ismail AS.',
    amalan: 'Sholat Idul Adha, menyembelih hewan kurban, takbiran hingga hari Tasyrik (11–13 Dzulhijjah).',
  },
];
