import assert from 'node:assert/strict';
import test from 'node:test';
import { buildChart } from '../lib/engine';
import { isChinaDST, isChinaDSTForTimezone, profileHasChinaDST } from '../lib/ziwei/dst-cn';
import { composeCaveats } from '../lib/caveats';

const input = { birthDate: '1990-07-15', birthTime: '12:00', timeKnown: true, birthPlace: 'Fictional QA city', gender: 'male' as const };
test('1986–91 Shanghai summer retains historical mainland caveat and UTC+09:00 calculated offset', () => {
  for (const year of [1986, 1987, 1988, 1989, 1990, 1991]) {
    const birthDate = year + '-07-15';
    const built = buildChart({ ...input, birthDate, timezone: 'Asia/Shanghai', longitude: 121.47 }, 'en');
    assert.equal(built.utcOffset, 'UTC+09:00');
    assert.equal(built.hasDST, true);
    assert.match(built.timeNote, /Mainland China observed daylight saving time/);
    assert.equal(profileHasChinaDST({ ...input, birthDate, timezone: 'Asia/Shanghai' }), true);
  }
  assert.equal(isChinaDST(1988, 4, 10), true, 'existing table date policy unchanged');
  assert.equal(buildChart({ ...input, birthDate: '1990-01-15', timezone: 'Asia/Shanghai', longitude: 121.47 }, 'en').utcOffset, 'UTC+08:00');
  assert.equal(isChinaDSTForTimezone('Asia/Shanghai', 1990, 1, 15), false);
});
test('only verified Shanghai time aliases share mainland notice; ambiguous/fixed offsets do not', () => {
  for (const zone of ['Asia/Shanghai', 'asia/shanghai', 'Asia/Chongqing', 'Asia/Chungking', 'Asia/Harbin', 'PRC']) {
    assert.equal(isChinaDSTForTimezone(zone, 1990, 7, 15), true, zone);
  }
  for (const zone of ['Asia/Urumqi', 'Asia/Kashgar', 'Asia/Hong_Kong', 'Asia/Macau', 'Asia/Taipei', 'CST', 'Etc/GMT-8', 'China', undefined, null, '']) {
    assert.equal(isChinaDSTForTimezone(zone, 1990, 7, 15), false, String(zone));
  }
});
test('Singapore, Malaysia, Toronto and London preserve local offset but never inherit Chinese historical caveat', () => {
  const rows = [
    ['Asia/Singapore', '1990-07-15', 103.85, 'UTC+08:00'],
    ['Asia/Kuala_Lumpur', '1990-07-15', 101.69, 'UTC+08:00'],
    ['Asia/Kuala_Lumpur', '1981-07-15', 101.69, 'UTC+07:30'],
    ['Asia/Kuching', '1990-07-15', 110.34, 'UTC+08:00'],
    ['America/Toronto', '1990-07-15', -79.38, 'UTC-04:00'],
    ['Europe/London', '1990-07-15', -0.13, 'UTC+01:00'],
    ['Asia/Urumqi', '1990-07-15', 87.62, 'UTC+06:00'],
  ] as const;
  for (const [timezone, birthDate, longitude, offset] of rows) {
    const built = buildChart({ ...input, timezone, birthDate, longitude }, 'en');
    assert.equal(built.utcOffset, offset, timezone);
    assert.equal(built.hasDST, false, timezone);
    assert.doesNotMatch(built.timeNote, /Mainland China observed daylight saving time/, timezone);
    const zh = buildChart({ ...input, timezone, birthDate, longitude }, 'zh');
    assert.doesNotMatch(zh.timeNote, /中国大陆实行过夏令时/, timezone);
    const hasDST = profileHasChinaDST({ ...input, timezone, birthDate });
    assert.equal(hasDST, false, timezone);
    assert.doesNotMatch(composeCaveats('zh', { timeStatus: 'corrected', hasDST }), /夏令时/, timezone);
  }
});
test('report metadata fails closed if time/timezone/date absent, unknown or malformed', () => {
  const p = { birthDate: '1990-7-15', timezone: 'Asia/Shanghai', timeKnown: true };
  assert.equal(profileHasChinaDST(p), true);
  for (const invalid of [undefined, null, {}, { ...p, timezone: undefined }, { ...p, timeKnown: false }, { ...p, timeKnown: undefined }, { ...p, birthDate: '1990-07-99' }, { ...p, birthDate: '1990-07-15 invalid suffix' }, { ...p, birthDate: '' }]) {
    assert.equal(profileHasChinaDST(invalid), false);
  }
  const unknown = buildChart({ ...input, timezone: 'Asia/Shanghai', timeKnown: false, longitude: 121.47 }, 'zh');
  assert.equal(unknown.hasDST, false);
  assert.doesNotMatch(unknown.timeNote, /夏令时/);
});
