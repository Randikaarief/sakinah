import type { DoaItem } from '../types/ibadah';

export const DOA_DZIKIR_LIST: DoaItem[] = [
  // Doa Harian
  {
    id: 'doa-bangun-tidur',
    category: 'harian',
    title: 'Doa Bangun Tidur',
    arabic: 'اَلْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    latin: 'Alhamdulillāhilladzī ahyānā ba‘da mā amātanā wa ilaihin-nusyūr',
    translation:
      'Segala puji bagi Allah yang telah menghidupkan kami kembali setelah mematikan (menidurkan) kami, dan hanya kepada-Nya kami dibangkitkan.',
    source: 'HR. Bukhari No. 6312',
  },
  {
    id: 'doa-sebelum-tidur',
    category: 'harian',
    title: 'Doa Sebelum Tidur',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    latin: 'Bismikallāhumma amūtu wa ahyā',
    translation: 'Dengan nama-Mu ya Allah aku mati (tidur) dan aku hidup.',
    source: 'HR. Bukhari No. 6324',
  },
  {
    id: 'doa-sebelum-makan',
    category: 'harian',
    title: 'Doa Sebelum Makan',
    arabic: 'بِسْمِ اللَّهِ • اَللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ',
    latin: 'Bismillāh • Allāhumma bārik lanā fīmā razaqtanā wa qinā ‘adzāban-nār',
    translation:
      'Dengan nama Allah • Ya Allah, berkahilah rezeki yang Engkau berikan kepada kami dan peliharalah kami dari siksa api neraka.',
    source: 'HR. Abu Dawud No. 3767 & Imam Malik',
  },
  {
    id: 'doa-sesudah-makan',
    category: 'harian',
    title: 'Doa Sesudah Makan',
    arabic: 'اَلْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ',
    latin: 'Alhamdulillāhilladzī ath‘amanā wa saqānā wa ja‘alanā muslimīn',
    translation:
      'Segala puji bagi Allah yang telah memberi kami makan dan minum serta menjadikan kami termasuk golongan orang-orang Muslim.',
    source: 'HR. Abu Dawud No. 3850 & Tirmidzi No. 3457',
  },
  {
    id: 'doa-masuk-wc',
    category: 'harian',
    title: 'Doa Masuk Kamar Mandi',
    arabic: 'اَللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
    latin: 'Allāhumma innī a‘ūdzu bika minal-khubutsi wal-khabā’its',
    translation:
      'Ya Allah, sesungguhnya aku berlindung kepada-Mu dari godaan setan laki-laki dan setan perempuan.',
    source: 'HR. Bukhari No. 142 & Muslim No. 375',
  },
  {
    id: 'doa-keluar-wc',
    category: 'harian',
    title: 'Doa Keluar Kamar Mandi',
    arabic: 'غُفْرَانَكَ',
    latin: 'Ghufrānaka',
    translation: 'Aku memohon ampunan-Mu (ya Allah).',
    source: 'HR. Abu Dawud No. 30 & Tirmidzi No. 7',
  },
  {
    id: 'doa-keluar-rumah',
    category: 'perjalanan',
    title: 'Doa Keluar Rumah',
    arabic: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    latin: 'Bismillāhi tawakkaltu ‘alallāh, lā haula wa lā quwwata illā billāh',
    translation:
      'Dengan nama Allah, aku bertawakkal kepada Allah. Tiada daya dan kekuatan kecuali dengan pertolongan Allah.',
    source: 'HR. Abu Dawud No. 5095 & Tirmidzi No. 3426',
  },
  {
    id: 'doa-naik-kendaraan',
    category: 'perjalanan',
    title: 'Doa Naik Kendaraan / Bepergian',
    arabic:
      'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
    latin:
      'Subhānalladzī sakhkhara lanā hādzā wa mā kunnā lahu muqrinīn, wa innā ilā rabbinā lamunqalibūn',
    translation:
      'Maha Suci Tuhan yang telah menundukkan semua ini bagi kami padahal kami sebelumnya tidak mampu menguasainya, dan sesungguhnya kami akan kembali kepada Tuhan kami.',
    source: 'QS. Az-Zukhruf: 13–14 & HR. Muslim No. 1342',
  },
  {
    id: 'doa-masuk-masjid',
    category: 'sholat-ibadah',
    title: 'Doa Masuk Masjid',
    arabic: 'اَللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    latin: 'Allāhummaftah lī abwāba rahmatik',
    translation: 'Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.',
    source: 'HR. Muslim No. 713',
  },
  {
    id: 'doa-keluar-masjid',
    category: 'sholat-ibadah',
    title: 'Doa Keluar Masjid',
    arabic: 'اَللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    latin: 'Allāhumma innī as’aluka min fadhlik',
    translation: 'Ya Allah, sesungguhnya aku memohon kepada-Mu karunia-Mu.',
    source: 'HR. Muslim No. 713',
  },
  {
    id: 'doa-belajar-ilmu',
    category: 'sholat-ibadah',
    title: 'Doa Memohon Ilmu Bermanfaat',
    arabic: 'رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا • اَللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا',
    latin:
      'Rabbi zidnī ‘ilmā warzuqnī fahmā • Allāhumma innī as’aluka ‘ilman nāfi‘an wa rizqan thayyiban wa ‘amalan mutaqabbalā',
    translation:
      'Ya Tuhanku, tambahkanlah kepadaku ilmu dan berilah aku pemahaman • Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang halal lagi baik, dan amal yang diterima.',
    source: 'QS. Thaha: 114 & HR. Ibnu Majah No. 925',
  },
  {
    id: 'doa-kebaikan-dunia-akhirat',
    category: 'perlindungan',
    title: 'Doa Sapu Jagat (Kebaikan Dunia & Akhirat)',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    latin: 'Rabbanā ātinā fid-dunyā hasanatan wa fil-ākhirati hasanatan wa qinā ‘adzāban-nār',
    translation:
      'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka.',
    source: 'QS. Al-Baqarah: 201',
  },
  {
    id: 'doa-orang-tua',
    category: 'perlindungan',
    title: 'Doa untuk Kedua Orang Tua',
    arabic: 'رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    latin: 'Rabbighfirlī wa liwālidayya warhamhumā kamā rabbayānī shaghīrā',
    translation:
      'Ya Tuhanku, ampunilah aku dan kedua orang tuaku, serta sayangilah mereka berdua sebagaimana mereka mendidikku di waktu kecil.',
    source: 'QS. Al-Isra: 24 & QS. Nuh: 28',
  },
  {
    id: 'doa-lailatul-qadar',
    category: 'perlindungan',
    title: 'Doa Memohon Ampunan (Lailatul Qadar)',
    arabic: 'اَللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    latin: 'Allāhumma innaka ‘afuwwun tuhibbul-‘afwa fa‘fu ‘annī',
    translation:
      'Ya Allah, sesungguhnya Engkau Maha Pemaaf dan menyukai pemaafan, maka maafkanlah aku.',
    source: 'HR. Tirmidzi No. 3513',
  },

  // Dzikir Pagi
  {
    id: 'dzikir-pagi-ayat-kursi',
    category: 'dzikir-pagi',
    title: 'Ayat Kursi (Dzikir Pagi)',
    arabic:
      'اَللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    latin:
      'Allāhu lā ilāha illā huwal-hayyul-qayyūm, lā ta’khudzuhu sinatuw wa lā naum, lahu mā fis-samāwāti wa mā fil-ardh...',
    translation:
      'Allah, tidak ada Tuhan selain Dia Yang Hidup kekal lagi terus-menerus mengurus (makhluk-Nya); tidak mengantuk dan tidak tidur...',
    source: 'QS. Al-Baqarah: 255 • HR. Al-Hakim',
    fadilah: 'Dijaga oleh Allah dari gangguan setan hingga sore hari.',
    repeatTarget: 1,
  },
  {
    id: 'dzikir-pagi-sayyidul-istighfar',
    category: 'dzikir-pagi',
    title: 'Sayyidul Istighfar (Pagi)',
    arabic:
      'اَللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    latin:
      'Allāhumma anta rabbī lā ilāha illā ant, khalaqtanī wa ana ‘abduka, wa ana ‘alā ‘ahdika wa wa‘dika mastatha‘t, a‘ūdzu bika min syarri mā shana‘t, abū’u laka bini‘matika ‘alayya wa abū’u bidzanbī faghfirlī fa innahu lā yaghfirudz-dzunūba illā ant.',
    translation:
      'Ya Allah, Engkau adalah Tuhanku, tiada Tuhan selain Engkau. Engkau menciptakanku dan aku adalah hamba-Mu. Aku berada di atas perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan yang kuperbuat. Aku mengakui nikmat-Mu kepadaku dan mengakui dosaku, maka ampunilah aku, karena tiada yang mengampuni dosa kecuali Engkau.',
    source: 'HR. Bukhari No. 6306',
    fadilah: 'Barangsiapa membacanya dengan yakin di pagi hari lalu wafat sebelum sore, ia termasuk penghuni surga.',
    repeatTarget: 1,
  },
  {
    id: 'dzikir-pagi-ashbahna',
    category: 'dzikir-pagi',
    title: 'Dzikir Memasuki Waktu Pagi',
    arabic:
      'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    latin:
      'Ashbahnā wa ashbahal-mulku lillāh, wal-hamdulillāh, lā ilāha illallāhu wahdahu lā syarīka lah, lahul-mulku wa lahul-hamdu wa huwa ‘alā kulli syai’in qadīr',
    translation:
      'Kami telah memasuki waktu pagi dan kerajaan hanya milik Allah, segala puji bagi Allah. Tiada Tuhan selain Allah Yang Maha Esa, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan bagi-Nya pujian, dan Dia Maha Kuasa atas segala sesuatu.',
    source: 'HR. Muslim No. 2723',
    repeatTarget: 1,
  },
  {
    id: 'dzikir-pagi-bismillahilladzi',
    category: 'dzikir-pagi',
    title: 'Dzikir Perlindungan dari Segala Bahaya (Pagi)',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    latin:
      'Bismillāhilladzī lā yadhurru ma‘asmihi syai’un fil-ardhi wa lā fis-samā’i wa huwas-samī‘ul-‘alīm',
    translation:
      'Dengan nama Allah yang bila disebut, segala sesuatu di bumi dan di langit tidak akan berbahaya, dan Dia Maha Mendengar lagi Maha Mengetahui.',
    source: 'HR. Abu Dawud No. 5088 & Tirmidzi No. 3388',
    fadilah: 'Dibaca 3 kali di pagi hari; tidak ada sesuatu pun yang memudaratkan hingga sore.',
    repeatTarget: 3,
  },
  {
    id: 'dzikir-pagi-tasbih-bihamdih',
    category: 'dzikir-pagi',
    title: 'Tasbih Pagi (100x)',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    latin: 'Subhānallāhi wa bihamdih',
    translation: 'Maha Suci Allah dan segala puji bagi-Nya.',
    source: 'HR. Muslim No. 2692',
    fadilah: 'Diampuni dosa-dosanya meskipun sebanyak buih di lautan.',
    repeatTarget: 100,
  },

  // Dzikir Petang
  {
    id: 'dzikir-petang-amsaina',
    category: 'dzikir-petang',
    title: 'Dzikir Memasuki Waktu Petang',
    arabic:
      'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    latin:
      'Amsainā wa amsal-mulku lillāh, wal-hamdulillāh, lā ilāha illallāhu wahdahu lā syarīka lah, lahul-mulku wa lahul-hamdu wa huwa ‘alā kulli syai’in qadīr',
    translation:
      'Kami telah memasuki waktu petang dan kerajaan hanya milik Allah, segala puji bagi Allah. Tiada Tuhan selain Allah Yang Maha Esa...',
    source: 'HR. Muslim No. 2723',
    repeatTarget: 1,
  },
  {
    id: 'dzikir-petang-kalimat-tammat',
    category: 'dzikir-petang',
    title: 'Dzikir Berlindung dari Keburukan Makhluk (Petang)',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    latin: 'A‘ūdzu bikalimātillāhit-tāmmāti min syarri mā khalaq',
    translation:
      'Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan apa saja yang diciptakan-Nya.',
    source: 'HR. Muslim No. 2708',
    fadilah: 'Dibaca 3 kali pada waktu petang; terlindungi dari sengatan/gangguan di malam hari.',
    repeatTarget: 3,
  },
  {
    id: 'dzikir-petang-ridha',
    category: 'dzikir-petang',
    title: 'Ikrar Ridha Islam (Petang)',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    latin: 'Radhītu billāhi rabbā, wa bil-islāmi dīnā, wa bi Muhammadin shallallāhu ‘alaihi wa sallama nabiyyā',
    translation:
      'Aku ridha Allah sebagai Tuhanku, Islam sebagai agamaku, dan Nabi Muhammad SAW sebagai nabiku.',
    source: 'HR. Ahmad & Tirmidzi No. 3389',
    repeatTarget: 3,
  },
  {
    id: 'dzikir-petang-hasbiyallah',
    category: 'dzikir-petang',
    title: 'Hasbiyallāh (Cukup Allah Bagiku)',
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    latin: 'Hasbiyallāhu lā ilāha illā huwa ‘alaihi tawakkaltu wa huwa rabbul-‘arsyil-‘azhīm',
    translation:
      'Cukuplah Allah bagiku; tidak ada Tuhan selain Dia. Hanya kepada-Nya aku bertawakkal dan Dia adalah Tuhan yang memiliki ‘Arsy yang agung.',
    source: 'QS. At-Taubah: 129 • HR. Abu Dawud No. 5081',
    fadilah: 'Dibaca 7 kali pagi dan petang; Allah mencukupkan urusan dunia dan akhiratnya.',
    repeatTarget: 7,
  },
  {
    id: 'dzikir-petang-tiga-qul',
    category: 'dzikir-petang',
    title: 'Al-Ikhlas, Al-Falaq, An-Nas (3x)',
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
    latin: 'Qul huwallāhu ahad • Qul a‘ūdzu birabbil-falaq • Qul a‘ūdzu birabbin-nās',
    translation:
      'Membaca surat Al-Ikhlas, Al-Falaq, dan An-Nas masing-masing tiga kali di waktu pagi dan petang.',
    source: 'HR. Abu Dawud No. 5082 & Tirmidzi No. 3575',
    fadilah: 'Mencukupi perlindungan diri dari segala sesuatu.',
    repeatTarget: 3,
  },
];
