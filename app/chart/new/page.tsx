import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { normalizeLang, type Lang } from '@/lib/i18n';
import Client from './ChartNewClient';

/** 壳页：强制按请求渲染，避免静态预渲染被缓存长期命中后仍展示旧版表单。 */
export const dynamic = 'force-dynamic';

/**
 * 语言按请求头猜测（用户选择保存在 localStorage，服务端读不到），
 * 只用于生成静态 <title>/<description>；正文多语言由客户端 useLang() 渲染。
 */
async function detectLang(): Promise<Lang> {
  try {
    const h = await headers();
    const accept = h.get('accept-language');
    if (accept) return normalizeLang(accept.split(',')[0]);
  } catch {
    // headers() 在部分渲染上下文不可用，回退默认语言。
  }
  return 'en';
}

/** 排盘页是自然搜索的主要落地页，标题直接对准「free chart / 免费排盘」这类词。 */
const META: Record<Lang, { title: string; description: string }> = {
  zh: {
    title: '免费紫微斗数排盘 · 无需注册',
    description: '填写出生日期、时间与地点，用开源引擎精确排出紫微斗数命盘，免费查看十二宫与主星骨架，无需注册。',
  },
  en: {
    title: 'Free Zi Wei Dou Shu Chart Calculator · No Sign-up',
    description:
      'Enter your birth date, time and place to calculate your Zi Wei Dou Shu (Purple Star Astrology) chart with an open-source engine. See the twelve palaces and core stars free — no sign-up needed.',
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

export async function generateMetadata(): Promise<Metadata> {
  const lang = await detectLang();
  const meta = META[lang];
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: '/chart/new', languages: { ko: '/ko/chart/new', 'x-default': '/chart/new' } },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'website',
      url: '/chart/new',
      siteName: 'Zi Wei Insight',
      title: meta.title,
      description: meta.description,
    },
  };
}

export default function Page() {
  return <Client />;
}