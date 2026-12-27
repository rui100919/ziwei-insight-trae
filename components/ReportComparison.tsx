import Link from 'next/link';
import type { Lang } from '@/lib/i18n';

import { TRUST_COPY } from '@/lib/trust-copy';

/** Consistent seven-language comparison. No payment or entitlement changes. */
export function ReportComparison({ lang, showSample = true }: { lang: Lang; showSample?: boolean }) {
  const c = TRUST_COPY[lang].comparison;
  return (
    <section aria-label={c.label} data-testid="report-comparison"
      className="my-5 rounded-xl border border-[rgba(207,174,112,.34)] bg-[#172332] px-4 py-4 text-left text-[#f4eee1] sm:px-5">
      <h3 style={{margin:0,fontSize:18,lineHeight:1.45,fontWeight:600,letterSpacing:0}}> {c.title}</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-[#5a6674] px-3 py-3">
          <p className="text-sm font-semibold text-[#e9dfca]">{c.basic}</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-[#e2e6ec]">{c.free.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
        <div className="rounded-lg border border-[#ac8e50] bg-[#253243] px-3 py-3">
          <p className="text-sm font-semibold text-[#e7c67e]">{c.full}</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-[#f4eee1]">{c.paid.map(item => <li key={item}>{item}</li>)}</ul>
          <p className="mt-2 text-xs leading-relaxed text-[#dfcfae]">{c.priceNote}</p>
        </div>
      </div>
      {showSample && <Link href={`/full-preview?v=3&lang=${lang}`} className="mt-3 inline-block text-sm font-medium text-[#e7c67e] underline underline-offset-4">{c.sample}</Link>}
    </section>
  );
}
