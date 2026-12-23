import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const parse = (file) => JSON.parse(read(file));
const roadmapFiles = readdirSync(path.join(root, 'roadmaps'))
  .filter((file) => file.endsWith('.json') && file !== 'index.json')
  .sort();
const localeKeys = (value, prefix = '') => Object.entries(value).flatMap(([key, child]) => {
  const fullKey = prefix ? `${prefix}.${key}` : key;
  return child && typeof child === 'object' && !Array.isArray(child)
    ? localeKeys(child, fullKey)
    : [fullKey];
}).sort();
const addMainHelpers = (context) => {
  const source = read('js/main.js');
  const boundary = source.indexOf('const ROADMAPS = [');
  assert.ok(boundary > 0, 'shared helper block must precede ROADMAPS');
  vm.runInContext(source.slice(0, boundary), context);
};

test('all project JSON files parse and roadmap records satisfy the documented schema', () => {
  const jsonFiles = [
    ...roadmapFiles.map((file) => `roadmaps/${file}`),
    'roadmaps/index.json', 'achievements.json', 'en.json', 'bn.json', 'manifest.json',
  ];
  for (const file of jsonFiles) assert.doesNotThrow(() => parse(file), file);

  for (const file of roadmapFiles) {
    const roadmap = parse(`roadmaps/${file}`);
    assert.equal(typeof roadmap.title, 'string', `${file}: title`);
    assert.equal(typeof roadmap.description, 'string', `${file}: description`);
    assert.equal(typeof roadmap.icon, 'string', `${file}: icon`);
    assert.ok(Array.isArray(roadmap.categories), `${file}: categories`);
    assert.ok(Array.isArray(roadmap.nodes), `${file}: nodes`);
    const ids = new Set();
    for (const node of roadmap.nodes) {
      assert.equal(typeof node.id, 'string', `${file}: node id`);
      assert.ok(!ids.has(node.id), `${file}: duplicate node id ${node.id}`);
      ids.add(node.id);
      assert.equal(typeof node.title, 'string', `${file}/${node.id}: title`);
      assert.equal(typeof node.icon, 'string', `${file}/${node.id}: icon`);
      assert.equal(typeof node.description, 'string', `${file}/${node.id}: description`);
      assert.ok(roadmap.categories.includes(node.category), `${file}/${node.id}: category ${node.category}`);
      assert.ok(['Beginner', 'Intermediate', 'Advanced'].includes(node.difficulty), `${file}/${node.id}: difficulty`);
      assert.ok(Array.isArray(node.resources), `${file}/${node.id}: resources`);
      assert.ok(node.children === undefined || Array.isArray(node.children), `${file}/${node.id}: children`);
      for (const child of node.children || []) assert.ok(roadmap.nodes.some((candidate) => candidate.id === child), `${file}/${node.id}: missing child ${child}`);
      for (const resource of node.resources) {
        assert.equal(typeof resource.title, 'string', `${file}/${node.id}: resource title`);
        assert.equal(typeof resource.url, 'string', `${file}/${node.id}: resource URL`);
        assert.equal(new URL(resource.url).protocol, 'https:', `${file}/${node.id}: resource must use HTTPS`);
        assert.ok(new URL(resource.url).hostname && !/\s/.test(resource.url), `${file}/${node.id}: malformed URL`);
        assert.equal(typeof resource.type, 'string', `${file}/${node.id}: resource type`);
        assert.ok(['docs', 'video', 'course', 'tool', 'tutorial'].includes(resource.type), `${file}/${node.id}: unknown resource type ${resource.type}`);
        assert.equal(typeof resource.free, 'boolean', `${file}/${node.id}: resource free flag`);
      }
    }
  }
});

test('roadmaps/index.json matches roadmap files and declared node/resource counts', () => {
  const index = parse('roadmaps/index.json');
  const indexedIds = index.map((roadmap) => roadmap.id).sort();
  const diskIds = roadmapFiles.map((file) => path.basename(file, '.json')).sort();
  assert.deepEqual(indexedIds, diskIds);
  const countMismatches = [];
  for (const entry of index) {
    const roadmap = parse(`roadmaps/${entry.id}.json`);
    const resources = roadmap.nodes.reduce((total, node) => total + node.resources.length, 0);
    if (entry.nodes !== roadmap.nodes.length) countMismatches.push(`${entry.id}: nodes ${entry.nodes} != ${roadmap.nodes.length}`);
    if (entry.resources !== resources) countMismatches.push(`${entry.id}: resources ${entry.resources} != ${resources}`);
  }
  assert.deepEqual(countMismatches, []);
});

