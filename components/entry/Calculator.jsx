'use client';
import './entry.css';
import { record } from '../../lib/entry-events';
import free from './free.json';
import { useState, useEffect, useRef } from 'react';
import { buildChart } from '../../lib/engine';
import { scoreSynastry } from '../../lib/synastry/scoring';
import { toPreviewChart } from '../../lib/chart-preview';
import { plainOf, NO_MAJOR } from '../../lib/star-language';
import { AREA } from '../../lib/palace-teaser';
import { palaceName } from '../../lib/i18n';
import cities from '../../public/data/cities-core.json';
const common = [
  ['台北', 'Taipei', 'Asia/Taipei', 121.565],
  ['香港', 'Hong Kong', 'Asia/Hong_Kong', 114.17],
  ['上海', 'Shanghai', 'Asia/Shanghai', 121.5],
  ['新加坡', 'Singapore', 'Asia/Singapore', 103.82],
  ['倫敦', 'London', 'Europe/London', -0.128],
  ['紐約', 'New York', 'America/New_York', -74],
  ['洛杉磯', 'Los Angeles', 'America/Los_Angeles', -118.24],
  ['東京', 'Tokyo', 'Asia/Tokyo', 139.69],
  ['吉隆坡', 'Kuala Lumpur', 'Asia/Kuala_Lumpur', 101.69],
  ['多倫多', 'Toronto', 'America/Toronto', -79.38],
];
const buildOptions = (en) =>
  common
    .map(([zh, n, tz, lon]) => ({ label: en ? n : zh + ' · ' + n, tz, lon }))
    .concat(
      cities
        .filter((c) => !common.some((x) => x[1] === c.n || x[0] === c.n))
        .map((c) => ({
          label:
            (en &&
            c.a.find((s) => /^[A-Za-z -]+$/.test(s)) &&
            /[\u3400-\u9fff]/.test(c.n)
              ? c.a.find((s) => /^[A-Za-z -]+$/.test(s))
              : c.n) +
            ' · ' +
            c.c +
            ' · ' +
            c.tz,
          tz: c.tz,
          lon: c.lon,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    );
const cache = new Map();
function options(en) {
  if (!cache.has(en)) cache.set(en, buildOptions(en));
  return cache.get(en);
}
const sample = [
  ['1990-06-15', '14:30', 'female', 2],
  ['1988-01-12', '10:30', 'male', 0],
];
const blank = () => ['', '', '', ''];
const dates = () => new Date().toISOString().slice(0, 10);
function Fields({ en, i, v, update }) {
  const opts = options(en);
  const [query, Q] = useState('');
  useEffect(() => {
    if (typeof v[3] === 'number') Q('');
  }, [v[3]]);
  const list = opts
    .map((o, k) => ({ ...o, k }))
    .filter(
      (o) =>
        !query ||
        String(o.k) === String(v[3]) ||
        o.label.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .slice(0, 60);
  if (opts[v[3]] && !list.some((o) => o.k === Number(v[3])))
    list.push({ ...opts[v[3]], k: Number(v[3]) });

  const field = (j, name, contents, type) => (
    <label>
      {name}
      {type ? (
        <input
          type={type}
          {...(type === 'date' ? { min: '1901-01-01', max: dates() } : {})}
          required
          value={v[j]}
          onChange={(e) => update(i, j, e.target.value)}
        />
      ) : (
        <select
          required
          value={v[j]}
          onChange={(e) => update(i, j, e.target.value)}
        >
          <option value="">{en ? 'Select…' : '請選擇'}</option>
          {contents}
        </select>
      )}
    </label>
  );
  return (
    <fieldset>
      <legend>
        {en ? 'Your birth details' : i ? '對方的出生資料' : '你的出生資料'}
      </legend>
      <div className="fields">
        {field(0, en ? 'Birth date' : '出生日期（陽曆）', null, 'date')}
        {field(1, en ? 'Local birth time' : '當地出生時間', null, 'time')}
        {field(
          2,
          en ? 'Sex at birth' : '出生性別',
          <>
            <option value="female">{en ? 'Female' : '女'}</option>
            <option value="male">{en ? 'Male' : '男'}</option>
          </>,
        )}
        <label>
          {en ? 'Find a city' : '搜尋城市'}
          <input
            type="search"
            placeholder={en ? 'e.g. London' : '例：台北、London'}
            value={query}
            onChange={(e) => {
              Q(e.target.value);
              update(i, 3, '');
            }}
          />
        </label>
      </div>
      {field(
        3,
        en ? 'Birth city' : '出生城市',
        list.map((o) => (
          <option key={o.k} value={o.k}>
            {o.label}
          </option>
        )),
      )}
      {!list.length && (
        <small>
          {en
            ? 'No match. Try the English city name.'
            : '查無城市，請嘗試英文名稱。'}
        </small>
      )}
      <small>
        {opts[v[3]]?.tz ||
          (en
            ? 'Use local clock time. The city sets your time zone.'
            : '請填寫出生地的鐘錶時間，系統會按經度校正。')}
      </small>
    </fieldset>
  );
}

const roman = Object.fromEntries(
  '紫微 天机 太阳 武曲 天同 廉贞 天府 太阴 贪狼 巨门 天相 天梁 七杀 破军'
    .split(' ')
    .map((s, i) => [
      s,
      'ZiWei TianJi TaiYang WuQu TianTong LianZhen TianFu TaiYin TanLang JuMen TianXiang TianLiang QiSha PoJun'
        .split(' ')
        [i].replace(/([a-z])([A-Z])/g, '$1 $2'),
    ]),
);
function Board({ chart }) {
  const [b, pick] = useState(chart.mingGongBranch);
  const p = chart.palaces.find((x) => x.branch === b) || chart.palaces[0];
  const name = (q) => palaceName(q.name, 'en');
  const stars = (q) =>
    q.stars.map((x) => roman[x.name] || '—').join(' · ') || 'No major star';
  const plain = plainOf(p.stars[0]?.name)?.en || NO_MAJOR.en;
  return (
    <>
      <h2>Your twelve palaces</h2>
      <p>Select any palace to see its major stars and a short reading.</p>
      <div className="board">
        {chart.palaces.map((q) => {
          const pos = [14, 13, 12, 8, 4, 0, 1, 2, 3, 7, 11, 15][q.branch];
          return (
            <button
              key={q.branch}
              style={{
                gridColumn: (pos % 4) + 1,
                gridRow: Math.floor(pos / 4) + 1,
              }}
              aria-pressed={b === q.branch}
              onClick={() => pick(q.branch)}
            >
              <b>{name(q)}</b>
              {stars(q)}
            </button>
          );
        })}
        <div className="center">
          Life Palace
          <br />
          <strong>{stars(chart.palaces.find((x) => x.isMingGong) || p)}</strong>
        </div>
      </div>
      <div aria-live="polite" className="note">
        <h3>
          {name(p)} · {stars(p)}
        </h3>
        <p>{AREA.en[p.name]}</p>
        {p.stars.map((x) => (
          <p key={x.name}>
            <b>{roman[x.name]}</b> — {plainOf(x.name)?.en.traits}
          </p>
        ))}
        {!p.stars.length && <p>{plain.traits}</p>}
      </div>
    </>
  );
}
export default function Calculator({ en }) {
  const entry = en ? 'chart' : 'pair';
  useEffect(() => record(entry, 'entry_view'), [entry]);
  const send = (k) => record(entry, k);
  const [vs, set] = useState(en ? [blank()] : [blank(), blank()]),
    [result, show] = useState(null),
    [demo, D] = useState(false),
    [err, E] = useState('');
  const target = useRef(null);
  function reset() {
    show(null);
    E('');
  }
  function update(i, j, val) {
    send('form_start');
    reset();
    D(false);
    set(vs.map((a, k) => (k === i ? a.map((x, t) => (t === j ? val : x)) : a)));
  }
  function calculate(values, example) {
    reset();
    D(example);
    if (!example) send('form_start');
    try {
      const charts = values.map(([birthDate, birthTime, gender, index]) => {
        const city = options(en)[index];
        if (
          !city ||
          !gender ||
          !birthTime ||
          !birthDate ||
          birthDate > dates() ||
          birthDate < '1901-01-01' ||
          new Date(birthDate).toISOString().slice(0, 10) !== birthDate
        )
          throw Error();
        return buildChart(
          {
            birthDate,
            birthTime,
            gender,
            birthPlace: city.label,
            timezone: city.tz,
            longitude: city.lon,
            timeKnown: true,
          },
          en ? 'en' : 'zh',
        ).chart;
      });
      if (charts.some((x) => x.palaces.length !== 12)) throw Error();
      let output;
      if (en) output = toPreviewChart(charts[0]);
      else {
        const s = scoreSynastry(...charts);
        output = free[s.band + '_' + s.dims.D2.note];
      }
      if (!output) throw Error('result');
      show(output);
      send(
        example
          ? 'sample_completed'
          : en
            ? 'chart_completed'
            : 'synastry_completed',
      );
      requestAnimationFrame(() => {
        target.current?.focus({ preventScroll: true });
        target.current?.scrollIntoView({ block: 'start' });
      });
    } catch {
      E(
        en
          ? 'Check the date, time and city. Use a valid date from 1901 to today.'
          : '請確認兩人的日期、時間與城市，日期須介於 1901 年與今天之間。',
      );
    }
  }
  return (
    <div className="zw-entry" lang={en ? 'en' : 'zh-Hant'}>
      <form
        id="calculator"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          calculate(vs, demo);
        }}
        onInvalid={() =>
          E(
            en
              ? 'Complete all fields with a valid date and time.'
              : '請填妥所有欄位，確認出生日期及時間。',
          )
        }
      >
        <div className={en ? 'single' : 'pair'}>
          {vs.map((v, i) => (
            <Fields en={en} key={i} i={i} v={v} update={update} />
          ))}
        </div>
        <div className="actions">
          <button className="primary">
            {en ? 'Calculate my chart' : '免費看合盤結果'}　→
          </button>
          <button
            type="button"
            onClick={() => {
              const v = sample.slice(0, vs.length);
              set(v);
              calculate(v, true);
            }}
          >
            {en ? 'Try a fictional example' : '看免費範例（虛構資料）'}
          </button>
        </div>
        {err && <p role="alert">{err}</p>}
        <small>
          {en
            ? 'Calculated in your browser. Birth details are never sent or saved.'
            : '僅在瀏覽器內計算，不上傳或保存出生資料。請先取得對方同意。'}
        </small>
      </form>
      {result && (
        <section className="result" ref={target} tabIndex="-1">
          <small>
            {demo
              ? en
                ? 'FICTIONAL EXAMPLE'
                : '虛構範例'
              : en
                ? 'FREE RESULT'
                : '免費結果'}
          </small>
          {en ? (
            <Board chart={result} />
          ) : (
            <>
              <h2>{result.bandLabel}</h2>
              <p>{result.summary}</p>
              <div className="note">
                <h3>{result.oneDimension.heading}</h3>
                <p>{result.oneDimension.body}</p>
              </div>
              <h3>可以一起試試</h3>
              <ol>
                {result.advice.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
              <small>{result.disclaimer}</small>
            </>
          )}
          <div className="actions">
            {!demo && (
              <a
                onClick={() => send('paid_click')}
                href={en ? '/chart/new?lang=en' : '/synastry/new'}
              >
                {en
                  ? 'Full reading options · enter details again'
                  : '查看完整合盤方案（需重新填寫，簡體中文）'}{' '}
                →
              </a>
            )}
            <a href="#calculator">{en ? 'Edit details' : '修改資料'} ↑</a>
          </div>
        </section>
      )}
      <small>GeoNames CC BY 4.0 · iztro</small>
    </div>
  );
}
