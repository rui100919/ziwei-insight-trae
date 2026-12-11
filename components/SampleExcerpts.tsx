'use client';

import { useId, useState } from 'react';
import { t, type Lang } from '@/lib/i18n';

/**
 * 首屏样例：默认只展开「金钱」和「关系」两段，性格与职业折叠。
 * 这两段最容易让访客对号入座，也正好对应标题里的 money / relationships；
 * 折叠其余两段可把首屏高度压在一屏上下。
 *
 * 折叠区用 grid-template-rows 0fr → 1fr 过渡，而非条件渲染或 display:none：
 * 1. 按钮放在折叠区之前，展开/收起时按钮位置不动，不会点空；
 * 2. 文案始终在 HTML 里，爬虫和页内搜索都能看到；
 * 3. 高度能真实过渡，收起不会瞬移。
 */
export function SampleExcerpts({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const moreId = useId();
  const prefix = t(lang, 'samplePrefix');

  return (
    <>
      <figure className="guide-sample">
        <figcaption>
          {prefix} · {t(lang, 'sampleTag4')}
        </figcaption>
        <p>{t(lang, 'sampleExcerpt4')}</p>
      </figure>

      <figure className="guide-sample">
        <figcaption>
          {prefix} · {t(lang, 'sampleTag3')}
        </figcaption>
        <p>{t(lang, 'sampleExcerpt3')}</p>
      </figure>

      <button
        type="button"
        className="guide-sample-toggle"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={moreId}
        /* 「收起」单独读出来没有对象，展开态补一句完整说明 */
        aria-label={open ? t(lang, 'sampleLessLabel') : undefined}
      >
        {open ? t(lang, 'sampleLess') : t(lang, 'sampleMore')}
      </button>

      <div id={moreId} className={open ? 'guide-sample-more is-open' : 'guide-sample-more'} aria-hidden={!open}>
        <div className="guide-sample-more-inner">
          <figure className="guide-sample">
            <figcaption>
              {prefix} · {t(lang, 'sampleTag1')}
            </figcaption>
            <p>{t(lang, 'sampleExcerpt1')}</p>
          </figure>

          <figure className="guide-sample">
            <figcaption>
              {prefix} · {t(lang, 'sampleTag2')}
            </figcaption>
            <p>{t(lang, 'sampleExcerpt2')}</p>
          </figure>
        </div>
      </div>
    </>
  );
}