test('English and Bengali translation keys have parity', () => {
  assert.deepEqual(localeKeys(parse('en.json')), localeKeys(parse('bn.json')));
});

test('service worker precaches all active runtime assets and every roadmap JSON', () => {
  const source = read('sw.js');
  const staticAssets = [...source.matchAll(/['"](\.\/[^'"]+)['"]/g)].map((match) => match[1]);
  const requiredAssets = [
    './index.html', './roadmap.html', './css/style.css', './manifest.json',
    './achievements.json', './en.json', './bn.json', './roadmaps/index.json',
    ...readdirSync(path.join(root, 'js')).filter((file) => file.endsWith('.js')).map((file) => `./js/${file}`),
  ];
  for (const asset of requiredAssets) {
    assert.ok(staticAssets.includes(asset), `missing precache entry ${asset}`);
    const resolved = path.resolve(root, asset.slice(2));
    assert.ok(resolved.startsWith(`${root}${path.sep}`), `asset must remain under project root: ${asset}`);
    assert.doesNotThrow(() => read(asset.slice(2)), `missing precache asset ${asset}`);
  }
  const roadmapList = source.match(/const ROADMAP_FILES\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(roadmapList, 'ROADMAP_FILES must be declared');
  const roadmapIds = [...roadmapList[1].matchAll(/['"]([a-z0-9-]+)['"]/g)].map((match) => match[1]).sort();
  assert.deepEqual(roadmapIds, roadmapFiles.map((file) => path.basename(file, '.json')).sort());
  assert.match(source, /const CACHE_NAME\s*=\s*['"]devroadmaps-v7['"]/);
  assert.match(source, /response\.ok && response\.type !== ['"]opaque['"]/);
  assert.match(source, /!response\.ok \|\| response\.type === ['"]opaque['"]/);
  assert.match(source, /key\.startsWith\(['"]devroadmaps-['"]\)/);
  assert.match(source, /requestUrl\.pathname\.endsWith\(['"]\/roadmap\.html['"]\)/);
  assert.match(source, /new Response\(['"]Offline['"], \{ status: 503/);

  const expectedSlugs = parse('roadmaps/index.json').map((roadmap) => roadmap.id).sort();
  const mainSlugs = [...read('js/main.js').matchAll(/slug:\s*['"]([a-z0-9-]+)['"]/g)].map((match) => match[1]).sort();
  assert.deepEqual(mainSlugs, expectedSlugs, 'main.js roadmap list must match index.json');
  const importSlugsBlock = read('js/data-export.js').match(/const IMPORT_ROADMAP_SLUGS\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(importSlugsBlock, 'data import roadmap whitelist must be declared');
  const importSlugs = [...importSlugsBlock[1].matchAll(/['"]([a-z0-9-]+)['"]/g)].map((match) => match[1]).sort();
  assert.deepEqual(importSlugs, expectedSlugs, 'data import whitelist must match index.json');
});

test('manifest icons and local assets referenced by both HTML pages exist', () => {
  for (const icon of parse('manifest.json').icons) {
    assert.ok(!/^(?:javascript|data):/i.test(icon.src), `unsafe icon URL ${icon.src}`);
    assert.doesNotThrow(() => read(icon.src), `missing manifest icon ${icon.src}`);
  }
  for (const page of ['index.html', 'roadmap.html']) {
    const source = read(page);
    for (const match of source.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
      const value = match[1];
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value)) continue;
      const localPath = value.split(/[?#]/, 1)[0];
      if (!localPath) continue;
      const resolved = path.normalize(path.join(path.dirname(page), decodeURIComponent(localPath)));
      assert.doesNotThrow(() => read(resolved), `${page}: missing local asset ${value}`);
    }
  }
});

test('HTML IDs are unique and external targets declare noopener', () => {
  for (const page of ['index.html', 'roadmap.html']) {
    const source = read(page);
    const ids = [...source.matchAll(/\bid=["']([^"']+)["']/gi)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${page}: duplicate id`);
    const externalTargets = [...source.matchAll(/<a\b[^>]*\btarget=["']_blank["'][^>]*>/gi)].map((match) => match[0]);
    for (const anchor of externalTargets) assert.match(anchor, /\brel=["'][^"']*\bnoopener\b[^"']*["']/i, `${page}: target=_blank must be noopener`);
  }
});

test('palette, navigation, and mobile layouts expose accessible behavior without fixed overflow widths', () => {
  const palette = read('js/command-palette.js');
  assert.match(palette, /role="dialog"\s+aria-modal="true"/);
  assert.match(palette, /role="combobox"/);
  assert.match(palette, /role="listbox"/);
  assert.match(palette, /aria-activedescendant/);
  assert.match(palette, /previousPaletteFocus\?\.isConnected\)\s*previousPaletteFocus\.focus\(\)/);
  assert.match(read('index.html'), /id="bookmarkToggle"[^>]*aria-expanded="false"/);
  assert.match(read('index.html'), /aria-label="Search roadmaps"/);
  assert.match(read('js/main.js'), /aria-expanded/);
  assert.match(read('css/style.css'), /minmax\(min\(100%, 300px\), 1fr\)/);
  assert.match(read('css/style.css'), /\.skill-radar-chart svg \{[^}]*max-width: 100%/);
  assert.match(read('css/style.css'), /\.roadmap-card\[hidden\] \{ display: none !important; \}/);
  assert.doesNotMatch(read('roadmap.html'), /class="nav-links"[^>]*style="display:\s*flex/i);
});

test('sitemap has exactly one route for every indexed roadmap and no index.json route', () => {
  const sitemap = read('sitemap.xml');
  const routes = [...sitemap.matchAll(/<loc>[^<]*roadmap\.html\?roadmap=([^<]+)<\/loc>/g)].map((match) => match[1]).sort();
  assert.deepEqual(routes, parse('roadmaps/index.json').map((roadmap) => roadmap.id).sort());
  assert.doesNotMatch(sitemap, /index\.json/);
});

test('shared security helpers escape HTML, reject unsafe URLs, and validate slugs', () => {
  const context = vm.createContext({ localStorage: { getItem: () => '{invalid' }, URL });
  addMainHelpers(context);
  const helpers = vm.runInContext('({ escapeHTML, safeUrl, isUnsafeKey, safeParseJSON, readStoredJSON, isValidRoadmapSlug, clampInt })', context);
  assert.equal(helpers.escapeHTML(`'"<&>`), '&#39;&quot;&lt;&amp;&gt;');
  assert.equal(helpers.safeUrl('https://example.com/path'), 'https://example.com/path');
  assert.equal(helpers.safeUrl('javascript:alert(1)'), '');
  assert.equal(helpers.safeUrl('data:text/html,hi'), '');
  assert.equal(helpers.isUnsafeKey('__proto__'), true);
  assert.equal(helpers.isUnsafeKey('constructor'), true);
  assert.equal(helpers.isUnsafeKey('prototype'), true);
  const parsed = JSON.parse(JSON.stringify(helpers.safeParseJSON('{"__proto__":{"polluted":true},"safe":1}', {})));
  assert.deepEqual(parsed, { safe: 1 });
  assert.equal({}.polluted, undefined);
  assert.deepEqual(JSON.parse(JSON.stringify(helpers.readStoredJSON('broken', { safe: true }))), { safe: true });
  assert.equal(helpers.isValidRoadmapSlug('backend'), true);
  assert.equal(helpers.isValidRoadmapSlug('../index'), false);
  assert.equal(helpers.clampInt(9, 0, 5), 5);
});

test('forum rendering escapes hostile stored posts and neutralizes unsafe avatar URLs', () => {
  const container = { innerHTML: '' };
  const hostilePost = {
    id: '1);globalThis.compromised=true;//',
    category: '"><svg/onload=alert(1)>',
    author: '"><img src=x onerror=alert(1)>',
    avatar: 'javascript:alert(1)',
    title: '<svg onload=alert(1)>',
    message: '<img src=x onerror=alert(1)>',
    timestamp: '2026-12-23T00:00:00.000Z',
    likes: 0,
    replies: 0,
  };
  const context = vm.createContext({
    localStorage: { getItem: () => JSON.stringify([hostilePost]) },
    document: {
      addEventListener() {},
      getElementById: (id) => id === 'test-forum' ? container : null,
      querySelectorAll: () => [],
    },
    URL,
  });
  addMainHelpers(context);
  vm.runInContext(read('js/community-forum.js'), context);
  vm.runInContext("renderForum('test-forum')", context);
  assert.match(container.innerHTML, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(container.innerHTML, /likePost\(0\)/);
  assert.doesNotMatch(container.innerHTML, /javascript:|<img src=x onerror|<svg onload/);
  assert.equal(vm.runInContext('globalThis.compromised', context), undefined);
});

test('notes rendering escapes hostile stored titles and contents', () => {
  const container = { innerHTML: '' };
  const storedNotes = JSON.stringify({
    backend: [{ id: 123, title: '<img src=x onerror=alert(1)>', content: '<svg onload=alert(1)>', updatedAt: '2026-12-23' }],
  });
  const context = vm.createContext({
    localStorage: { getItem: () => storedNotes },
    document: { addEventListener() {}, getElementById: (id) => id === 'notes-panel' ? container : null },
    URL,
  });
  addMainHelpers(context);
  vm.runInContext(read('js/notes.js'), context);
  vm.runInContext("renderNotesPanel('backend', 'notes-panel')", context);
  assert.match(container.innerHTML, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(container.innerHTML, /&lt;svg onload=alert\(1\)&gt;/);
  assert.doesNotMatch(container.innerHTML, /<img src=x onerror|<svg onload/);
});

test('notes normalize parseable but malformed local storage shapes before mutation', () => {
  const storage = {
    value: '{"backend":{}}',
    getItem() { return this.value; },
    setItem(key, value) { this.value = value; },
  };
  const context = vm.createContext({
    localStorage: storage,
    document: { addEventListener() {} },
    URL,
  });
  addMainHelpers(context);
  vm.runInContext(read('js/notes.js'), context);
  assert.doesNotThrow(() => vm.runInContext("saveNote('backend', 'Title', 'Body')", context));
  assert.doesNotThrow(() => vm.runInContext("updateNote('backend', 1, 'Updated', 'Body')", context));
  assert.doesNotThrow(() => vm.runInContext("deleteNote('backend', 1)", context));
});

test('backup import filters unsupported keys and prototype-pollution properties', () => {
  const context = vm.createContext({ localStorage: { getItem: () => null } });
  vm.runInContext(read('js/data-export.js'), context);
  const result = vm.runInContext(`sanitizeImportData(JSON.parse(${JSON.stringify(
    '{"devroadmaps-bookmarks":"{\\"backend\\":true}","color-theme":"dark","progress-backend":"{\\"node\\":true}","__proto__":"{\\"polluted\\":true}","constructor":"{}","unrelated":"{}","progress-../bad":"{}"}',
  )}))`, context);
  const safeResult = JSON.parse(JSON.stringify(result));
  assert.deepEqual(safeResult, {
    'devroadmaps-bookmarks': '{"backend":true}',
    'color-theme': 'dark',
    'progress-backend': '{"node":true}',
  });
  assert.equal({}.polluted, undefined);
});

test('application sources contain no common hardcoded secret formats', () => {
  const sourceFiles = [
    'index.html', 'roadmap.html', 'sw.js', 'achievements.json', 'en.json', 'bn.json', 'manifest.json',
    ...roadmapFiles.map((file) => `roadmaps/${file}`),
    ...readdirSync(path.join(root, 'js')).filter((file) => file.endsWith('.js')).map((file) => `js/${file}`),
  ];
  const secretPatterns = [
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /\bAKIA[0-9A-Z]{16}\b/,
    /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
    /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/,
    /\bsk_live_[A-Za-z0-9]{16,}\b/,
  ];
  for (const file of sourceFiles) {
    const source = read(file);
    for (const pattern of secretPatterns) assert.doesNotMatch(source, pattern, `${file}: possible hardcoded secret`);
  }
});