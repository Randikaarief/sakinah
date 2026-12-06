import type { PanduanGuide } from '../types/ibadah';

export const PANDUAN_GUIDES: PanduanGuide[] = [
  {
    id: 'wudhu-lengkap',
    category: 'wudhu',
    title: 'Tata Cara Wudhu Lengkap',
    subtitle: 'Bersuci sebelum sholat sesuai tuntunan Rasulullah SAW',
    summary:
      'Panduan langkah demi langkah berwudhu mulai dari niat, membasuh anggota wajib dan sunnah, hingga doa setelah wudhu.',
    estimatedMinutes: 5,
    sources: ['QS. Al-Ma’idah: 6', 'HR. Bukhari No. 159 & Muslim No. 226'],
    steps: [
      {
        stepNumber: 1,
        title: 'Niat dan Membaca Basmalah',
        description:
          'Berniat di dalam hati untuk menghilangkan hadas kecil karena Allah Ta’ala, kemudian membaca Basmalah sambil mencuci kedua telapak tangan hingga pergelangan sebanyak 3 kali.',
        arabic: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ • نَوَيْتُ الْوُضُوءَ لِرَفْعِ الْحَدَثِ الْأَصْغَرِ فَرْضًا لِلَّهِ تَعَالَى',
        latin: 'Bismillāhir-rahmānir-rahīm • Nawaitul-wudhū’a liraf‘il-hadatsil-ashghari fardhan lillāhi ta‘ālā',
        translation:
          'Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang • Saya niat berwudhu untuk menghilangkan hadas kecil fardhu karena Allah Ta’ala.',
        note: 'Niat cukup di dalam hati; melafalkan niat membantu memantapkan hati.',
      },
      {
        stepNumber: 2,
        title: 'Berkumur dan Istinsyaq (Menghirup Air ke Hidung)',
        description:
          'Berkumur (madhmadhah) dan menghirup air ke hidung lalu mengeluarkannya (istinsyaq & istintsar) sebanyak 3 kali dengan telapak tangan kanan.',
        note: 'Sunnah dilakukan dengan bersungguh-sungguh kecuali saat sedang berpuasa.',
      },
      {
        stepNumber: 3,
        title: 'Membasuh Wajah (Rukun)',
        description:
          'Membasuh seluruh wajah dari batas tumbuhnya rambut kepala hingga bawah dagu, dan dari telinga kanan hingga telinga kiri sebanyak 3 kali.',
        note: 'Merupakan rukun wudhu yang wajib merata ke seluruh permukaan wajah.',
      },
      {
        stepNumber: 4,
        title: 'Membasuh Kedua Tangan Hingga Siku (Rukun)',
        description:
          'Membasuh tangan kanan dari ujung jari hingga melewati siku sebanyak 3 kali, lalu dilanjutkan tangan kiri hingga melewati siku sebanyak 3 kali.',
        note: 'Pastikan sela-sela jari dan bagian di balik cincin atau jam tangan terkena air.',
      },
      {
        stepNumber: 5,
        title: 'Mengusap Sebagian/Seluruh Kepala dan Telinga (Rukun)',
        description:
          'Mengusap kepala dengan tangan yang basah dari bagian depan ke belakang lalu kembali ke depan (1 kali), dilanjutkan mengusap bagian dalam dan luar kedua telinga dengan jari telunjuk dan ibu jari.',
      },
      {
        stepNumber: 6,
        title: 'Membasuh Kedua Kaki Hingga Mata Kaki (Rukun)',
        description:
          'Membasuh kaki kanan hingga melewati kedua mata kaki sebanyak 3 kali sambil menyela-nyela jari kaki dengan jari kelingking, lalu lakukan yang sama pada kaki kiri.',
      },
      {
        stepNumber: 7,
        title: 'Tertib dan Membaca Doa Setelah Wudhu',
        description:
          'Menjalankan urutan di atas secara berurutan (tertib), lalu menghadap kiblat dan membaca doa setelah wudhu.',
        arabic:
          'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',
        latin:
          'Asyhadu allā ilāha illallāhu wahdahu lā syarīka lah, wa asyhadu anna Muhammadan ‘abduhu wa rasūluh. Allāhummaj‘alnī minat-tawwābīna waj‘alnī minal-mutathahhirīn.',
        translation:
          'Aku bersaksi bahwa tiada Tuhan selain Allah Yang Maha Esa, tiada sekutu bagi-Nya, dan aku bersaksi bahwa Muhammad adalah hamba dan utusan-Nya. Ya Allah, jadikanlah aku termasuk orang-orang yang bertaubat dan jadikanlah aku termasuk orang-orang yang menyucikan diri.',
      },
    ],
  },
  {
    id: 'tayammum',
    category: 'wudhu',
    title: 'Tata Cara Tayammum',
    subtitle: 'Pengganti wudhu saat tidak ada air atau udzur sakit',
    summary:
      'Keringanan (rukhsah) bersuci menggunakan debu yang suci apabila air tidak tersedia atau membahayakan kesehatan.',
    estimatedMinutes: 3,
    sources: ['QS. An-Nisa: 43', 'HR. Bukhari No. 338 & Muslim No. 368'],
    steps: [
      {
        stepNumber: 1,
        title: 'Niat Tayammum',
        description:
          'Berniat di dalam hati untuk melakukan tayammum agar diperbolehkan menunaikan sholat.',
        arabic: 'نَوَيْتُ التَّيَمُّمَ لِاسْتِبَاحَةِ الصَّلَاةِ فَرْضًا لِلَّهِ تَعَالَى',
        latin: 'Nawaitut-tayammuma listibāhatish-shalāti fardhan lillāhi ta‘ālā',
        translation: 'Saya niat bertayammum agar diperbolehkan sholat fardhu karena Allah Ta’ala.',
      },
      {
        stepNumber: 2,
        title: 'Menepukkan Kedua Telapak Tangan ke Debu Suci',
        description:
          'Letakkan kedua telapak tangan di permukaan berdebu yang suci (seperti dinding atau tanah kering), lalu tiup perlahan agar debunya tidak terlalu tebal.',
      },
      {
        stepNumber: 3,
        title: 'Mengusap Wajah dan Kedua Tangan',
        description:
          'Usapkan kedua telapak tangan ke seluruh wajah sekali usapan, lalu tepukkan kembali ke debu suci (atau langsung bila mengikuti satu tepukan) untuk mengusap punggung dan telapak kedua tangan hingga pergelangan/siku.',
        note: 'Tayammum hanya berlaku untuk satu kali sholat fardhu dan beberapa sholat sunnah.',
      },
    ],
  },
  {
    id: 'sholat-fardhu',
    category: 'sholat-fardhu',
    title: 'Panduan Sholat Fardhu 5 Waktu',
    subtitle: 'Gerakan dan bacaan lengkap dari Takbiratul Ihram hingga Salam',
    summary:
      'Tata cara sholat wajib (Subuh 2 rakaat, Dzuhur 4, Ashar 4, Maghrib 3, Isya 4) secara tuma’ninah dan khusyuk.',
    estimatedMinutes: 10,
    sources: ['HR. Bukhari No. 757 (Hadits Musi’u Shalatuhu)', 'HR. Muslim No. 397'],
    steps: [
      {
        stepNumber: 1,
        title: 'Berdiri Tegak Menghadap Kiblat & Niat',
        description:
          'Berdiri tegak menghadap kiblat (bagi yang mampu), pandangan ke tempat sujud, dan hadirkan niat sholat fardhu di dalam hati.',
        arabic: 'أُصَلِّي فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلَّهِ تَعَالَى',
        latin: 'Ushallī fardhadh-dhuhri arba‘a raka‘ātin mustaqbilal-qiblati adā’an lillāhi ta‘ālā',
        translation: 'Saya niat sholat fardhu Dzuhur empat rakaat menghadap kiblat karena Allah Ta’ala.',
        note: 'Sesuaikan nama sholat dan jumlah rakaat (Subuh 2, Dzuhur 4, Ashar 4, Maghrib 3, Isya 4).',
      },
      {
        stepNumber: 2,
        title: 'Takbiratul Ihram & Doa Iftitah',
        description:
          'Mengangkat kedua tangan sejajar bahu atau telinga sambil mengucapkan takbir, lalu bersedekap di dada dan membaca doa iftitah.',
        arabic:
          'اللَّهُ أَكْبَرُ • اللَّهُ أَكْبَرُ كَبِيرًا وَالْحَمْدُ لِلَّهِ كَثِيرًا وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلًا',
        latin:
          'Allāhu Akbar • Allāhu Akbar kabīrā wal-hamdulillāhi katsīrā wa subhānallāhi bukratan wa ashīlā',
        translation:
          'Allah Maha Besar dengan segala kebesaran-Nya, segala puji yang banyak bagi Allah, dan Maha Suci Allah pada waktu pagi dan petang.',
      },
      {
        stepNumber: 3,
        title: 'Membaca Surat Al-Fatihah & Surat Pendek',
        description:
          'Membaca ta’awudz secara lirih, lalu membaca Surat Al-Fatihah (rukun sholat di setiap rakaat), diakhiri “Āmīn”, kemudian membaca ayat atau surat Al-Qur’an pada rakaat ke-1 dan ke-2.',
      },
      {
        stepNumber: 4,
        title: 'Ruku’ dengan Tuma’ninah',
        description:
          'Membungkuk hingga punggung rata (90 derajat), kedua telapak tangan memegang lutut dengan jari merenggang, diam sejenak (tuma’ninah) dan membaca tasbih ruku’ 3 kali.',
        arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ',
        latin: 'Subhāna rabbiyal-‘azhīmi wa bihamdih (3x)',
        translation: 'Maha Suci Tuhanku Yang Maha Agung dan dengan memuji-Nya.',
      },
      {
        stepNumber: 5,
        title: 'I’tidal (Bangkit dari Ruku’)',
        description:
          'Bangkit berdiri tegak kembali sambil mengangkat kedua tangan, lalu membaca bacaan i’tidal dengan tenang.',
        arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ • رَبَّنَا وَلَكَ الْحَمْدُ',
        latin: 'Sami‘allāhu liman hamidah • Rabbanā wa lakal-hamd',
        translation: 'Allah Maha Mendengar orang yang memuji-Nya • Wahai Tuhan kami, bagi-Mu segala puji.',
      },
      {
        stepNumber: 6,
        title: 'Sujud Pertama',
        description:
          'Turun bersujud dengan menempelkan tujuh anggota sujud: dahi (beserta hidung), kedua telapak tangan, kedua lutut, dan ujung jari kedua kaki. Baca tasbih sujud 3 kali.',
        arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ',
        latin: 'Subhāna rabbiyal-a‘lā wa bihamdih (3x)',
        translation: 'Maha Suci Tuhanku Yang Maha Tinggi dan dengan memuji-Nya.',
      },
      {
        stepNumber: 7,
        title: 'Duduk di Antara Dua Sujud & Sujud Kedua',
        description:
          'Duduk iftirasy (menduduki telapak kaki kiri dan menegakkan kaki kanan), membaca doa di antara dua sujud, lalu sujud kedua seperti sujud pertama.',
        arabic:
          'رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاجْبُرْنِي وَارْفَعْنِي وَارْزُقْنِي وَاهْدِنِي وَعَافِنِي وَاعْفُ عَنِّي',
        latin:
          'Rabbighfirlī warhamnī wajburnī warfa‘nī warzuqnī wahdinī wa ‘āfinī wa‘fu ‘annī',
        translation:
          'Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupkanlah kekuranganku, angkatlah derajatku, berilah aku rezeki, berilah aku petunjuk, sehatkanlah aku, dan maafkanlah aku.',
      },
      {
        stepNumber: 8,
        title: 'Tasyahhud Awal, Tasyahhud Akhir & Salam',
        description:
          'Pada rakaat ke-2 duduk tasyahhud awal (untuk sholat 3/4 rakaat). Pada rakaat terakhir duduk tawarruk membaca tasyahhud akhir, sholawat Ibrahimiyah, lalu menoleh ke kanan dan ke kiri sambil mengucapkan salam.',
        arabic:
          'التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ... السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
        latin:
          'At-tahiyyātul-mubārakātush-shalawātuth-thayyibātu lillāh, as-salāmu ‘alaika ayyuhan-nabiyyu wa rahmatullāhi wa barakātuh... As-salāmu ‘alaikum wa rahmatullāh.',
        translation:
          'Segala penghormatan, keberkahan, sholawat, dan kebaikan hanyalah milik Allah... Semoga keselamatan dan rahmat Allah terlimpah kepada kalian.',
      },
    ],
  },
  {
    id: 'sholat-dhuha-tahajud',
    category: 'sholat-sunnah',
    title: 'Sholat Sunnah Dhuha & Tahajud',
    subtitle: 'Sholat sunnah utama di waktu pagi dan sepertiga malam terakhir',
    summary:
      'Tata cara sholat Dhuha (2–8 rakaat setelah matahari terbit setinggi tombak) dan sholat Tahajud (minimal 2 rakaat setelah tidur di malam hari).',
    estimatedMinutes: 7,
    sources: ['QS. Al-Isra: 79', 'HR. Muslim No. 720 & No. 1163'],
    steps: [
      {
        stepNumber: 1,
        title: 'Ketentuan Waktu Dhuha dan Tahajud',
        description:
          'Sholat Dhuha dikerjakan mulai ±15 menit setelah matahari terbit (Syuruq) hingga menjelang masuk Dzuhur. Sholat Tahajud dikerjakan setelah sholat Isya dan setelah bangun tidur di malam hari, paling utama pada sepertiga malam terakhir.',
      },
      {
        stepNumber: 2,
        title: 'Niat Sholat Dhuha / Tahajud (2 Rakaat Salam)',
        description:
          'Dikerjakan dua rakaat satu salam sebagaimana sholat sunnah pada umumnya.',
        arabic: 'أُصَلِّي سُنَّةَ الضُّحَى رَكْعَتَيْنِ لِلَّهِ تَعَالَى',
        latin: 'Ushallī sunnatadh-dhuhā rak‘ataini lillāhi ta‘ālā (atau sunnatat-tahajjudi untuk Tahajud)',
        translation: 'Saya niat sholat sunnah Dhuha dua rakaat karena Allah Ta’ala.',
      },
      {
        stepNumber: 3,
        title: 'Doa Setelah Sholat Dhuha',
        description:
          'Setelah salam pada sholat Dhuha, perbanyak istighfar dan panjatkan doa kebaikan rezeki dan keberkahan.',
        arabic:
          'اللَّهُمَّ إِنَّ الضُّحَاءَ ضُحَاؤُكَ، وَالْبَهَاءَ بَهَاؤُكَ، وَالْجَمَالَ جَمَالُكَ، وَالْقُوَّةَ قُوَّتُكَ، وَالْقُدْرَةَ قُدْرَتُكَ، وَالْعِصْمَةَ عِصْمَتُكَ',
        latin:
          'Allāhumma innadh-dhuhā’a dhuhā’uka, wal-bahā’a bahā’uka, wal-jamāla jamāluka, wal-quwwata quwwatuka, wal-qudrata qudratuka, wal-‘ishmata ‘ishmatuka.',
        translation:
          'Ya Allah, sesungguhnya waktu Dhuha adalah waktu Dhuha-Mu, keagungan adalah keagungan-Mu, keindahan adalah keindahan-Mu, kekuatan adalah kekuatan-Mu, kekuasaan adalah kekuasaan-Mu, dan penjagaan adalah penjagaan-Mu.',
      },
    ],
  },
  {
    id: 'sholat-rawatib-istikharah',
    category: 'sholat-sunnah',
    title: 'Sholat Sunnah Rawatib & Istikharah',
    subtitle: 'Penyempurna sholat fardhu & memohon pilihan terbaik kepada Allah',
    summary:
      'Daftar 12 rakaat Rawatib Mu’akkad yang menjanjikan rumah di surga serta tata cara sholat Istikharah sebelum mengambil keputusan besar.',
    estimatedMinutes: 6,
    sources: ['HR. Muslim No. 728', 'HR. Bukhari No. 1162'],
    steps: [
      {
        stepNumber: 1,
        title: '12 Rakaat Sholat Sunnah Rawatib Mu’akkad',
        description:
          '2 rakaat sebelum Subuh, 4 rakaat sebelum Dzuhur (2+2), 2 rakaat setelah Dzuhur, 2 rakaat setelah Maghrib, dan 2 rakaat setelah Isya.',
        note: '“Barangsiapa sholat 12 rakaat sehari semalam selain sholat fardhu, Allah bangunkan baginya rumah di surga.” (HR. Muslim)',
      },
      {
        stepNumber: 2,
        title: 'Tata Cara Sholat Istikharah',
        description:
          'Kerjakan 2 rakaat sholat sunnah di luar waktu terlarang, kemudian setelah salam panjatkan doa Istikharah sambil menyebutkan urusan/keputusan yang sedang dipertimbangkan.',
        arabic:
          'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ',
        latin:
          'Allāhumma innī astakhīruka bi‘ilmika wa astaqdiruka biqudratika wa as’aluka min fadhlikal-‘azhīm...',
        translation:
          'Ya Allah, sesungguhnya aku memohon pilihan kepada-Mu dengan ilmu-Mu, memohon kekuatan dengan kekuasaan-Mu, dan memohon karunia-Mu yang agung...',
      },
    ],
  },
  {
    id: 'panduan-puasa',
    category: 'puasa',
    title: 'Panduan Puasa Ramadhan & Sunnah',
    subtitle: 'Syarat, rukun, niat, pembatal puasa, dan doa berbuka',
    summary:
      'Ketentuan lengkap ibadah puasa wajib di bulan Ramadhan maupun puasa sunnah seperti Senin-Kamis, Ayyamul Bidh, Asyura, Arafah, dan Syawal.',
    estimatedMinutes: 6,
    sources: ['QS. Al-Baqarah: 183–185', 'HR. Bukhari No. 1894 & Abu Dawud No. 2357'],
    steps: [
      {
        stepNumber: 1,
        title: 'Niat Puasa di Malam Hari (untuk Puasa Wajib)',
        description:
          'Untuk puasa Ramadhan, niat dilakukan pada malam hari sebelum terbit fajar (Subuh). Sahur sangat dianjurkan meskipun hanya dengan seteguk air.',
        arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هَذِهِ السَّنَةِ لِلَّهِ تَعَالَى',
        latin: 'Nawaitu shauma ghadin ‘an adā’i fardhi syahri ramadhāna hādzihis-sanati lillāhi ta‘ālā',
        translation:
          'Saya niat berpuasa esok hari untuk menunaikan kewajiban di bulan Ramadhan tahun ini karena Allah Ta’ala.',
      },
      {
        stepNumber: 2,
        title: 'Menahan Diri dari Pembatal Puasa & Menjaga Lisan',
        description:
          'Menahan diri dari makan, minum, dan hal-hal yang membatalkan puasa sejak terbit fajar (Subuh) hingga terbenam matahari (Maghrib), serta menjaga pandangan, lisan, dan emosi.',
        note: 'Perbedaan waktu Imsak (±10 menit sebelum Subuh) adalah pengingat kehati-hatian; batas mulai puasa adalah masuknya waktu Subuh.',
      },
      {
        stepNumber: 3,
        title: 'Menyegerakan Berbuka Saat Maghrib',
        description:
          'Disunnahkan menyegerakan berbuka dengan kurma atau air saat adzan Maghrib berkumandang, lalu membaca doa berbuka.',
        arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
        latin: 'Dzahabazh-zhama’u wabtallatil-‘urūqu wa tsabatal-ajru insyā’allāh',
        translation:
          'Telah hilang rasa haus, urat-urat telah basah, dan pahala telah ditetapkan, insya Allah.',
      },
    ],
  },
  {
    id: 'panduan-zakat',
    category: 'zakat',
    title: 'Panduan Zakat Fitrah & Zakat Mal',
    subtitle: 'Ketentuan nisab, haul, kadar zakat, dan 8 golongan mustahik',
    summary:
      'Penjelasan praktis menunaikan zakat fitrah di bulan Ramadhan dan zakat harta (penghasilan, tabungan, emas) sebesar 2,5%.',
    estimatedMinutes: 6,
    sources: ['QS. At-Taubah: 60', 'HR. Bukhari No. 1503', 'SK BAZNAS RI'],
    steps: [
      {
        stepNumber: 1,
        title: 'Zakat Fitrah (Setiap Jiwa Muslim)',
        description:
          'Wajib bagi setiap Muslim yang mampu pada malam hingga sebelum sholat Idul Fitri, sebesar 1 sha’ (±2,5 kg atau 3,5 liter beras/makanan pokok, atau nilai uang yang setara).',
        arabic: 'نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنْ نَفْسِي فَرْضًا لِلَّهِ تَعَالَى',
        latin: 'Nawaitu an ukhrija zakātal-fithri ‘an nafsī fardhan lillāhi ta‘ālā',
        translation: 'Saya niat mengeluarkan zakat fitrah untuk diriku sendiri fardhu karena Allah Ta’ala.',
      },
      {
        stepNumber: 2,
        title: 'Zakat Mal (Harta, Emas, Tabungan & Penghasilan)',
        description:
          'Wajib dikeluarkan sebesar 2,5% apabila harta telah mencapai nisab (setara 85 gram emas) dan telah dimiliki selama 1 tahun Hijriah (haul). Untuk zakat penghasilan, nisab tahunan setara 85 gram emas dibagi 12 bulan.',
        note: 'Gunakan kalkulator zakat di menu Fitur atau salurkan melalui lembaga amil zakat terpercaya.',
      },
      {
        stepNumber: 3,
        title: '8 Golongan Penerima Zakat (Asnaf)',
        description:
          'Sesuai QS. At-Taubah ayat 60: Fakir, Miskin, Amil, Muallaf, Riqab (hamba sahaya), Gharimin (orang terlilit utang untuk kebaikan), Fisabilillah, dan Ibnu Sabil (musafir kehabisan bekal).',
      },
    ],
  },
  {
    id: 'panduan-haji-umrah',
    category: 'haji-umrah',
    title: 'Panduan Manasik Umrah & Haji',
    subtitle: 'Urutan ihram, thawaf, sa’i, wukuf di Arafah, dan tahallul',
    summary:
      'Ringkasan terstruktur rukun dan wajib Umrah serta Haji beserta bacaan talbiyah dan doa di Tanah Suci.',
    estimatedMinutes: 8,
    sources: ['QS. Al-Hajj: 27–29', 'HR. Muslim No. 1218'],
    steps: [
      {
        stepNumber: 1,
        title: 'Ihram dari Miqat & Membaca Talbiyah',
        description:
          'Mandi sunnah, mengenakan pakaian ihram (dua kain putih tanpa jahitan untuk laki-laki; pakaian menutup aurat yang rapi untuk perempuan), berniat di miqat, dan memperbanyak talbiyah.',
        arabic:
          'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
        latin:
          'Labbaikallāhumma labbaik, labbaika lā syarīka laka labbaik, innal-hamda wan-ni‘mata laka wal-mulk, lā syarīka lak.',
        translation:
          'Aku memenuhi panggilan-Mu ya Allah, aku memenuhi panggilan-Mu. Tiada sekutu bagi-Mu, aku memenuhi panggilan-Mu. Sesungguhnya segala puji, nikmat, dan kerajaan adalah milik-Mu. Tiada sekutu bagi-Mu.',
      },
      {
        stepNumber: 2,
        title: 'Thawaf Mengelilingi Ka’bah (7 Putaran)',
        description:
          'Mengelilingi Ka’bah sebanyak 7 kali berlawanan arah jarum jam dimulai dan diakhiri sejajar Hajar Aswad. Setelah thawaf, sholat sunnah 2 rakaat di belakang Maqam Ibrahim dan minum air Zamzam.',
      },
      {
        stepNumber: 3,
        title: 'Sa’i antara Shafa dan Marwah (7 Kali)',
        description:
          'Berjalan dari Bukit Shafa menuju Bukit Marwah (dihitung 1 kali), dan kembali dari Marwah ke Shafa (dihitung ke-2), hingga genap 7 kali berakhir di Marwah.',
      },
      {
        stepNumber: 4,
        title: 'Tahallul (dan Wukuf Arafah untuk Ibadah Haji)',
        description:
          'Untuk Umrah, diakhiri dengan tahallul (mencukur atau memotong rambut minimal 3 helai). Untuk Haji, dilanjutkan dengan Wukuf di Arafah (9 Dzulhijjah), Mabit di Muzdalifah & Mina, Melontar Jumrah, Thawaf Ifadah, dan Tahallul.',
      },
    ],
  },
];
