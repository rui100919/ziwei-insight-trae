import type { Metadata } from 'next';
import Client from './FullPreviewClient';
import SampleDigest from '@/components/sample/SampleDigest';
import SampleDigestLang from '@/components/sample/SampleDigestLang';
import { isLang, type Lang } from '@/lib/i18n';
import { langAlternates, langUrl, resolveLang, seoRobots } from '@/lib/seo';

/** 样品页是唯一有实质内容的公开页，各语言的标题与描述按 ?lang= 输出。 */
const META: Record<Lang, { title: string; description: string }> = {
  zh: {
    title: '完整报告样品 · 十二宫逐宫解读',
    description:
      '紫微斗数完整报告样品：十二宫逐宫解读、十二段大限与当前阶段，排盘由开源引擎计算，解读只基于命盘事实。先看样品，再决定是否生成自己的报告。',
  },
  en: {
    title: 'Full Report Sample · Every Palace Explained',
    description:
      'A sample of the full Zi Wei Dou Shu report: all twelve palaces, the twelve major phases and your current stage. Charts are computed by an open-source engine; readings use only chart facts.',
  },
  es: {
    title: 'Muestra del informe completo · doce palacios',
    description:
      'Muestra del informe completo de Zi Wei Dou Shu: los doce palacios, las doce etapas y tu etapa actual. La carta se calcula con un motor de código abierto y la lectura solo usa hechos de la carta.',
  },
  fr: {
    title: 'Exemple de rapport complet · douze palais',
    description:
      'Un exemple du rapport complet Zi Wei Dou Shu : les douze palais, les douze grandes périodes et votre période actuelle. Le thème est calculé par un moteur open source, la lecture ne s’appuie que sur les faits du thème.',
  },
  de: {
    title: 'Vollbericht-Beispiel · zwölf Paläste',
    description:
      'Ein Beispiel des vollständigen Zi-Wei-Dou-Shu-Berichts: die zwölf Paläste, die zwölf großen Phasen und deine aktuelle Phase. Das Horoskop berechnet eine Open-Source-Engine, die Deutung nutzt nur Fakten des Horoskops.',
  },
  ja: {
    title: '完全版レポートのサンプル · 十二宮を一宮ずつ',
    description:
      '紫微斗数・完全版レポートのサンプルです。十二宮それぞれの解釈、十二の大限と現在の段階を収録。命盤はオープンソースのエンジンで計算し、解釈は命盤の事実だけに基づきます。',
  },
  ko: {
    title: '전체 리포트 샘플 · 열두 궁 해석',
    description:
      '자미두수 전체 리포트 샘플입니다. 열두 궁 해석, 열두 대운과 현재 단계를 담았습니다. 명반은 오픈소스 엔진으로 계산하고 해석은 명반의 사실만 사용합니다.',
  },
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const lang = resolveLang(sp.lang, null);
  const meta = META[lang];
  const url = langUrl('/full-preview', lang);
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: url, languages: langAlternates('/full-preview') },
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

/**
 * 壳页：强制按请求渲染。
 * 页面内容全在客户端组件里，静态预渲染只会生成一层壳；
 * 一旦被缓存长期命中，部署后用户仍会拿到旧壳与旧 chunk。
 */
export const dynamic = 'force-dynamic';

/**
 * 服务端样例按 ?lang= 输出对应语言。
 * 之前无论 ?lang= 是什么都渲染中文样例，切到法语/德语/日语后正文里会突然出现一段中文；
 * 服务端读不到 localStorage，只能靠查询参数（与 LangProvider 的口径一致）。
 */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.lang) ? sp.lang[0] : sp.lang;
  const lang: Lang = isLang(raw) ? raw : 'zh';
  return <Client digest={lang === 'zh' ? <SampleDigest /> : <SampleDigestLang lang={lang} />} />;
}
