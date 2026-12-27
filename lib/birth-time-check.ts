import { getTimezoneOffsetMinutes, isValidTimeZone } from '@/lib/time';
import { calculateTrueSolarTime, formatTrueSolarClock, isValidGregorianDate, resolveZiweiDayOffset, shiftGregorianDate } from '@/lib/ziwei/true-solar-time';

export type BirthTimeCheckInput = { birthDate: string; birthTime: string; timeKnown: boolean; timezone: string; longitude?: string | number | null };

function ymd(d: {year:number;month:number;day:number}) {
  return [String(d.year).padStart(4,'0'), String(d.month).padStart(2,'0'), String(d.day).padStart(2,'0')].join('-');
}

/** Display-only: reuse the same time and day helpers as buildChart, never modify chart input or placement. */
export function birthTimeCheck(input: BirthTimeCheckInput) {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.birthDate);
  const t = /^(\d{1,2}):(\d{2})$/.exec(input.birthTime);
  if (!input.timeKnown || !d || !t || !isValidTimeZone(input.timezone)) return null;
  const date = { year: Number(d[1]), month: Number(d[2]), day: Number(d[3]) };
  const clockHour = Number(t[1]), clockMinute = Number(t[2]);
  if (!isValidGregorianDate(date.year, date.month, date.day) || clockHour > 23 || clockMinute > 59) return null;
  const lng = input.longitude == null || String(input.longitude).trim() === '' ? undefined : Number(input.longitude);
  if (lng !== undefined && (!Number.isFinite(lng) || Math.abs(lng) > 180)) return null;
  try {
    const offset = getTimezoneOffsetMinutes(input.timezone, date.year, date.month, date.day, clockHour, clockMinute);
    const solar = calculateTrueSolarTime({ ...date, clockHour, clockMinute, longitude: lng, utcOffsetMinutes: offset });
    const abs = Math.abs(offset), pad = (n:number) => String(n).padStart(2,'0');
    return {
      inputDate: ymd(date), inputTime: `${pad(clockHour)}:${pad(clockMinute)}`,
      timezone: input.timezone, utcOffset: `UTC${offset >= 0 ? '+' : '-'}${pad(Math.floor(abs/60))}:${pad(abs%60)}`,
      corrected: solar.corrected, correctedDate: ymd(shiftGregorianDate(date, solar.dayOffset)),
      correctedTime: formatTrueSolarClock(solar, true), chartDate: ymd(shiftGregorianDate(date, resolveZiweiDayOffset(solar, 'next-day'))),
      branch: solar.branch,
    };
  } catch { return null; }
}
