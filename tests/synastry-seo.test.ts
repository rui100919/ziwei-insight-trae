import test from 'node:test';
import assert from 'node:assert/strict';
import { synastryLocale } from '../lib/synastry/seo';
import { SITE_URL } from '../lib/seo';
import { LANG_META, SUPPORTED_LANGS } from '../lib/i18n';

test('synastry supports seven browser languages, explicit overrides and a historical canonical URL', () => {
  const path = '/synastry';
  const base = SITE_URL + path;
  for (const lang of SUPPORTED_LANGS) {
    const detected = synastryLocale(path, undefined, LANG_META[lang].htmlLang + ',en;q=0.5');
    assert.equal(detected.lang, lang);
    assert.equal(detected.explicit, false);
    assert.equal(detected.canonical, base);
    assert.equal(detected.languages[LANG_META[lang].htmlLang], base + '?lang=' + lang);
    const selected = synastryLocale(path, lang, 'en-US');
    assert.equal(selected.lang, lang);
    assert.equal(selected.explicit, true);
    assert.equal(selected.canonical, base + '?lang=' + lang);
    assert.equal(selected.languages['x-default'], base);
    assert.equal(Object.keys(selected.languages).length, 8);
  }
  assert.equal(synastryLocale(path, undefined, 'pt-BR,fr-FR;q=0.9').lang, 'fr');
  assert.equal(synastryLocale(path, 'invalid', 'de-DE').lang, 'de');
  assert.equal(synastryLocale(path, undefined, null).lang, 'en');
});
