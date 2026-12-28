import type { Metadata } from 'next';
import type { Lang } from '@/lib/i18n';
import { langAlternates, langUrl, resolveLang, seoRobots } from '@/lib/seo';
import Client from './ChartNewClient';

/** 壳页：强制按请求渲染，避免静态预渲染被缓存长期命中后仍展示旧版表单。 */
export const dynamic = 'force-dynamic';

/** 排盘页是自然搜索的主要落地页，标题直接对准「free chart / 免费排盘」这类词。 */
const META: Record<Lang, { title: string; description: string }> = {
  zh: {
    title: '免费紫微斗数排盘 · 无需注册',
    description: '填写出生日期、时间与地点，用开源引擎精确排出紫微斗数命盘，免费查看十二宫与主星骨架，无需注册。',
  },
  en: {
    title: 'Free Zi Wei Dou Shu Chart Calculator (ZWDS)',
    description:
      'Free Zi Wei Dou Shu (ZWDS) chart calculator: enter birth date, local time and city. See twelve palaces and a basic reading. No sign-up. For cultural reference only.',
  },
  es: {
    title: 'Carta de Zi Wei Dou Shu gratis · sin registro',
    description:
      'Introduce tu fecha, hora y lugar de nacimiento para calcular tu carta de Zi Wei Dou Shu con un motor de código abierto. Consulta los doce palacios y las estrellas principales gratis, sin registro.',
  },
  fr: {
    title: 'Thème Zi Wei Dou Shu gratuit · sans inscription',
    description:
      'Saisissez votre date, heure et lieu de naissance pour calculer votre thème Zi Wei Dou Shu avec un moteur open source. Les douze palais et les étoiles principales sont visibles gratuitement, sans inscription.',
  },
  de: {
    title: 'Kostenloses Zi-Wei-Dou-Shu-Horoskop · ohne Registrierung',
    description:
      'Gib Geburtsdatum, Uhrzeit und Ort ein und berechne dein Zi-Wei-Dou-Shu-Horoskop mit einer Open-Source-Engine. Die zwölf Paläste und Hauptsterne sind kostenlos sichtbar – ohne Registrierung.',
  },
  ja: {
    title: '紫微斗数 無料命盤作成 · 登録不要',
    description:
      '生年月日・時刻・出生地を入力すると、オープンソースエンジンで紫微斗数の命盤を精密に作成します。十二宮と主星の骨格を登録なしで無料確認できます。',
  },
  ko: {
    title: '자미두수 명반 무료 만들기 · 회원가입 없이',
    description:
      '생년월일, 출생 시간, 출생지를 입력하면 오픈소스 엔진으로 자미두수 명반을 계산해 드립니다. 회원가입 없이 열두 궁과 주성을 무료로 확인할 수 있습니다.',
  },
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}): Promise<Metadata> {
  // 语言：?lang= 优先（站内链接、外链分享都带它），其次 Accept-Language。
  // 这样 /chart/new?lang=en 的首个 HTML 就是英文标题与英文 canonical，而不是中文版加一堆 hreflang。
  const sp = await searchParams;
  // 不用 Accept-Language 兜底：服务端不猜语言，保证 <html lang>、标题与正文口径一致。
  const lang = resolveLang(sp.lang, null);
  const meta = META[lang];
  const url = langUrl('/chart/new', lang);
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: url, languages: langAlternates('/chart/new') },
    robots: seoRobots(),
    openGraph: {
      type: 'website',
      url,
      siteName: 'Zi Wei Insight',
      title: meta.title,
      description: meta.description,
    },
  };
}

export default async function Page({ searchParams }: {
  searchParams: Promise<{ time?: string; full?: string }>;
}) {
  const params = await searchParams;
  const unknown = params.time === 'unknown' && params.full !== '1';
  return <Client key={unknown ? 'unknown' : 'standard'} startUnknown={unknown} />;
}