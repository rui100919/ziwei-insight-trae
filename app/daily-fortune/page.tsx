import type { Metadata } from 'next';
import { headers } from 'next/headers';
import DailyClient from './client';
import { copy } from '@/lib/daily/copy';
import { langUrl,langAlternates,resolveLang,seoRobots } from '@/lib/seo';
import type { Lang } from '@/lib/i18n';
const desc:Record<Lang,string>={
 zh:'免费查看个人八字每日运势、未来7天与30天的事业、财务、感情和生活提醒；手机日历可一次订阅。仅供参考。',
 en:'Free personal daily BaZi readings for today, tomorrow and the next 7 or 30 days, with practical reflections and an optional calendar trial.',
 es:'Lecturas personales diarias de BaZi gratuitas para hoy, mañana y los próximos 7 o 30 días, con reflexiones prácticas y calendario opcional.',
 fr:'Lectures personnelles gratuites de BaZi pour aujourd’hui, demain et les 7 ou 30 prochains jours, avec réflexions et calendrier facultatif.',
 de:'Kostenlose persönliche BaZi-Tagesdeutung für heute, morgen und die nächsten 7 oder 30 Tage, mit praktischen Anregungen und optionalem Kalender.',
 ja:'四柱推命の今日・明日・今後7日間または30日間の無料解読。日々の提案と任意のカレンダー購読。参考のみ。',
 ko:'오늘·내일·향후 7일 또는 30일의 무료 개인 사주 일일 해석과 생활 제안, 선택형 달력 구독. 참고용.'
};
export async function generateMetadata({searchParams}:{searchParams:Promise<{lang?:string}>}):Promise<Metadata>{
 const lang=resolveLang((await searchParams).lang,(await headers()).get('accept-language'));
 return {title:copy.title[lang]+' · BaZi',description:desc[lang],alternates:{canonical:langUrl('/daily-fortune',lang),languages:langAlternates('/daily-fortune')},robots:seoRobots()}
}
export default function Page(){return <DailyClient/>}
