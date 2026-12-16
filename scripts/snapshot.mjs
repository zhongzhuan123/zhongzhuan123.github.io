import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const providers = new Map(
  Object.entries({
    OpenAI: 'GPT',
    Anthropic: 'Claude',
    Google: 'Gemini',
    xAI: 'Grok',
    智谱: 'GLM',
    月之暗面: 'Kimi',
    阿里云: 'Qwen',
    ByteDance: '豆包',
  }),
);
const text = (s) => typeof s === 'string' && s.trim().length > 0 && s.length <= 240 && !/[\x00-\x1f]/.test(s);
const slug = (s) => text(s) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
const nonnegative = (n) => Number.isFinite(n) && n >= 0;
const day = 86400000;
const snapshot = fileURLToPath(new URL('../directory.json', import.meta.url));

export function validate(data) {
  const { date, sites, models, offers } = data;
  assert(
    /^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(date).toISOString().startsWith(date),
    'Invalid snapshot date',
  );
  const ids = new Set(sites.map((s) => s.slug));
  const modelIds = new Set(models.map((m) => m.slug));
  assert(ids.size === sites.length && ids.size >= 500, 'Duplicate or incomplete directory');
  assert(modelIds.size === models.length && modelIds.size >= 20, 'Duplicate or incomplete models');
  for (const m of models) {
    assert(
      slug(m.slug) && text(m.provider) && text(m.name) && ['text', 'image', 'video'].includes(m.type),
      'Bad model',
    );
  }
  for (const s of sites) {
    assert(slug(s.slug) && text(s.name), `Invalid site ${s.slug}`);
    assert(
      [s.families, s.pay, s.mentions, s.keywords].every((v) => Array.isArray(v) && v.every(text)),
      s.slug,
    );
    assert(
      [s.invoice, s.refund].every((v) => v === null || typeof v === 'boolean'),
      s.slug,
    );
    assert(s.established === null || /^\d{4}-\d\d-\d\d$/.test(s.established), s.slug);
    assert(s.uptime === null || (nonnegative(s.uptime) && s.uptime <= 100), s.slug);
    assert(s.latency === null || nonnegative(s.latency), s.slug);
  }
  const bySite = new Map();
  for (const r of offers) {
    assert(ids.has(r.site) && modelIds.has(r.model) && text(r.channel), 'Orphan offer');
    assert(['per_call', 'per_second', 'per_1m_tokens', null].includes(r.unit), 'Unknown billing unit');
    assert(
      [r.input, r.output].every((v) => v === null || (r.unit && nonnegative(v))),
      'Invalid price',
    );
    assert(r.unit === 'per_1m_tokens' || r.output === null);
    assert(r.tier === null || text(r.tier));
    assert(['pass', 'fail', null].includes(r.test));
    if (!bySite.has(r.site)) bySite.set(r.site, new Set());
    bySite.get(r.site).add(r.model);
  }
  assert(bySite.size >= 50 && offers.length >= 500, 'Insufficient channel coverage');
  for (const s of sites) assert.deepEqual(s.models, [...(bySite.get(s.slug) || [])], s.slug);
  return data;
}

export function combine(dir, board, details) {
  assert.equal(board.schemaVersion, 1);
  assert.equal(details.schemaVersion, 1);
  assert.equal(board.generatedAt, details.generatedAt, 'Model and site exports out of sync');
  assert.deepEqual(board.measurementWindow, details.measurementWindow);
  assert(
    Math.abs(Date.parse(dir.generatedAt) - Date.parse(board.generatedAt)) < 3600000,
    'Directory is out of sync',
  );
  assert.equal(
    new Date(Date.parse(dir.generatedAt) + 8 * 3600000).toISOString().slice(0, 10),
    dir.updatedDate,
  );
  const models = Object.values(board.models).map((m) => ({
    slug: m.slug,
    name: m.name,
    provider: m.provider.toLowerCase(),
    type: m.modelType,
  }));
  // Check both directions of the export, including mixed units and repeated channel names.
  const key = (m, s, r) => JSON.stringify([m, s, r.channel, r.billingUnit, r.unitPrice]);
  const expected = models.flatMap((m) => board.models[m.slug].offers.map((r) => key(m.slug, r.siteSlug, r)));
  const found = [];
  const offers = [];
  const sites = dir.sites.map((t) => {
    const id = t.url.split('/').at(-2);
    assert(slug(id) && t.url === `https://www.hvoyai.com/sites/${id}/`, 'Unexpected site URL');
    const detail = details.sites[id];
    if (detail) assert.equal(detail.slug, id);
    const matches = new Set();
    for (const r of detail?.models || []) {
      assert.equal(r.currency, 'CNY');
      found.push(key(r.modelSlug, id, r));
      matches.add(r.modelSlug);
      const unit = r.billingUnit,
        price = r.unitPrice;
      if (unit === 'per_1m_tokens' && price != null)
        assert(typeof price === 'object' && ('input' in price || 'output' in price));
      offers.push({
        site: id,
        model: r.modelSlug,
        channel: r.channel,
        unit,
        tier: r.priceTier ?? null,
        input: unit === 'per_1m_tokens' ? (price?.input ?? null) : price,
        output: price?.output ?? null,
        test: r.lastTestResult,
      });
    }
    // Only extract allowlisted names from provider-supplied marketing text.
    const mentions = ['Claude Code', 'Codex'].filter((k) =>
      new RegExp(k.replace(' ', '\\s*'), 'i').test(t.description),
    );
    const keywords = [
      'GPT',
      'Claude',
      'Gemini',
      'DeepSeek',
      'Grok',
      'Kimi',
      'GLM',
      'Qwen',
      'MiniMax',
      'Seedance',
      'Cursor',
      'OpenCode',
      'Cline',
      'Nano Banana',
      'Veo',
    ].filter((k) => new RegExp(k.replace(' ', '\\s*'), 'i').test(t.description));
    return {
      slug: id,
      name: t.name,
      families: t.models.map((k) => providers.get(k) || k),
      models: [...matches],
      mentions,
      keywords,
      established: t.establishedDate || null,
      uptime: t.uptime,
      latency: t.latencyMs,
      invoice: t.supportsInvoice,
      refund: t.supportsRefund,
      pay: t.paymentMethods,
    };
  });
  expected.sort();
  found.sort();
  assert(
    expected.length === found.length && expected.every((v, i) => v === found[i]),
    'Mismatched channel exports',
  );
  return validate({ date: dir.updatedDate, generatedAt: board.generatedAt, models, sites, offers });
}

