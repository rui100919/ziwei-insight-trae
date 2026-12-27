import { BirthTimeCheck } from '@/components/BirthTimeCheck';
import { BRANCH } from '@/components/ChartBoard';
import { candidateCharts } from '@/lib/ziwei/candidates';

const SAMPLE = {
  birthDate: '1990-07-15',
  birthPlace: 'New York',
  timezone: 'America/New_York',
  longitude: -74.01,
  gender: 'female' as const,
};
const STAR_LABEL: Record<string, string> = { 天机: 'Tian Ji (天机)', 七杀: 'Qi Sha (七杀)' };

/** Display a fictional, reproducible example from the existing engine; no personal data or API request. */
export function UnknownBirthTimeExample() {
  const rows = candidateCharts(SAMPLE, 'en').filter((row) => row.clock === '06:00' || row.clock === '08:00');
  return (
    <figure className="mx-0 my-8 rounded-2xl border border-[#8d7956] bg-[#101725] p-3 text-[#e3dfd0] sm:p-5">
      <figcaption className="text-sm leading-relaxed">
        <strong className="block text-lg text-[#f6deb0]">Same fictional birth, different candidate hours</strong>
        15 July 1990 · New York (74.01°W) · female chart setting. Two representative clock windows calculated using the existing engine.
      </figcaption>
      <div className="mt-4 grid gap-3 sm:grid-cols-2" aria-label="Example candidate comparison">
        {rows.map((row) => (
          <div key={row.clock} className="rounded-lg border border-[#455069] bg-[#1a2537] p-3">
            <p className="text-base font-semibold text-[#f6deb0]">{row.clock}–{String(Number(row.clock.slice(0, 2)) + 1).padStart(2, '0')}:59</p>
            <dl className="mt-2 grid gap-1.5 text-sm">
              <div><dt className="text-[#b9c4d6]">Life Palace branch</dt><dd>{BRANCH.en[row.mingBranch]}</dd></div>
              <div><dt className="text-[#b9c4d6]">Life-Palace stars</dt><dd>{row.mingMajorStars.map((star) => STAR_LABEL[star] ?? star).join(' · ')}{row.mingBorrowed ? ' *' : ''}</dd></div>
              <div><dt className="text-[#b9c4d6]">Body Palace</dt><dd>{BRANCH.en[row.shenBranch]}</dd></div>
            </dl>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm leading-relaxed">The two candidates have different placements. Neither can tell us which hour this fictional person was actually born.</p>
      <h2 className="mt-6 text-lg text-[#f6deb0]">Example: check the corrected time for 08:00</h2>
      <BirthTimeCheck lang="en" input={{ ...SAMPLE, birthTime: '08:00', timeKnown: true }} />
      <p className="text-sm leading-relaxed">The selected 08:00 local clock time becomes 06:58:12 true solar time, in the Mao hour branch. This is a time conversion, not a prediction or an estimate of the actual birth time.</p>
    </figure>
  );
}
