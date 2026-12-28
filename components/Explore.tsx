'use client';
import Link from 'next/link';
import {useState, type ReactNode} from 'react';
import {PALACE_LABELS, type Lang} from '@/lib/i18n';
import {AREA} from '@/lib/palace-teaser';

const copy:Record<Lang,string[]> = {
 zh:['你也可以看：','两人合盘','2027 流年','不知道出生时辰？','一张盘，十二个侧面。','选择一个宫位，看看它代表什么。','示意图，不是个人命盘','从两个人的相处方式，了解沟通与期待。','看看丁未年的四化如何落在命盘上。','了解如何根据已知信息缩小出生时辰范围。','继续探索','宫位含义示例'],
 en:['Explore','Compatibility','2027 forecast','Unsure of your birth time?','One chart, twelve perspectives','Select a life area to explore it.','Illustration only · Not your chart','Explore communication and expectations in a relationship.','See how the four annual transformations work.','Learn how to narrow down a possible birth time.','Explore more','About this palace'],
 es:['Explora','Compatibilidad','2027 (EN)','¿No sabes a qué hora naciste?','Una carta, doce ámbitos','Elige un ámbito para conocerlo.','Ejemplo ilustrativo, no es tu carta','Explora la comunicación y las expectativas en pareja.','Descubre las cuatro transformaciones del año.','Aprende a acotar tu hora de nacimiento.','Más recursos','Qué representa'],
 fr:['À voir','Compatibilité','2027 (EN)','Heure de naissance inconnue ?','Douze facettes de votre thème','Choisissez un domaine à explorer.','Illustration, sans données personnelles','Explorez les attentes et le dialogue dans une relation.','Découvrez les quatre transformations annuelles.','Apprenez à préciser votre heure de naissance.','Pour aller plus loin','Ce palais évoque'],
 de:['Mehr','Partnerschaft','2027 (EN)','Geburtszeit unbekannt?','Eine Karte, zwölf Lebensbereiche','Wähle einen Bereich aus.','Beispiel ohne persönliche Daten','Entdecke, wie ihr miteinander redet und was ihr erwartet.','Lerne die vier Wandlungen des Jahres kennen.','So kannst du deine Geburtszeit eingrenzen.','Weitere Themen','Dieser Bereich steht für'],
 ja:['関連情報','二人の相性','2027年の運勢（英語）','生まれた時間がわからない？','命盤を読み解く十二の宮','宮を選ぶと意味が表示されます。','解説用の図です。個人の命盤ではありません。','二人の対話や期待の違いを考えます。','一年の四化の読み方を紹介します。','出生時刻の候補を絞る方法を紹介します。','さらに詳しく','宮の意味'],
 ko:['더 보기','두 사람의 궁합','2027년 (영어)','태어난 시간을 모르시나요?','명반으로 보는 열두 영역','궁을 선택해 의미를 확인하세요.','개인 명반이 아닌 설명용 그림입니다.','서로의 소통 방식과 기대를 살펴보세요.','한 해의 사화를 읽는 방법을 알아보세요.','출생 시간의 범위를 좁히는 방법을 알아보세요.','관련 주제','궁의 의미']
};
function Explore({lang}:{lang:Lang}){
 const c=copy[lang];
 const links=[lang==='zh'?'/synastry':'/synastry?lang='+lang,lang==='zh'?'/liunian/2027':'/en/2027-zi-wei-forecast',lang==='en'?'/en/unknown-birth-time':'/chart/new?lang='+lang+'&time=unknown'];
 return <nav className="v7-pills" aria-label={c[10]}>
 <span>{c[0]}</span>
 {links.map((href,i)=><Link key={href} href={href} prefetch={false}>
 <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5">
 {i===0?<><circle cx="8" cy="12" r="6"/><circle cx="16" cy="12" r="6"/></>:i===1?<><path d="M1 19L9 9l5 6 4-4 5 8Z"/><circle cx="15" cy="6" r="3"/></>:<><circle cx="12" cy="12" r="10"/><path d="M12 5v7l5 3"/></>}</svg>
 {c[i+1]}</Link>)}</nav>
}

