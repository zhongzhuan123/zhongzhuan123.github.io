import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { topics } from './topics.mjs';
import { validate } from './snapshot.mjs';
import { head, origin, topicPages, directoryPages } from './pages.mjs';
import '../assets/view.js';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const { escape: esc, icon, card, refer } = globalThis.DirectoryView;
const data = JSON.parse(fs.readFileSync('directory.json', 'utf8'));
const { sites, models, offers, date } = validate(data);
const quotes = [];
for (const provider of ['openai', 'anthropic', 'google', 'deepseek']) {
  for (const model of models.filter((m) => m.provider === provider && m.type === 'text')) {
    const rows = offers.filter(
      (r) =>
        r.model === model.slug &&
        r.test === 'pass' &&
        r.unit === 'per_1m_tokens' &&
        r.input > 0 &&
        r.output > 0,
    );
    if (!rows.length) continue;
    const best = rows.sort((a, b) => a.input - b.input || a.output - b.output)[0];
    quotes.push({
      ...best,
      id: model.slug,
      name: sites.find((s) => s.slug === best.site).name,
      count: new Set(rows.map((r) => r.site)).size,
    });
    break;
  }
}
assert(quotes.length >= 3, 'Too few comparable text models');
for (const s of sites) {
  assert(/^[a-z0-9-]+$/.test(s.slug));
  if (fs.existsSync(`assets/sites/${s.slug}.webp`)) s.logo = true;
}
// Never serialize the export objects directly into the public search catalog.
const catalog = {
  sites: sites.map(({ slug, name, families, models, mentions, keywords, established,
    uptime, latency, invoice, refund, pay, logo }) => ({ slug, name, families, models, mentions,
    keywords, established, uptime, latency, invoice, refund, pay, logo })),
  models: models.map(({ slug, name, type }) => ({ slug, name, type })),
};
const brand = `<a class="brand" href="#top"><img src="assets/brand/mark.svg" width="36" height="34" alt="">中转<span>123</span></a>`;
const modelHref = (name) => `${topics.find((t) => t.name === name).id}/`;
const filters = [
  ['all', '全部推荐'],
  ['coding', 'AI 编程'],
  ['text', 'AI 对话'],
  ['image', '生图视频'],
  ['stable', '高可用'],
  ['refund', '支持退款'],
  ['invoice', '可开票'],
];
const total = sites.length.toLocaleString('en-US');
const h = `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${head({ path: '/', date, items: sites.slice(0, 12), title: 'AI中转站推荐｜GPT、Claude、Gemini API中转站导航 - 中转123', description: `中转123 收录 ${total} 家 AI 中转站，提供 GPT、Claude、Gemini、Codex、DeepSeek 等 API 中转站查询与推荐。按型号对比渠道报价，查看历史在线率、响应延迟和退款开票政策。` })}
<link rel="icon" href="assets/brand/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/main.css">
<script defer src="assets/local.js"></script><script defer src="assets/view.js"></script><script defer src="assets/app.js"></script>
</head>
<body id="top"><a class="skip" href="#directory">跳到中转站推荐</a>
<header><div class="wrap bar">${brand}
<nav id="links" aria-label="主导航"><a href="#directory">中转站导航</a><a href="#models">模型分类</a><a href="#prices">API 价格</a><a href="#guide">使用指南</a></nav>
<div class="actions"><button class="saved js" aria-pressed="false">${icon('star')}我的收藏</button><a class="solid" href="${refer('', 'home-nav')}" target="_blank" rel="noopener">禾维 AI ${icon('out', 15)}</a><button class="toggle js" aria-controls="links" aria-expanded="false" aria-label="切换导航">${icon('menu', 22)}</button></div>
</div></header>
<main>
<section class="hero"><img class="flight" src="assets/brand/flight.svg" alt="" fetchpriority="high">
<div class="wrap intro"><h1>AI 中转站推荐与导航</h1>
<p>收录 ${total} 家 API 中转站，查模型、比价格、看稳定性。</p>
<form class="js search" role="search" action="#directory">${icon('search', 22)}<input id="query" aria-label="搜索中转站或模型" name="q" type="search" autocomplete="off" placeholder="搜索中转站、模型或服务商"><kbd>/</kbd><button class="solid">搜索 ${icon('arrow', 17)}</button></form>
<div class="popular"><span>热门搜索</span>${['GPT', 'Claude', 'Gemini', 'Codex', 'DeepSeek'].map((k) => `<a class="topic" href="${modelHref(k)}">${k}</a>`).join('')}</div>
</div></section>
<section class="wrap directory" id="directory"><div class="section-head"><h2>中转站推荐</h2><span class="stamp">${icon('refresh', 14)} 数据更新 <time>${date}</time></span><a class="all" href="sites/">查看全部 ${total} 家 ${icon('arrow', 17)}</a></div>
<p class="directory-note">默认按禾维公开目录顺序展示。建议先按模型查渠道报价，再比较站点的历史在线率和延迟。</p>
<div class="controls js"><div class="filters" role="group" aria-label="筛选中转站">${filters.map(([key, label]) => `<button data-filter="${key}" aria-pressed="${key === 'all'}">${label}</button>`).join('')}</div>
<div class="sorting"><label>${icon('sort', 16)}<select aria-label="排序"><option value="rank">默认排序</option><option value="uptime">在线率优先</option><option value="latency">延迟最低</option></select>${icon('down', 14)}</label><button class="layout" aria-label="列表视图" title="切换列表视图" aria-pressed="false">${icon('list', 19)}</button></div></div>
<div id="results" aria-live="polite"></div>
<div class="cards">${sites
  .slice(0, 12)
  .map((s) => card(s))
  .join('\n')}</div>
<button class="more js">加载更多 ${icon('down', 16)}</button>
<noscript>当前展示前 12 家。<a href="sites/">浏览完整中转站目录 →</a></noscript>
</section>
<section class="wrap topics" id="models"><h2>按模型查找中转站</h2>
<div class="topic-grid">${topics
  .filter((t) => !t.scene)
  .map(
    ({ name, logo }) =>
      `<a href="${modelHref(name)}" class="topic"><img alt="" width="26" height="26" src="assets/providers/${logo}.svg" loading="lazy">${name} 中转站 ${icon('arrow', 17)}</a>`,
  )
  .join('')}</div></section>
<section class="wrap topics" id="scenes"><h2>按场景和服务选站</h2>
<div class="topic-grid">${topics
  .filter((t) => t.scene)
  .map((t) => `<a href="${t.id}/">${t.name}中转站 ${icon('arrow', 17)}</a>`)
  .join('')}</div></section>
<section class="wrap quotes" id="prices"><h2>热门模型 API 价格</h2><p>人民币 / 百万 tokens。选取最近检测通过、有完整报价且输入单价最低的渠道，输出价取自同一渠道。</p>
<div class="table-box"><table><thead><tr><th>模型</th><th>中转站 / 渠道</th><th>输入价</th><th>输出价</th><th>可比站点</th></tr></thead><tbody>
${quotes.map((q) => `<tr><td><a href="${refer(`leaderboard/${q.id}/`, 'home-price-' + q.id)}" target="_blank" rel="noopener">${esc(models.find((m) => m.slug === q.id).name)} ${icon('out', 14)}</a></td><td>${esc(q.name)} / ${esc(q.channel)}</td><td>¥${q.input}</td><td>¥${q.output}</td><td>${q.count} 家</td></tr>`).join('')}
</tbody></table></div></section>
<section class="guide" id="guide"><div class="wrap"><h2>如何选择 API 中转站？</h2>
<div><details open><summary>模型有报价，就能接入我的工具吗？</summary><p>先核对具体型号和协议。例如用 Codex 时要确认所需的 Responses 接口和工具调用。站点简介提及客户端，并不代表所有渠道都通过了兼容性测试。</p></details>
<details><summary>低价和高在线率，应该先看哪项？</summary><p>按你的实际输入、输出和缓存用量算单次费用，再小额试用。在线率是站点历史汇总，不能代表某条线路此刻可用；高可用筛选采用在线率不低于 99% 的站点。</p></details>
<details><summary>这些数据来自哪里？</summary><p>目录及渠道报价来自 <a href="${refer('', 'home-source')}">禾维 AI</a>，快照日期 ${date}。默认沿用来源顺序，不随机轮换。模型标签参考厂商与站点资料，缺失指标显示为「—」。退款、开票以服务商最新条款为准。点击卡片可查看禾维档案。</p></details></div></div></section>
</main><footer><div class="wrap">${brand}<span>独立第三方导航 · 请先小额测试</span><a href="#top">返回顶部 ↑</a></div></footer>
<script id="catalog" type="application/json">${JSON.stringify(catalog).replaceAll('<', '\\u003c')}</script>
</body></html>`;
const pages = [{ path: '/', html: h }, ...topicPages(data), ...directoryPages(data)];
assert.equal(new Set(pages.map((p) => p.path)).size, pages.length);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(({ path }) => `  <url><loc>${origin}${path}</loc><lastmod>${date}</lastmod></url>`).join('\n')}
</urlset>\n`;
const robots = `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`;
// Keep the local preview in the root. Only publish files from this build's manifest.
const files = new Map(pages.map(({ path, html }) => [path.slice(1) + 'index.html', html]));
files.set('sitemap.xml', sitemap);
files.set('robots.txt', robots);
files.set('.nojekyll', '');
const output = process.argv.includes('--dist') ? 'dist/' : '';
if (output) {
  assert(
    !fs.existsSync(output) || !fs.readdirSync(output).length,
    'Use an empty dist/ to avoid deploying stale files',
  );
  fs.cpSync('assets', output + 'assets', { recursive: true });
}
for (const [name, content] of files) {
  const target = output + name;
  fs.mkdirSync(target.slice(0, target.lastIndexOf('/') + 1) || '.', { recursive: true });
  fs.writeFileSync(target, content);
}
console.log(`Built ${pages.length} HTML pages in ${output || 'project root'} (${date})`);
