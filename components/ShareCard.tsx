'use client';

import { useRef, useState } from 'react';
import QRCode from 'qrcode';
import { trackEvent, E } from '@/lib/analytics';
import type { Lang } from '@/lib/i18n';

/**
 * 分享卡片：浏览器内用 canvas 现画 1080×1620 竖版图，不发任何请求。
 * 与归档旧版的差别：
 *  - 域名取当前站点，不再写死；
 *  - 图内含二维码与带 UTM 的短链，别人存图后仍能回到站内；
 *  - 上报 share_card_created，可统计分享意愿。
 */

type Copy = { action: string; working: string; done: string; kicker: string; tagline: string };

const S: Record<Lang, Copy> = {
  zh: { action: '生成分享卡片', working: '生成中…', done: '已保存', kicker: '合盘 · 关系结构', tagline: '30 秒免费看你们的关系结构' },
  en: { action: 'Create share card', working: 'Rendering…', done: 'Saved', kicker: 'Synastry · relationship pattern', tagline: 'See your relationship pattern free in 30s' },
  es: { action: 'Crear tarjeta', working: 'Generando…', done: 'Guardado', kicker: 'Sinastría · patrón de relación', tagline: 'Mira tu patrón de relación gratis en 30s' },
  fr: { action: 'Créer la carte', working: 'Génération…', done: 'Enregistré', kicker: 'Synastrie · schéma relationnel', tagline: 'Votre schéma relationnel gratuit en 30s' },
  de: { action: 'Karte erstellen', working: 'Wird erzeugt…', done: 'Gespeichert', kicker: 'Synastrie · Beziehungsmuster', tagline: 'Beziehungsmuster kostenlos in 30 Sek.' },
  ja: { action: '共有カードを作成', working: '生成中…', done: '保存しました', kicker: '合盤 · 関係の構造', tagline: '30秒で関係の構造を無料で' },
  ko: { action: '공유 카드 만들기', working: '생성 중…', done: '저장됨', kicker: '합반 · 관계 구조', tagline: '30초 만에 관계 구조 무료로 보기' },
};

const W = 1080;
const H = 1620;

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const ch of Array.from(text)) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxW && line) {
      out.push(line);
      line = ch;
      if (out.length === maxLines) return out;
    } else {
      line = test;
    }
  }
  if (line && out.length < maxLines) out.push(line);
  return out;
}

async function drawCard(opts: { headline: string; kicker: string; tagline: string; url: string }) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const gold = '#c6a462';
  const cream = '#f2ece0';

  ctx.fillStyle = '#0d0b09';
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, H * 0.38, 60, W / 2, H * 0.38, W * 0.85);
  glow.addColorStop(0, 'rgba(198,164,98,0.16)');
  glow.addColorStop(0.55, 'rgba(198,164,98,0.05)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(198,164,98,0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(198,164,98,0.85)';
  ctx.font = '500 26px "Helvetica Neue", Arial, sans-serif';
  ctx.save();
  ctx.letterSpacing = '8px';
  ctx.fillText('ZI WEI INSIGHT', W / 2, 168);
  ctx.restore();

  // 命盘环（装饰，不承载真实盘面数据）
  ctx.save();
  ctx.translate(W / 2, H * 0.36);
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, 0, 280 - i * 58, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(198,164,98,${0.26 - i * 0.06})`;
    ctx.lineWidth = i === 0 ? 1.6 : 1;
    ctx.stroke();
  }
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 222, Math.sin(a) * 222);
    ctx.lineTo(Math.cos(a) * 280, Math.sin(a) * 280);
    ctx.strokeStyle = 'rgba(198,164,98,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(198,164,98,0.9)';
  ctx.font = '500 24px "Helvetica Neue", Arial, sans-serif';
  ctx.save();
  ctx.letterSpacing = '4px';
  ctx.fillText(opts.kicker.toUpperCase(), W / 2, H * 0.36 - 20);
  ctx.restore();

  ctx.fillStyle = cream;
  ctx.font = '700 70px "Songti SC", "Noto Serif SC", Georgia, serif';
  const lines = wrapText(ctx, opts.headline, W - 220, 3);
  let y = H * 0.55 - ((lines.length - 1) * 88) / 2;
  for (const l of lines) {
    ctx.fillText(l, W / 2, y);
    y += 88;
  }

  ctx.beginPath();
  ctx.moveTo(W / 2 - 40, H * 0.70);
  ctx.lineTo(W / 2 + 40, H * 0.70);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.stroke();

  const qr = await QRCode.toDataURL(opts.url, {
    margin: 1,
    width: 240,
    color: { dark: '#0d0b09', light: '#f2ece0' },
  });
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('qr load failed'));
    img.src = qr;
  });
  const qrSize = 200;
  ctx.fillStyle = '#f2ece0';
  ctx.fillRect(W / 2 - qrSize / 2 - 12, H * 0.74, qrSize + 24, qrSize + 24);
  ctx.drawImage(img, W / 2 - qrSize / 2, H * 0.74 + 12, qrSize, qrSize);

  ctx.fillStyle = 'rgba(242,236,224,0.62)';
  ctx.font = '400 28px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(opts.tagline, W / 2, H - 120);

  ctx.fillStyle = gold;
  ctx.font = '500 26px "Helvetica Neue", Arial, sans-serif';
  const host = opts.url.replace(/^https?:\/\//, '').split('?')[0];
  ctx.fillText(host, W / 2, H - 72);

  return canvas;
}

export function ShareCard({
  lang,
  headline,
  path = '/synastry/new',
  className = 'btn-ghost',
  surface = 'synastry_report',
}: {
  lang: Lang;
  headline: string;
  path?: string;
  className?: string;
  surface?: string;
}) {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const timer = useRef<number | null>(null);
  const s = S[lang];

  async function run() {
    if (state === 'busy') return;
    setState('busy');
    try {
      const url = new URL(path, window.location.origin);
      url.searchParams.set('utm_source', 'share_card');
      url.searchParams.set('utm_medium', 'image');

      const canvas = await drawCard({ headline, kicker: s.kicker, tagline: s.tagline, url: url.toString() });
      if (!canvas) throw new Error('no canvas');
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
      if (!blob) throw new Error('no blob');

      const file = new File([blob], 'ziwei-synastry.png', { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };

      if (nav.canShare?.({ files: [file] })) {
        await nav.share({ files: [file], title: s.kicker, text: s.tagline });
      } else {
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        a.download = 'ziwei-synastry.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
      }

      trackEvent(E.SHARE_CARD_CREATED, { lang, surface });
      setState('done');
      timer.current = window.setTimeout(() => setState('idle'), 2600);
    } catch {
      setState('idle');
    }
  }

  return (
    <button type="button" onClick={run} className={className} aria-busy={state === 'busy'}>
      {state === 'busy' ? s.working : state === 'done' ? s.done : s.action}
    </button>
  );
}