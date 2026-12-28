import assert from 'node:assert/strict';
import test from 'node:test';
import { buildChart } from '../lib/engine';
import { SAMPLE_BIRTH } from '../lib/sample-birth';
import { toPreviewChart } from '../lib/chart-preview';
import { annualView, periodsFor, canExplore, lunarToday } from '../lib/annual-view';
import { eventFactsFor } from '../lib/ziwei/event-facts';
import { getLiuNianSiHua } from '../lib/ziwei/sihua';

const charts=[SAMPLE_BIRTH,{...SAMPLE_BIRTH,birthDate:'1988-01-12',birthTime:'10:30',gender:'male' as const}].map(b=>buildChart(b,'zh').chart);

test('lunar new year and pre-festival birth use lunar years',()=>{
 assert.equal(lunarToday(new Date(2024,1,9)),2023);
 assert.equal(lunarToday(new Date(2024,1,10)),2024);
 assert.equal(charts[1].lunarInfo.lunarYear,1987);
});
test('fail closed for basic, unknown time, partial and locked views',()=>{
 for(const c of charts){
 assert.equal(canExplore(c,true,true,true),true);
 for (const args of [[false,true,true],[true,false,true],[true,true,false]] as const)
 assert.equal(canExplore(c,args[0],args[1],args[2]),false);
 const free=toPreviewChart(c);
 assert.equal(canExplore(free,true,true,true),false);
 assert.ok(!('daXians' in free) && free.palaces.every(p=>!('daXianAge' in p) && p.stars.every(s=>s.type==='major' && !('siHua' in s))));
 }
});
test('each real decade and annual transformation follows the engine',()=>{
 const boundaries=charts.map(c=>{
 const periods=periodsFor(c);
 const ys=periods.flatMap(p=>p.years);
 assert.equal(new Set(ys).size,ys.length);
 assert.equal(annualView(c,ys[0]-1),null);
 for(const p of periods)for(const y of p.years){
 const v=annualView(c,y)!;
 assert.equal(v.index,p.index);
 assert.equal(v.age,y-c.lunarInfo.lunarYear+1);
 const fact=eventFactsFor(c,[y])[0];
 assert.equal(v.focus,fact.liunianPalace);
 for(const x of v.changes){
 assert.equal(x.star,getLiuNianSiHua(y).transforms[x.type]);
 assert.ok(c.palaces.find(q=>q.name===x.key)?.stars.some(s=>s.name===x.star));
 }
 }
 const next=periods.find(p=>p.years[0]>2027)!;
 console.log('boundary',next.years[0]-1,next.years[0], [2027,2028,2029].map(y=>annualView(c,y)?.focus));
 return next.years[0];
 });
 assert.notEqual(boundaries[0],boundaries[1]);
});
