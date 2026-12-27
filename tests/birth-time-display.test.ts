import assert from 'node:assert/strict';
import test from 'node:test';
import { birthTimeCheck } from '../lib/birth-time-check';
import { buildChart } from '../lib/engine';
import { demoStore } from '../lib/demo';
import { TRUST_COPY } from '../lib/trust-copy';

test('display-only correction agrees with engine: historical DST, fractional offsets, midnight and late Zi', () => {
  const rows = [
    ['1990-07-15','12:00','Asia/Shanghai',121.47,'UTC+09:00'],
    ['1981-07-15','09:20','Asia/Kuala_Lumpur',101.69,'UTC+07:30'],
    ['1994-08-12','13:25','Asia/Singapore',103.85,'UTC+08:00'],
    ['2004-07-15','13:10','America/Toronto',-79.38,'UTC-04:00'],
    ['2004-07-15','13:10','Europe/London',-0.13,'UTC+01:00'],
    ['1990-11-20','00:05','Asia/Shanghai',87.62,'UTC+08:00'],
    ['1990-11-20','23:50','Asia/Shanghai',121.47,'UTC+08:00'],
  ] as const;
  for (const [birthDate,birthTime,timezone,longitude,offset] of rows) {
    const input = { birthDate,birthTime,timezone,longitude,timeKnown:true,birthPlace:'Fictional QA',gender:'male' as const };
    const shown=birthTimeCheck(input);
    assert.ok(shown, timezone);
    const actual=buildChart(input,'en');
    assert.equal(shown.utcOffset,offset,timezone);
    assert.equal(shown.branch,actual.birthInfo.hour,timezone);
    assert.equal(shown.chartDate,[actual.birthInfo.year,String(actual.birthInfo.month).padStart(2,'0'),String(actual.birthInfo.day).padStart(2,'0')].join('-'),timezone);
    assert.ok(shown.corrected);
  }
});

test('unknown or malformed times do not invent an exact hour; blank longitude is not zero', () => {
  const p={birthDate:'1990-07-15',birthTime:'12:00',timeKnown:true,timezone:'Asia/Shanghai',longitude:''};
  assert.equal(birthTimeCheck(p)?.corrected,false);
  assert.equal(birthTimeCheck({...p,longitude:0})?.corrected,true);
  for(const changes of [{timeKnown:false},{timezone:'Not/Real'},{birthDate:'1990-02-30'},{birthTime:'25:00'},{longitude:'n/a'}]) {
    assert.equal(birthTimeCheck({...p,...changes}),null);
  }
});

test('only the two old generated demo profile IDs are hidden; user-defined data is kept', () => {
  const storage = new Map([['zw-demo-birth-profiles',JSON.stringify([
    {id:'demo-profile-chart',label:'My Chart'},{id:'demo-profile-mum',label:'Mum'},
    {id:'real-user-data',label:'Mum'},{id:'another-user-data',label:'My Chart'}
  ])]]);
  const original=Object.getOwnPropertyDescriptor(globalThis,'window');
  Object.defineProperty(globalThis,'window',{configurable:true,value:{localStorage:{getItem:(key:string)=>storage.get(key)??null,setItem:(key:string,value:string)=>storage.set(key,value)}}});
  try {
    assert.deepEqual(demoStore.getBirthProfiles().map(p=>p.id),['real-user-data','another-user-data']);
    assert.equal(JSON.parse(storage.get('zw-demo-birth-profiles')!).length,4,'read is non-destructive');
  } finally { if(original) Object.defineProperty(globalThis,'window',original); else Reflect.deleteProperty(globalThis,'window'); }
});


test('seven languages cover all three new UI sections with equal scope and the same base price', () => {
  assert.deepEqual(Object.keys(TRUST_COPY).sort(),['de','en','es','fr','ja','ko','zh']);
  const labels=new Set<string>();
  for (const [lang,c] of Object.entries(TRUST_COPY)) {
    assert.equal(c.comparison.free.length,3,lang); assert.equal(c.comparison.paid.length,4,lang);
    assert.match(c.comparison.full,/9[.,]99/,lang); assert.match(c.comparison.heroPrice,/9[.,]99/,lang);
    labels.add(c.comparison.title);
    for (const text of [...Object.values(c.time), ...Object.values(c.privacy)].filter(x=>x!==''))
      assert.ok(text.trim().length>0,lang);
  }
  assert.equal(labels.size,7);
});
