import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isLang, type Lang } from '@/lib/i18n';
import { SYNASTRY_UI } from '@/lib/synastry/ui-strings';
import { ShareCard } from '@/components/ShareCard';

/**
 * 合盘报告页：按 RLS 读取 synastry_reports（仅本人可见）。
 * 私密内容，不进公开索引；正文只用后端返回的 heading/body，不展示任何分数。
 */

export const metadata: Metadata = {
  title: '合盘报告 · Synastry report',
  robots: { index: false, follow: false },
};

type Dim = { key?: string; heading?: string; body?: string };

type SynastryContent = {
  version?: string;
  summary?: string;
  bandLabel?: string;
  dims?: Dim[];
  advice?: string[];
  disclaimer?: string;
};

type SynastryRow = {
  id: string;
  pair_label: string | null;
  language: string | null;
  content: SynastryContent | null;
  created_at: string;
};

/** 服务端按 UTC 截取日期，避免时区导致的日期偏移。 */
function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}

const pad = (n: number) => String(n).padStart(2, '0');

export default async function SynastryReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from('synastry_reports')
    .select('id, pair_label, language, content, created_at')
    .eq('id', id)
    .maybeSingle();

  const row = (data as SynastryRow | null) ?? null;
  if (!row) notFound();

  // 报告正文的语言在生成时固定，界面文案跟随它，避免与正文混语言。
  const lang: Lang = isLang(row.language) ? row.language : 'zh';
  const ui = SYNASTRY_UI[lang].report;

  const content: SynastryContent = row.content ?? {};
  const dims = Array.isArray(content.dims) ? content.dims : [];
  const advice = Array.isArray(content.advice) ? content.advice : [];
  const pairLabel = row.pair_label?.trim() || ui.pairFallback;
  const adviceNo = pad(dims.length + 2);

  // 卡片上只放一句结论：取正文首句，超长截断，避免把整段文字画成一整块。
  const firstSentence =
    (content.summary?.trim() || dims[0]?.body?.trim() || pairLabel).match(/^[^。！？.!?]*[。！？.!?]?/)?.[0]?.trim() ||
    pairLabel;
  const shareHeadline = firstSentence.length > 96 ? `${firstSentence.slice(0, 96)}…` : firstSentence;

  return (
    <div className="report" style={{ paddingTop: 112 }}>
      <div className="report-wrap">
        <header>
          <p className="label">
            <span className="cn">{ui.eyebrow}</span>
            <span className="en">Synastry report</span>
          </p>
          <h1 style={{ margin: 0, fontSize: 'clamp(28px, 3.6vw, 40px)', fontWeight: 400, letterSpacing: '.04em', lineHeight: 1.4 }}>
            {pairLabel}
          </h1>
          <p style={{ margin: '14px 0 0', fontSize: 12, letterSpacing: '.14em', color: 'rgba(244,238,225,.5)' }}>
            {ui.generated} · {formatDate(row.created_at)}
          </p>
        </header>

        <section className="chapter">
          <div className="ch-head">
            <span className="ch-no">01</span>
            <h2>{content.bandLabel}</h2>
          </div>
          <p className="ch-body">{content.summary}</p>
        </section>

        {/* 生成分享卡片：图上只有这一句结论 + 站点二维码，不含任何分数。 */}
        <div style={{ marginTop: 20, marginBottom: 8 }}>
          <ShareCard lang={lang} headline={shareHeadline} surface="synastry_report" />
        </div>

        {dims.map((dim, i) => (
          <section className="chapter" key={dim.key ?? String(i)}>
            <div className="ch-head">
              <span className="ch-no">{pad(i + 2)}</span>
              <h2>{dim.heading}</h2>
            </div>
            <p className="ch-body">{dim.body}</p>
          </section>
        ))}

        {advice.length > 0 && (
          <section className="chapter">
            <div className="ch-head">
              <span className="ch-no">{adviceNo}</span>
              <h2>{ui.adviceTitle}</h2>
            </div>
            <div className="ch-body">
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 14 }}>
                {advice.map((item, i) => (
                  <li key={i} style={{ borderLeft: '1px solid rgba(244,238,225,.2)', paddingLeft: 16 }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="chapter">
          <div className="ch-head">
            <span className="ch-no">—</span>
            <h2>{ui.disclaimerTitle}</h2>
          </div>
          <div className="ch-body">
            <p>{content.disclaimer}</p>
          </div>
          <p className="fineprint">{ui.fine}</p>
        </section>

        <div style={{ marginTop: 40 }}>
          <Link href="/synastry/new" className="btn">
            {ui.back}
            <span className="arw" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}