const questions:Record<Lang,string[]>={
  "zh": [
    "遇到新的机会时，你更习惯主动尝试，还是先观察、再做决定？",
    "和同辈一起解决问题时，你有哪些比较自然的沟通习惯？",
    "发生分歧时，你更需要及时沟通，还是先冷静一下再谈？",
    "面对需要耐心培养的事，你是喜欢制定计划，还是边做边调整？",
    "你更喜欢稳定的收入与储蓄，还是愿意尝试不同的收入来源？",
    "忙碌的时候，你如何留意自己的休息与日常生活习惯？",
    "到了一个陌生城市，你最先想建立什么样的生活节奏？",
    "在团队中，你更习惯主动联系别人，还是等待信任慢慢建立？",
    "你更喜欢专注专业技能，还是组织协调、与人合作？",
    "你更看重稳定的居住环境，还是自由更换生活地点？",
    "什么样的休息让你真正恢复精力，而不只是暂时分心？",
    "你做重要决定时，会更愿意听取家人的意见，还是自己判断？"
  ],
  "en": [
    "When a new opportunity comes up, do you tend to jump in or take time to weigh it?",
    "What helps you collaborate comfortably with people at a similar stage of life?",
    "In a disagreement, do you prefer talking right away or having space before reconnecting?",
    "When supporting someone or working on a long-term project, what kind of patience comes naturally?",
    "Do you value steady saving and predictable income, or flexibility in how you earn?",
    "During busy periods, how do you make time for rest and everyday care?",
    "When moving somewhere new, what helps you settle into a comfortable routine?",
    "In a new team, do you reach out quickly or build trust gradually?",
    "Do you enjoy deep specialist work, or bringing people together to solve problems?",
    "Does a familiar home base matter most, or do you enjoy flexibility?",
    "Which activities leave you feeling rested and more like yourself?",
    "How do you balance advice from family with making independent choices?"
  ],
  "es": [
    "¿Cómo tomas decisiones?",
    "¿Qué apoyo compartes con tus iguales?",
    "¿Cómo expresas lo que necesitas?",
    "¿Qué quieres cultivar con paciencia?",
    "¿Cómo organizas tus gastos?",
    "¿Qué te ayuda a descansar?",
    "¿Cómo te adaptas al cambio?",
    "¿A quién pides ayuda?",
    "¿Cómo prefieres trabajar?",
    "¿Qué te hace sentir en casa?",
    "¿Qué te da calma?",
    "¿Qué aprendiste de tus mayores?"
  ],
  "fr": [
    "Comment prenez-vous vos décisions ?",
    "Comment vous entraidez-vous entre proches ?",
    "Comment exprimez-vous vos besoins ?",
    "À quoi consacrez-vous du temps ?",
    "Comment gérez-vous vos dépenses ?",
    "Comment prenez-vous soin de vous ?",
    "Comment vous adaptez-vous au changement ?",
    "À qui demandez-vous conseil ?",
    "Comment aimez-vous travailler ?",
    "Où vous sentez-vous chez vous ?",
    "Que faites-vous pour vous détendre ?",
    "Que retenez-vous de vos aînés ?"
  ],
  "de": [
    "Wie triffst du Entscheidungen?",
    "Wie unterstützt ihr einander?",
    "Wie sprichst du über deine Bedürfnisse?",
    "Was möchtest du langfristig fördern?",
    "Wie planst du deine Ausgaben?",
    "Wie erholst du dich?",
    "Wie gehst du mit Veränderungen um?",
    "Wen bittest du um Rat?",
    "Wie arbeitest du am liebsten?",
    "Wo fühlst du dich zu Hause?",
    "Was gibt dir Ruhe?",
    "Was hast du von Älteren gelernt?"
  ],
  "ja": [
    "大事なことをどう決めますか？",
    "同世代とどう支え合いますか？",
    "希望をどう伝えますか？",
    "時間をかけて何を育てたいですか？",
    "支出をどう管理しますか？",
    "どう休んでいますか？",
    "新しい環境にどう慣れますか？",
    "誰に相談しますか？",
    "どんな働き方が合いますか？",
    "どこで安心できますか？",
    "何をすると心が安らぎますか？",
    "年長者から何を学びましたか？"
  ],
  "ko": [
    "중요한 결정을 어떻게 내리나요?",
    "또래와 어떻게 돕고 지내나요?",
    "원하는 것을 어떻게 말하나요?",
    "무엇을 꾸준히 키워 가고 싶나요?",
    "지출을 어떻게 관리하나요?",
    "어떻게 쉬나요?",
    "변화에 어떻게 적응하나요?",
    "누구에게 조언을 구하나요?",
    "어떤 방식으로 일할 때 편한가요?",
    "어디에서 편안함을 느끼나요?",
    "마음이 편해지는 순간은 언제인가요?",
    "어른들에게 무엇을 배웠나요?"
  ]
};
export function HomeIntro({lang,children}:{lang:Lang;children:ReactNode}){
 const [index,select]=useState(0), c=copy[lang], labels=PALACE_LABELS[lang];
 const key=index===7?'仆役':PALACE_LABELS.zh[index];
 const point=(r:number,deg:number)=>[230+r*Math.cos(deg*Math.PI/180),230+r*Math.sin(deg*Math.PI/180)].join(' ');
 return <section className="v7-intro" id="top"><div className="v7-grid">
 <div className="v7-copy">{children}<Explore lang={lang}/></div>
 <div className="v7-wheel"><h2>{c[4]}</h2><p>{c[5]}</p>
 <div className="wheel-face"><svg viewBox="0 0 460 460" role="group" aria-label={c[4]}>
 <circle cx="230" cy="230" r="224" fill="none" stroke="#98765a" strokeDasharray="2 6"/>
 {labels.map((label,i)=>{
 const a=-90-i*30,[x,y]=point(160,a).split(' ');
 return <g key={i} role="button" tabIndex={0} aria-label={label} aria-pressed={index===i} onClick={()=>select(i)}
 onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault(); select(i)}}}>
 <path d={['M',point(215,a-14.6),'A215 215 0 0 1',point(215,a+14.6),'L',point(106,a+14.6),'A106 106 0 0 0',point(106,a-14.6),'Z'].join(' ')}/>
 <text x={x} y={y} dy=".35em" fontSize={label.length>8?13:label.length>4?15:18} textLength={label.length>7?70:undefined} lengthAdjust="spacingAndGlyphs">{label}</text></g>})}
 <circle cx="230" cy="230" r="103" fill="#fff9eec9" stroke="#c3ab92"/>
 </svg>
 <a className="wheel-center" href="#palace-meaning">{labels[index]}<span aria-hidden="true">↓</span></a>
 </div><small>{c[6]}</small></div>
 <div id="palace-meaning" tabIndex={-1} className="v7-info" aria-live="polite"><small>{c[11]}</small><h2>{labels[index]}</h2><p>{AREA[lang][key]}</p><div>{questions[lang][index]}</div></div>
 </div></section>
}
