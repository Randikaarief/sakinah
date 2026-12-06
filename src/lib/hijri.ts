import { HIJRI_HOLIDAYS, HIJRI_MONTHS_ID, type HijriHoliday } from '../data/hijriHolidays';

export interface HijriDateInfo {
  day: number;
  month: number; // 1..12
  year: number;
  monthName: string;
  formatted: string;
  holidays: HijriHoliday[];
}

const hijriFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
});

export function getHijriDate(date: Date = new Date()): HijriDateInfo {
  try {
    const parts = hijriFormatter.formatToParts(date);
    const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
    const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
    const yearRaw = parts.find((p) => p.type === 'year')?.value ?? '1448';
    const year = Number(yearRaw.replace(/\D/g, '')) || 1448;
    const monthName = HIJRI_MONTHS_ID[Math.max(0, Math.min(11, month - 1))];
    const holidays = HIJRI_HOLIDAYS.filter((h) => h.month === month && h.day === day);

    return {
      day,
      month,
      year,
      monthName,
      formatted: `${day} ${monthName} ${year} H`,
      holidays,
    };
  } catch {
    return {
      day: 1,
      month: 1,
      year: 1448,
      monthName: HIJRI_MONTHS_ID[0],
      formatted: '1 Muharram 1448 H',
      holidays: [],
    };
  }
}

export function formatGregorianId(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export interface CalendarDayCell {
  date: Date;
  gregorianDay: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  hijri: HijriDateInfo;
}

export function buildMonthlyCalendarGrid(year: number, monthIndex0: number): CalendarDayCell[] {
  const firstDay = new Date(year, monthIndex0, 1);
  const startOffset = firstDay.getDay(); // 0 = Sunday
  const gridStart = new Date(year, monthIndex0, 1 - startOffset);

  const today = new Date();
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    cells.push({
      date: d,
      gregorianDay: d.getDate(),
      isCurrentMonth: d.getMonth() === monthIndex0,
      isToday: isSameDay(d, today),
      hijri: getHijriDate(d),
    });
  }
  return cells;
}
