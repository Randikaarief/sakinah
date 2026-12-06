import type { CityLocation } from '../types/ibadah';

export const INDONESIA_CITIES: CityLocation[] = [
  { id: 'jakarta', name: 'Jakarta Pusat', province: 'DKI Jakarta', lat: -6.1805, lng: 106.8284, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'bandung', name: 'Bandung', province: 'Jawa Barat', lat: -6.9175, lng: 107.6191, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'bekasi', name: 'Bekasi', province: 'Jawa Barat', lat: -6.2383, lng: 106.9756, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'bogor', name: 'Bogor', province: 'Jawa Barat', lat: -6.5971, lng: 106.806, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'depok', name: 'Depok', province: 'Jawa Barat', lat: -6.4025, lng: 106.7942, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'tangerang', name: 'Tangerang', province: 'Banten', lat: -6.1783, lng: 106.6319, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'serang', name: 'Serang', province: 'Banten', lat: -6.12, lng: 106.1503, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'semarang', name: 'Semarang', province: 'Jawa Tengah', lat: -6.9667, lng: 110.4167, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'solo', name: 'Surakarta (Solo)', province: 'Jawa Tengah', lat: -7.5755, lng: 110.8243, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'yogyakarta', name: 'Yogyakarta', province: 'DI Yogyakarta', lat: -7.7956, lng: 110.3695, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'surabaya', name: 'Surabaya', province: 'Jawa Timur', lat: -7.2575, lng: 112.7521, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'malang', name: 'Malang', province: 'Jawa Timur', lat: -7.9666, lng: 112.6326, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'banda-aceh', name: 'Banda Aceh', province: 'Aceh', lat: 5.5483, lng: 95.3238, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'medan', name: 'Medan', province: 'Sumatera Utara', lat: 3.5952, lng: 98.6722, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'padang', name: 'Padang', province: 'Sumatera Barat', lat: -0.9471, lng: 100.4172, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'pekanbaru', name: 'Pekanbaru', province: 'Riau', lat: 0.5071, lng: 101.4478, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'batam', name: 'Batam', province: 'Kepulauan Riau', lat: 1.0456, lng: 104.0305, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'jambi', name: 'Jambi', province: 'Jambi', lat: -1.6101, lng: 103.6131, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'palembang', name: 'Palembang', province: 'Sumatera Selatan', lat: -2.9761, lng: 104.7754, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'bengkulu', name: 'Bengkulu', province: 'Bengkulu', lat: -3.7928, lng: 102.2608, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'bandar-lampung', name: 'Bandar Lampung', province: 'Lampung', lat: -5.4292, lng: 105.261, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'pontianak', name: 'Pontianak', province: 'Kalimantan Barat', lat: -0.0263, lng: 109.3425, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },
  { id: 'palangkaraya', name: 'Palangka Raya', province: 'Kalimantan Tengah', lat: -2.2136, lng: 113.9108, timezone: 'Asia/Jakarta', tzLabel: 'WIB' },

  // WITA
  { id: 'denpasar', name: 'Denpasar', province: 'Bali', lat: -8.6705, lng: 115.2126, timezone: 'Asia/Makassar', tzLabel: 'WITA' },
  { id: 'mataram', name: 'Mataram', province: 'Nusa Tenggara Barat', lat: -8.5833, lng: 116.1167, timezone: 'Asia/Makassar', tzLabel: 'WITA' },
  { id: 'kupang', name: 'Kupang', province: 'Nusa Tenggara Timur', lat: -10.1772, lng: 123.607, timezone: 'Asia/Makassar', tzLabel: 'WITA' },
  { id: 'banjarmasin', name: 'Banjarmasin', province: 'Kalimantan Selatan', lat: -3.3194, lng: 114.5908, timezone: 'Asia/Makassar', tzLabel: 'WITA' },
  { id: 'balikpapan', name: 'Balikpapan', province: 'Kalimantan Timur', lat: -1.2379, lng: 116.8529, timezone: 'Asia/Makassar', tzLabel: 'WITA' },
  { id: 'samarinda', name: 'Samarinda', province: 'Kalimantan Timur', lat: -0.5022, lng: 117.1536, timezone: 'Asia/Makassar', tzLabel: 'WITA' },
  { id: 'ikn-nusantara', name: 'IKN Nusantara', province: 'Kalimantan Timur', lat: -0.973, lng: 116.709, timezone: 'Asia/Makassar', tzLabel: 'WITA' },
  { id: 'makassar', name: 'Makassar', province: 'Sulawesi Selatan', lat: -5.1477, lng: 119.4327, timezone: 'Asia/Makassar', tzLabel: 'WITA' },
  { id: 'palu', name: 'Palu', province: 'Sulawesi Tengah', lat: -0.8917, lng: 119.8707, timezone: 'Asia/Makassar', tzLabel: 'WITA' },
  { id: 'kendari', name: 'Kendari', province: 'Sulawesi Tenggara', lat: -3.9985, lng: 122.5129, timezone: 'Asia/Makassar', tzLabel: 'WITA' },
  { id: 'gorontalo', name: 'Gorontalo', province: 'Gorontalo', lat: 0.5435, lng: 123.0568, timezone: 'Asia/Makassar', tzLabel: 'WITA' },
  { id: 'manado', name: 'Manado', province: 'Sulawesi Utara', lat: 1.4748, lng: 124.8421, timezone: 'Asia/Makassar', tzLabel: 'WITA' },

  // WIT
  { id: 'ambon', name: 'Ambon', province: 'Maluku', lat: -3.6954, lng: 128.1814, timezone: 'Asia/Jayapura', tzLabel: 'WIT' },
  { id: 'ternate', name: 'Ternate', province: 'Maluku Utara', lat: 0.7893, lng: 127.3871, timezone: 'Asia/Jayapura', tzLabel: 'WIT' },
  { id: 'sorong', name: 'Sorong', province: 'Papua Barat Daya', lat: -0.8762, lng: 131.2558, timezone: 'Asia/Jayapura', tzLabel: 'WIT' },
  { id: 'manokwari', name: 'Manokwari', province: 'Papua Barat', lat: -0.8615, lng: 134.062, timezone: 'Asia/Jayapura', tzLabel: 'WIT' },
  { id: 'jayapura', name: 'Jayapura', province: 'Papua', lat: -2.5916, lng: 140.669, timezone: 'Asia/Jayapura', tzLabel: 'WIT' },
  { id: 'merauke', name: 'Merauke', province: 'Papua Selatan', lat: -8.4932, lng: 140.4018, timezone: 'Asia/Jayapura', tzLabel: 'WIT' },
];

export function findCityById(id: string): CityLocation {
  return INDONESIA_CITIES.find((c) => c.id === id) ?? INDONESIA_CITIES[0];
}
