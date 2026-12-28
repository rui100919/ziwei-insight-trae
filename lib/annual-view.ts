import type { ChartView } from './chart-preview';
import type { ZiweiChart } from './ziwei/types';
import { getDaXianIndexForYear, getDaXianYears, getChildhoodYears } from './ziwei/yunxian-context';
import { getYearBranchIndex, getLiuNianSiHua } from './ziwei/sihua';
import { Solar } from 'lunar-javascript';

export function canExplore(chart: ChartView | undefined | null, full: boolean, unlocked: boolean, known: boolean): chart is ZiweiChart {
  return !!(chart && full && unlocked && known && Number.isInteger(chart.lunarInfo?.lunarYear)
    && 'daXians' in chart && Array.isArray(chart.daXians) && chart.daXians.length
    && chart.daXians.every(d => d && Number.isInteger(d.startAge) && d.endAge === d.startAge+9)
    && chart.palaces?.length===12 && chart.palaces.every(p=>Array.isArray(p.stars)));
}

export function lunarToday(now: Date) {
  return Solar.fromYmd(now.getFullYear(),now.getMonth()+1,now.getDate()).getLunar().getYear();
}

export function periodsFor(chart: ZiweiChart) {
  const early=getChildhoodYears(chart);
  const periods=chart.daXians.map((d,index)=>({index,years:getDaXianYears(chart,index),key:d.palaceName}));
  return early.length ? [{index:-1,years:early,key:''},...periods] : periods;
}

export function annualView(chart: ZiweiChart, year: number) {
  const age=year-chart.lunarInfo.lunarYear+1;
  const index=getDaXianIndexForYear(chart,year);
  if(index<0 && !getChildhoodYears(chart).includes(year)) return null;
  const branch=getYearBranchIndex(year);
  const focus=chart.palaces.find(p=>p.branch===branch);
  const {stemIndex,transforms}=getLiuNianSiHua(year);
  const changes=(['禄','权','科','忌'] as const).map(type=>{
    const star=transforms[type];
    return {type,star,key:chart.palaces.find(p=>p.stars.some(s=>s.name===star))?.name};
  });
  return {year,age,index,branch,stemIndex,focus:focus?.name,changes};
}

export {getDaXianStartYear as getPeriodStart} from './ziwei/yunxian-context';
