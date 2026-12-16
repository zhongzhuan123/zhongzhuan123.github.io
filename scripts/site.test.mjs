import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkUpdate, combine, downloadSources, validate } from './snapshot.mjs';
import { coverageSummary, directoryPages, topicPages, workloadRows } from './pages.mjs';

const snapshot = JSON.parse(fs.readFileSync(new URL('../directory.json', import.meta.url)));
const at = Date.parse(snapshot.generatedAt);
const views = topicPages(snapshot);
const page = (slug) => views.find((p) => p.path === `/${slug}/`).html;
function items(id) {
  const schema = JSON.parse(page(id).match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  return schema['@graph'][1].mainEntity.itemListElement.map((x) => x.url.split('/')[4]);
}

test('invalid site, duplicate, unknown billing unit, negative price and dangling channel stop a build', () => {
  validate(snapshot);
  for (const change of [
    (d) => (d.sites[0].slug = '../other'),
    (d) => d.sites.push(d.sites[0]),
    (d) => (d.offers[0].unit = 'per_hour'),
    (d) => (d.offers[0].input = -1),
    (d) => (d.offers[0].model = 'missing'),
    (d) => (d.sites[0].uptime = 101),
    (d) => (d.sites[0].models = []),
    (d) => (d.offers[0].test = 'maybe'),
  ]) {
    const data = structuredClone(snapshot);
    change(data);
    assert.throws(() => validate(data));
  }
});
test('download only the three fixed exports, using the header and no redirects', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async (url) =>
    Response.json({ generatedAt: snapshot.generatedAt, name: url.split('/').at(-1) }),
  );
  await assert.rejects(downloadSources(''), /EXPORT_DATA_API_KEY/);
  assert.equal(request.mock.callCount(), 0);
  const names = ['relay-sites', 'model-leaderboards', 'relay-site-details'];
  const data = await downloadSources('test-key');
  assert.deepEqual(data.map((d) => d.name), names);
  assert.equal(request.mock.callCount(), names.length);
  for (const [i, call] of request.mock.calls.entries()) {
    const [url, options] = call.arguments;
    assert.equal(url, `https://www.hvoyai.com/api/exports/v1/${names[i]}`);
    assert.equal(options.headers.Authorization, 'Bearer test-key');
    assert.equal(options.redirect, 'error');
  }
});

test('reject authentication errors, malformed responses and mixed daily batches', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async () => new Response('private', { status: 401 }));
  await assert.rejects(downloadSources('test-key'), { message: 'Export relay-sites failed (HTTP 401)' });
  request.mock.mockImplementation(async () => new Response('private'));
  await assert.rejects(downloadSources('test-key'), { message: 'Export relay-sites failed (HTTP 200)' });
  request.mock.mockImplementation(async (url) => Response.json({
    generatedAt: new Date(at + (url.endsWith('/relay-sites') ? 1000 : 0)).toISOString(),
  }));
  await assert.rejects(downloadSources('test-key'), /out of sync/);
});

