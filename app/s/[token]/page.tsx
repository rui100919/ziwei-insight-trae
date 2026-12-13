'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useLang } from '@/components/LangProvider';
import type { Lang } from '@/lib/i18n';
import { SHARE_UI } from '@/lib/synastry/ui-me';

interface SharePayload {
  partnerView: string;
  lang?: Lang;
}

/** 分享页：只展示对方命盘里「对伴侣的期待」这一段，不含任何出生资料。 */
export default function SharePage() {
  const params = useParams<{ token: string }>();
  const token = Array.isArray(params?.token) ? params.token[0] : params?.token;
  const { lang, setLang } = useLang();
  const ui = SHARE_UI[lang];

  const [payload, setPayload] = useState<SharePayload | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`/api/synastry/share?token=${encodeURIComponent(token)}`);
        if (!res.ok) {
          if (alive) setNotFound(true);
          return;
        }
        const data = (await res.json()) as SharePayload;
        if (!alive) return;
        // 分享者写入时使用的语言优先，其次保留当前界面语言。
        if (data.lang) setLang(data.lang);
        setPayload({ partnerView: String(data.partnerView ?? ''), lang: data.lang });
      } catch {
        if (alive) setNotFound(true);
      }
    })();
    return () => {
      alive = false;
    };
    // setLang 来自 Provider，引用稳定
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="page">
      <div className="page-bg" aria-hidden="true" />
      <div className="wrap">
        <p className="label">
          <span className="cn">{ui.eyebrow}</span>
          <span className="en">Synastry Share</span>
        </p>

        {notFound ? (
          <p style={{ margin: '28px 0 0', fontSize: 14, lineHeight: 2.05, color: 'var(--muted)' }}>{ui.expired}</p>
        ) : !payload ? (
          <p style={{ margin: '28px 0 0', fontSize: 14, lineHeight: 2.05, color: 'var(--muted)' }}>{ui.loading}</p>
        ) : (
          <>
            <h1
              style={{
                margin: 0,
                maxWidth: 760,
                fontSize: 'clamp(26px, 3.4vw, 44px)',
                lineHeight: 1.4,
                fontWeight: 400,
                letterSpacing: '.03em',
                color: '#f5eedf',
              }}
            >
              {ui.title}
            </h1>
            <p style={{ margin: '22px 0 0', maxWidth: 620, fontSize: 13, lineHeight: 2, color: 'var(--muted)' }}>
              {ui.intro}
            </p>

            <blockquote
              style={{
                margin: '34px 0 0',
                maxWidth: 680,
                padding: '22px 24px',
                borderLeft: '1px solid rgba(214,178,94,.5)',
                fontSize: 15,
                lineHeight: 2.1,
                color: '#f0e7d4',
              }}
            >
              {payload.partnerView}
            </blockquote>

            <div style={{ marginTop: 40 }}>
              <Link href="/synastry/new" className="btn">
                {ui.cta}
                <span className="arw" aria-hidden="true">→</span>
              </Link>
              <p className="fine" style={{ marginTop: 14 }}>{ui.ctaHint}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}