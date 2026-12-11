'use client';

import { useState } from 'react';
import { t, type Lang } from '@/lib/i18n';

/**
 * 首屏样例：默认只展开「金钱」和「关系」两段，性格与职业折叠。
 * 这两段最容易让访客对号入座，也正好对应标题里的 money / relationships；
 * 折叠其余两段可把首屏高度压在一屏上下。
 */
export function SampleExcerpts({ lang, labelPrefix }: { lang: Lang; labelPrefix: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <figure className="guide-sample">
        <figcaption>
          {labelPrefix} · {t(lang, 'sampleTag4')}
        </figcaption>
        <p>{t(lang, 'sampleExcerpt4')}</p>
      </figure>

      <figure className="guide-sample">
        <figcaption>
          {labelPrefix} · {t(lang, 'sampleTag3')}
        </figcaption>
        <p>{t(lang, 'sampleExcerpt3')}</p>
      </figure>

      {open && (
        <>
          <figure className="guide-sample">
            <figcaption>
              {labelPrefix} · {t(lang, 'sampleTag1')}
            </figcaption>
            <p>{t(lang, 'sampleExcerpt1')}</p>
          </figure>

          <figure className="guide-sample">
            <figcaption>
              {labelPrefix} · {t(lang, 'sampleTag2')}
            </figcaption>
            <p>{t(lang, 'sampleExcerpt2')}</p>
          </figure>
        </>
      )}

      <button
        type="button"
        className="guide-sample-toggle"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        {open ? t(lang, 'sampleLess') : t(lang, 'sampleMore')}
      </button>
    </>
  );
}