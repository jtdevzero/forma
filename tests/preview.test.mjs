import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(resolve(root, p), 'utf8');

test('FORMA 3: önálló belépési pont és telepíthető PWA', () => {
  const html = read('index.html');
  assert.match(html, /FORMA 3/);
  assert.match(html, /src="js\/ui\/app\.js"/);
  assert.match(html, /href="styles\.css"/);
  assert.match(html, /rel="manifest"/);
  assert.match(read('manifest.webmanifest'), /FORMA 3/);
});

test('FORMA 3: saját IndexedDB és saját offline cache, működő SW regisztráció', () => {
  assert.match(read('js/ui/store.js'), /forma3-bodylab/);
  assert.match(read('js/ui/app.js'), /navigator\.serviceWorker\.register\('sw\.js'\)/);
  const sw = read('sw.js');
  assert.match(sw, /const SHELL = 'forma3-shell-/);
  assert.match(sw, /const VENDOR = 'forma3-vendor-/);
  assert.match(sw, /const ART = 'forma3-art-/);
  assert.match(sw, /k\.startsWith\('forma3-'\)/);
  assert.doesNotMatch(sw, /k\.startsWith\('forma-'\)/);
});

test('FORMA 3: minden előtöltött fájl létezik, új modulok offline is elérhetők', () => {
  const sw = read('sw.js');
  const list = JSON.parse(sw.match(/const PRECACHE = (\[[\s\S]*?\]);/)[1]);
  for (const path of list) assert.ok(existsSync(resolve(root, path)), `hiányzó offline fájl: ${path}`);
  for (const path of ['js/core/home-layout.js', 'js/core/home-summary.js', 'js/core/workout-quick-input.js']) {
    assert.ok(list.includes(path), `hiányzó offline modul: ${path}`);
  }
});