test('reject mismatched export times, stale, regressing, future and truncated snapshots', () => {
  assert.throws(
    () => combine({}, { schemaVersion: 1, generatedAt: 'a' }, { schemaVersion: 1, generatedAt: 'b' }),
    /out of sync/,
  );
  checkUpdate(snapshot, snapshot, at);
  const baseline = { date: snapshot.date, generatedAt: snapshot.generatedAt,
    sites: snapshot.sites.length, models: snapshot.models.length, offers: snapshot.offers.length };
  checkUpdate(snapshot, baseline, at);
  assert.throws(() => checkUpdate({ ...snapshot, sites: [] }, baseline, at), /drop/);
  assert.throws(() => checkUpdate(snapshot, snapshot, at + 49 * 3600000), /Stale/);
  assert.throws(() => checkUpdate(snapshot, snapshot, at - 2 * 3600000), /future/);
  assert.throws(() => checkUpdate({ ...snapshot, date: '2000-01-01' }, snapshot, at), /regression/);
  assert.throws(
    () => checkUpdate({ ...snapshot, offers: snapshot.offers.slice(0, 1) }, snapshot, at),
    /drop/,
  );
});
test('client names alone are not model support; policies must be affirmative', () => {
  for (const [topic, tool, provider] of [
    ['codex', 'Codex', 'openai'],
    ['claude-code', 'Claude Code', 'anthropic'],
  ]) {
    const ids = snapshot.models
      .filter((m) => m.provider === provider && m.type === 'text')
      .map((m) => m.slug);
    assert.deepEqual(
      items(topic),
      snapshot.sites
        .filter((s) => s.mentions.includes(tool) && s.models.some((id) => ids.includes(id)))
        .map((s) => s.slug),
    );
  }
  for (const flag of ['invoice', 'refund'])
    assert.deepEqual(
      items(flag),
      snapshot.sites.filter((s) => s[flag] === true).map((s) => s.slug),
    );
  assert.deepEqual(
    items('stable'),
    snapshot.sites.filter((s) => s.uptime >= 99).map((s) => s.slug),
  );
});
test('coverage counts distinct sites and requires a passing test on the priced channel itself', () => {
  const good = { unit: 'per_1m_tokens', input: 1, output: 2, test: 'pass' };
  const missing = { ...good, output: null };
  const failed = { ...good, test: 'fail' };
  const rows = new Map([['a', [failed, missing]]]);
  assert.equal(coverageSummary(rows), '1 家候选站点，暂无可比报价。');
  rows.set('b', [{ ...good, test: null }, missing]);
  rows.set('c', [good, good]);
  assert.match(coverageSummary(rows), /^3 家候选站点中，2 家有可比报价，其中 1 家/);
  for (const client of ['codex', 'claude-code'])
    assert.match(page(client), /class="coverage">[^<]*模型检测不代表客户端兼容性测试/);
});
test('extra directory links depend on this batch, not unrelated sites', () => {
  const s = { ...snapshot.sites[0], families: [], mentions: [], models: [], uptime: null };
  const sites = Array.from({ length: 51 }, (_, i) => ({ ...s, invoice: i < 50, refund: i === 50 }));
  const [first, second] = directoryPages({ ...snapshot, sites });
  assert.match(first.html, /href="\.\.\/invoice\/"/);
  assert.doesNotMatch(first.html, /href="\.\.\/refund\/"/);
  assert.match(second.html, /href="\.\.\/\.\.\/\.\.\/refund\/"/);
  assert.doesNotMatch(second.html, /href="\.\.\/\.\.\/\.\.\/invoice\/"/);
});
test('fixed workloads never mix units, tiers, channels, or failed tests', () => {
  const a = { model: 'x', site: 'one', unit: 'per_second', input: 0.2, tier: '480p', test: null };
  const rows = [
    a,
    { ...a, input: 0.1, tier: '720p' },
    { ...a, unit: 'per_call' },
    { ...a, tier: null },
    { ...a, test: 'fail' },
  ];
  assert.deepEqual(
    workloadRows('seedance', rows).map((r) => r.costs),
    [
      [1, 2],
      [0.5, 1],
    ],
  );
  assert.deepEqual(
    workloadRows('nano-banana', rows).map((r) => r.costs),
    [[2, 20]],
  );
  const text = { model: 'g', unit: 'per_1m_tokens', input: 1, output: 10, test: 'pass' };
  assert.deepEqual(
    workloadRows('codex', [text, { ...text, output: null }, { ...text, test: null }]).map((r) => r.costs),
    [[0.04, 0.2 + 0.1]],
  );
});
test('escape hostile display names in metadata, rows and JSON-LD', () => {
  const name = '</script><img src=x onerror=alert(1)>';
  const html = directoryPages({ ...snapshot, sites: [{ ...snapshot.sites[0], name }] })[0].html;
  assert(!html.includes(name));
  assert(html.includes('&lt;/script&gt;'));
});
test('directory self canonicals and prev/next handle exact and partial final batches', () => {
  for (const n of [50, 51, 100]) {
    const pages = directoryPages({ ...snapshot, sites: snapshot.sites.slice(0, n) });
    assert.equal(pages.length, Math.ceil(n / 50));
    assert(!pages[0].html.includes('rel="prev"'));
    assert(!pages.at(-1).html.includes('rel="next"'));
    assert.equal(pages.at(-1).path, n === 50 ? '/sites/' : '/sites/page/2/');
  }
});
