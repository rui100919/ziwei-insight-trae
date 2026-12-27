import { birthTimeCheck, type BirthTimeCheckInput } from '@/lib/birth-time-check';
import { BRANCH } from '@/components/ChartBoard';
import type { Lang } from '@/lib/i18n';
import { TRUST_COPY } from '@/lib/trust-copy';

export function BirthTimeCheck({ lang, input, actual }: { lang: Lang; input: BirthTimeCheckInput; actual?: {year:number; month:number; day:number; hour:number} }) {
  const info = birthTimeCheck(input);
  if (!info) return null;
  const c = TRUST_COPY[lang].time;
  // Existing reports: do not present a calculated time as historical fact if it disagrees with the stored chart.
  if (actual && (actual.hour !== info.branch || [actual.year, String(actual.month).padStart(2,'0'), String(actual.day).padStart(2,'0')].join('-') !== info.chartDate)) return null;
  const hourStart = info.branch === 0 ? 23 : info.branch * 2 - 1;
  const range = `${String(hourStart).padStart(2,'0')}:00–${String((hourStart + 1) % 24).padStart(2,'0')}:59`;
  const from = `${info.inputDate} ${info.inputTime}`;
  const to = `${info.correctedDate} ${info.correctedTime}`;
  return (
    <section aria-label={c.label} data-testid="birth-time-check"
      className="my-4 rounded-lg border border-[#b9ab8d] bg-[#faf6eb] px-3 py-3 text-[#30291d] sm:px-4">
      <p className="text-sm font-semibold">{actual ? c.historicalTitle : c.title}</p>
      <dl className="mt-2 grid gap-2 text-[13px] leading-relaxed">
        <div><dt className="text-[#675b47]">{c.entered}</dt><dd className="font-medium break-words">{from} · {info.timezone} ({info.utcOffset})</dd></div>
        <div><dt className="text-[#675b47]">{info.corrected ? c.corrected : c.clock}</dt><dd className="font-medium">{info.corrected ? to : from}</dd></div>
        <div><dt className="text-[#675b47]">{c.branch}</dt><dd className="font-medium">{BRANCH[lang][info.branch]}{c.suffix} ({range}) · {info.chartDate}</dd></div>
      </dl>
      <p className="mt-2 text-xs leading-relaxed text-[#675b47]">{c.explanation}</p>
    </section>
  );
}
