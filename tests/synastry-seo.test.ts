import test from 'node:test';
import assert from 'node:assert/strict';
import { synastryLocale } from '../lib/synastry/seo';
import { SITE_URL } from '../lib/seo';
import { LANG_META, SUPPORTED_LANGS } from '../lib/i18n';

test('synastry: 无参数固定中文，?lang=xx 自规范，hreflang 中文指 base', () => {
  const path = '/synastry';
  const base = SITE_URL + path;

  // 无参数：无论浏览器语言是什么，语言与 canonical 都落在中文版。
  const detected = synastryLocale(path, undefined);
  assert.equal(detected.lang, 'zh');
  assert.equal(detected.explicit, false);
  assert.equal(detected.canonical, base);
  assert.equal(detected.languages['zh-CN'], base);
  assert.equal(detected.languages['x-default'], base);
  assert.equal(Object.keys(detected.languages).length, 8);

  for (const lang of SUPPORTED_LANGS) {
    const selected = synastryLocale(path, lang);
    assert.equal(selected.lang, lang);
    assert.equal(selected.explicit, true);
    // 中文显式参数收敛回 base，其余语言各自带 ?lang=。
    assert.equal(selected.canonical, lang === 'zh' ? base : base + '?lang=' + lang);
    assert.equal(selected.languages[LANG_META[lang].htmlLang], lang === 'zh' ? base : base + '?lang=' + lang);
    assert.equal(selected.languages['x-default'], base);
    assert.equal(Object.keys(selected.languages).length, 8);
  }

  // 数组参数取第一个；非法值按无参数处理。
  assert.equal(synastryLocale(path, ['en', 'zh']).canonical, base + '?lang=en');
  assert.equal(synastryLocale(path, 'invalid').lang, 'zh');
  assert.equal(synastryLocale(path, null).canonical, base);
});