export function checkUpdate(data, old, now = Date.now()) {
  assert(
    data.date >= old.date &&
      (!old.generatedAt || Date.parse(data.generatedAt) >= Date.parse(old.generatedAt)),
    'Snapshot regression',
  );
  const age = now - Date.parse(data.generatedAt);
  assert(age >= -3600000 && age <= 2 * day, 'Stale or future export');
  for (const name of ['sites', 'models', 'offers']) {
    const count = Array.isArray(old[name]) ? old[name].length : old[name];
    assert(Number.isInteger(count) && data[name].length >= count * 0.8, `Abnormal drop in ${name}`);
  }
}

export async function downloadSources(key) {
  assert(key?.trim(), 'Set EXPORT_DATA_API_KEY before syncing');
  const names = ['relay-sites', 'model-leaderboards', 'relay-site-details'];
  const sources = await Promise.all(names.map(async (name) => {
    let status;
    try {
      const response = await fetch(`https://www.hvoyai.com/api/exports/v1/${name}`, {
        headers: { Authorization: `Bearer ${key.trim()}`, Accept: 'application/json' },
        redirect: 'error',
        signal: AbortSignal.timeout(45_000),
      });
      status = response.status;
      if (status !== 200 || !response.body) throw new Error();
      const chunks = [];
      let size = 0;
      for await (const chunk of response.body) {
        size += chunk.length;
        if (size > 24_000_000) throw new Error();
        chunks.push(chunk);
      }
      const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (JSON.stringify(data).includes(key.trim())) throw new Error();
      return data;
    } catch {
      // Request errors and JSON parser messages may contain private data.
      throw new Error(`Export ${name} failed${status ? ` (HTTP ${status})` : ''}`);
    }
  }));
  // Upstream replaces the three files separately; never mix two daily batches.
  assert(sources.every((s) => s.generatedAt === sources[0].generatedAt), 'Exports out of sync');
  return sources;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  assert(
    files.length === 0 || files.length === 3,
    'Pass directory, model leaderboard and site detail JSON files, or no arguments',
  );
  const sources = files.length
    ? files.map((file) => JSON.parse(fs.readFileSync(file, 'utf8')))
    : await downloadSources(process.env.EXPORT_DATA_API_KEY);
  const data = combine(...sources);
  // A clean CI checkout has no previous private snapshot. Keep only counts and time.
  const baseline = snapshot + '.baseline';
  const old = fs.existsSync(snapshot) ? JSON.parse(fs.readFileSync(snapshot, 'utf8'))
    : fs.existsSync(baseline) ? JSON.parse(fs.readFileSync(baseline, 'utf8')) : data;
  checkUpdate(data, old);
  fs.writeFileSync(snapshot + '.tmp', JSON.stringify(data));
  fs.renameSync(snapshot + '.tmp', snapshot);
  fs.writeFileSync(baseline, JSON.stringify({
    date: data.date, generatedAt: data.generatedAt,
    sites: data.sites.length, models: data.models.length, offers: data.offers.length,
  }));
  console.log(
    data.date,
    data.sites.length,
    'sites',
    data.models.length,
    'models',
    data.offers.length,
    'channels',
  );
}
