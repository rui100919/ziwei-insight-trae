import test from 'node:test';
import assert from 'node:assert/strict';
import { articleMetadata, articlePath, EN_ARTICLES, getEnArticle } from '../lib/en';
import { candidateCharts } from '../lib/ziwei/candidates';
import { birthTimeCheck } from '../lib/birth-time-check';
import sitemap from '../app/sitemap';

test('worked chart and unknown birth-time articles use existing English guide routes, canonical and sitemap', () => {
  const slugs = EN_ARTICLES.map((article) => article.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of ['how-to-read-a-zi-wei-chart', 'unknown-birth-time']) {
    const article = getEnArticle(slug);
    assert.ok(article);
    const path = articlePath(article);
    const metadata = articleMetadata(article);
    assert.equal(metadata.alternates.canonical, path);
    assert.equal(metadata.alternates.languages.en, path);
    assert.ok(metadata.description.length <= 160);
    assert.equal(sitemap().filter((item) => new URL(item.url).pathname === path).length, 1);
    assert.ok(article.related.every((related) => getEnArticle(related)));
  }
  assert.ok(getEnArticle('how-to-read-a-zi-wei-chart')?.related.includes('unknown-birth-time'));
  assert.ok(getEnArticle('unknown-birth-time')?.related.includes('how-to-read-a-zi-wei-chart'));
});

test('fictional overseas example has distinct candidate placements and the documented corrected clock', () => {
  const sample = { birthDate: '1990-07-15', birthPlace: 'New York', timezone: 'America/New_York', longitude: -74.01, gender: 'female' as const };
  const rows = candidateCharts(sample, 'en');
  assert.equal(rows.length, 12);
  const a = rows.find((row) => row.clock === '06:00');
  const b = rows.find((row) => row.clock === '08:00');
  assert.ok(a && b);
  assert.deepEqual(a.mingMajorStars, ['天机']);
  assert.deepEqual(b.mingMajorStars, ['七杀']);
  assert.notEqual(a.mingBranch, b.mingBranch);
  const corrected = birthTimeCheck({ ...sample, birthTime: '08:00', timeKnown: true });
  assert.ok(corrected);
  assert.equal(corrected.utcOffset, 'UTC-04:00');
  assert.equal(corrected.correctedTime, '06:58:12');
  assert.equal(corrected.branch, b.hour);
  assert.equal(corrected.branch, 3);
});
