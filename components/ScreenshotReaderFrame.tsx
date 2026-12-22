'use client';

import { useEffect, useRef, useState } from 'react';
import { trackOnce } from '@/lib/analytics';

export function ScreenshotReaderFrame({ language = 'en' }: { language?: 'en' | 'zh' }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const data = event.data;
      if (!data || data.channel !== 'ziwei-screenshot-v1') return;
      if (data.kind === 'resize' && Number.isFinite(data.value)) {
        setHeight(Math.min(3500, Math.max(310, Math.ceil(data.value))));
      } else if (data.kind === 'completed' && data.value === 'image') {
        trackOnce('screenshot-first-reading', 'screenshot_reading_completed');
      }
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, []);
  return (
    <iframe
      ref={frame}
      title={language === 'zh' ? '命盘截图识别工具' : 'Zi Wei chart screenshot reader'}
      src={language === 'zh' ? '/tools/ziwei-screenshot/index.zh.html' : '/tools/ziwei-screenshot/index.html'}
      referrerPolicy="no-referrer"
      className="block h-[1100px] w-full rounded-xl border-0 bg-[#101725] sm:h-[630px]"
      style={height ? { height } : undefined}
    />
  );
}

