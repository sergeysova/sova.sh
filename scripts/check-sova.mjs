import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {selectTargets} from './ci-targets.mjs';
import {TARGET_NAMES} from './target-manifest.mjs';

assert.deepEqual(TARGET_NAMES, ['sova', 'news', 'podcast']);
assert.deepEqual([...selectTargets(['apps/sova.sh/src/pages/index.astro'])], ['sova']);
assert.equal(selectTargets(['apps/sergeysova.com/src/pages/index.astro']).size, 0);
for (const route of ['', 'pilot/', 'tools/roi/', 'history/']) {
  const html = readFileSync(
    new URL('../apps/sova.sh/dist/' + route + 'index.html', import.meta.url),
    'utf8',
  );
  assert.match(html, /<html lang="en"/);
  assert.ok(html.includes(`rel="canonical" href="https://sova.sh/${route}"`), route);
  assert.ok(html.includes('href="mailto:hello@sova.sh"'), route);
  assert.doesNotMatch(html, /gtag\/js\?id=undefined|href="[^"]*sergeysova\.com|hreflang=/);
  if (route === 'history/') {
    assert.doesNotMatch(html, /data-invited=/);
    const guestLinks = html.match(/<a [^>]*class="record invited"[^>]*>.*?<\/a>/gs) ?? [];
    assert.ok(guestLinks.some((link) => link.includes('Frontend Weekend #142')));
    for (const link of guestLinks) {
      assert.match(link, /<time [^>]*datetime=/);
      assert.match(link, /<span[^>]*class="guest"[^>]*>Guest appearance<\/span>/);
    }
  } else {
    assert.doesNotMatch(html, /[а-яё]/i);
  }
}
console.log('English profile, canonical routes and deployment matrix OK.');
