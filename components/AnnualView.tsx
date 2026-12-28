'use client';
import {useState} from 'react';
import {annualView,lunarToday,periodsFor} from '@/lib/annual-view';
import {palaceName,type Lang} from '@/lib/i18n';
import {STEMS} from '@/lib/ziwei/constants';
import {AREA} from '@/lib/palace-teaser';
import {ChartBoard,BRANCH} from './ChartBoard';
import type {ZiweiChart} from '@/lib/ziwei/types';

const labels:Record<Lang,string[]>={
 zh:['大限','农历流年','虚岁','流年命宫','童限','禄','权','科','忌','查看本宫原文','这一年可以留意','化忌提醒你多留心'],
 en:['Decade','Lunar year','Nominal age','Annual Life Palace','Childhood','Gain','Agency','Recognition','Caution','Read the full passage','Reflect on','Pay extra attention to'],
 es:['Década','Año lunar','Edad tradicional','Palacio de la vida anual','Infancia','Recursos','Iniciativa','Reconocimiento','Cautela','Leer la sección','Reflexiona sobre','Presta atención a'],
 fr:['Décennie','Année lunaire','Âge traditionnel','Palais de la vie annuel','Enfance','Ressources','Initiative','Reconnaissance','Vigilance','Lire le passage','Thème de réflexion','Point de vigilance'],
 de:['Jahrzehnt','Mondjahr','Traditionelles Alter','Jahrespalast','Kindheit','Ressourcen','Einfluss','Anerkennung','Vorsicht','Abschnitt lesen','Jahresthema','Besondere Aufmerksamkeit'],
 ja:['大限','旧暦の年','数え年','流年命宮','童限','化禄','化権','化科','化忌','本文を読む','今年のテーマ','気を配りたいこと'],
 ko:['대운','음력 연도','세는나이','유년 명궁','유년기','화록','화권','화과','화기','본문 보기','올해의 주제','주의 깊게 살필 부분']
};
const roman:Record<string,string>={'廉贞':'Lian Zhen','破军':'Po Jun','武曲':'Wu Qu','太阳':'Tai Yang','天机':'Tian Ji','天梁':'Tian Liang','紫微':'Zi Wei','太阴':'Tai Yin','天同':'Tian Tong','文昌':'Wen Chang','巨门':'Ju Men','贪狼':'Tan Lang','右弼':'You Bi','文曲':'Wen Qu','左辅':'Zuo Fu'};
const korean:Record<string,string>={'廉贞':'염정','破军':'파군','武曲':'무곡','太阳':'태양','天机':'천기','天梁':'천량','紫微':'자미','太阴':'태음','天同':'천동','文昌':'문창','巨门':'거문','贪狼':'탐랑','右弼':'우필','文曲':'문곡','左辅':'좌보'};
export function AnnualView({chart,lang,year,onYear,passages,decades}:{
 chart:ZiweiChart;lang:Lang;year:number|null;onYear:(n:number)=>void;
 passages:Map<string,string>;decades:string[]
}){
 const c=labels[lang], periods=periodsFor(chart),years=periods.flatMap(d=>d.years);
 const [today]=useState(()=>lunarToday(new Date()));
 const [pick,setPick]=useState<{year:number;name:string}|null>(null);
 const y=year!==null&&years.includes(year)?year:Math.min(years[years.length-1],Math.max(today,years[0]));
 const a=annualView(chart,y);
 if(!a?.focus)return <ChartBoard chart={chart} lang={lang}/>;
 const period=periods.find(d=>d.index===a.index)!;
 const selected=pick?.year===y?pick.name:a.focus;
 const choose=(n:number)=>{setPick(null);onYear(n)};
 const select=(name:string)=>setPick({year:y,name});
 const name=(key:string)=>palaceName(key,lang);
 const area=(key:string)=>AREA[lang][key]||name(key);
 const han=lang==='zh'||lang==='ja';
 const stem=han?STEMS[a.stemIndex]:lang==='ko'?'갑을병정무기경신임계'[a.stemIndex]:'Jia Yi Bing Ding Wu Ji Geng Xin Ren Gui'.split(' ')[a.stemIndex];
 return <div id="annual" className="annual">
 <div className="annual-controls print:hidden">
 <label>{c[0]}<select value={period.index} onChange={e=>choose(periods.find(p=>p.index===Number(e.target.value))!.years[0])}>
 {periods.map(p=><option key={p.index} value={p.index}>{p.years[0]}–{p.years[p.years.length-1]} · {p.key?name(p.key):c[4]}</option>)}</select></label>
 <label>{c[1]}<select value={y} onChange={e=>choose(Number(e.target.value))}>{years.map(n=><option key={n}>{n}</option>)}</select></label>
 </div>
 <div className="annual-years print:hidden">{period.years.map(n=><button key={n} type="button" onClick={()=>choose(n)} aria-pressed={n===y}>{n}</button>)}</div>
 <div aria-live="polite"><h3>{y} · {stem}{han||lang==='ko'?'':'-'}{BRANCH[lang][a.branch]} · {c[2]} {a.age}</h3>
 <p>{c[3]} · {name(a.focus)}</p>
 <p>{c[10]} — {area(a.focus)}. {a.changes[3].key&&<>{c[11]} — {area(a.changes[3].key)}.</>}</p></div>
 <div className="annual-stars">{a.changes.map(({type,star,key},i)=><button key={type} type="button" disabled={!key} aria-pressed={selected===key} onClick={()=>key&&select(key)}>
 {han?star:lang==='ko'?korean[star]:roman[star]} · {c[5+i]}<br/>{key?name(key):'–'}</button>)}</div>
 <ChartBoard chart={chart} lang={lang} onPick={select} selected={selected} focusPalace={a.focus} related={a.changes.map(x=>x.key)} />
 <div className="v7-info" aria-live="polite"><h2>{name(selected)}</h2><p>{passages.get(selected)||area(selected)}</p>
 {passages.has(selected)&&<a className="underline" href={'#palace-'+selected}>{c[9]} →</a>}</div>
 {decades[a.index]&&<details className="print:hidden"><summary>{c[0]} · {name(period.key)} · {period.years[0]}–{period.years[9]}</summary>{decades[a.index]}</details>}
 </div>
}
