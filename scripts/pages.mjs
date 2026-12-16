import assert from 'node:assert/strict';
import { coreTopics, topics } from './topics.mjs';
import '../assets/view.js';
const { escape: esc, icon, refer } = globalThis.DirectoryView;
export const origin = 'https://zhongzhuan123.github.io';
export const pageSize = 50;
export const directoryPath = (n) => (n === 1 ? '/sites/' : `/sites/page/${n}/`);
const byId = new Map(topics.map((t) => [t.id, t]));
const json = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');
const link = (s, slot) =>
  `<a class="profile" href="${refer(`sites/${s.slug}/`, slot + '-' + s.slug)}" target="_blank" rel="noopener">${esc(s.name)} ${icon('out', 14)}</a>`;
const logos = (s, root) =>
  s.logo ? `<img src="${root}assets/sites/${s.slug}.webp" width="25" height="25" loading="lazy" alt="">` : '';
const yes = (v) => (v === null ? '—' : v ? '支持' : '不支持');
const payment = (s) => (s.pay.length ? esc(s.pay.join('、')) : '—');
const rate = (s) => (s.uptime == null ? '—' : `${s.uptime}%`);
const lag = (s) => (s.latency == null ? '—' : (s.latency / 1000).toFixed(2) + ' s');
const tally = (sites, key) => sites.filter((s) => s[key] === true).length;
const currency = (n) => '¥' + n.toLocaleString('en-US', { maximumFractionDigits: 10 });
const list = (a) => esc(a.join('、') || '—');
export function head({ path, title, description, date, items, crumbs = [], neighbors = {} }) {
  const url = origin + path,
    image = origin + '/assets/brand/share.png';
  const site = {
    '@type': 'WebSite',
    '@id': origin + '/#website',
    url: origin + '/',
    name: '中转123',
    inLanguage: 'zh-CN',
  };
  const page = {
    '@type': 'CollectionPage',
    url,
    name: title,
    description,
    inLanguage: 'zh-CN',
    dateModified: date,
    isPartOf: { '@id': site['@id'] },
    primaryImageOfPage: { '@type': 'ImageObject', url: image, width: 1200, height: 630 },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: s.name,
        url: `https://www.hvoyai.com/sites/${s.slug}/`,
      })),
    },
  };
  if (crumbs.length)
    page.breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([name, p], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item: origin + p,
      })),
    };
  const meta = {
    'og:type': 'website',
    'og:locale': 'zh_CN',
    'og:site_name': '中转123',
    'og:title': title,
    'og:description': description,
    'og:url': url,
    'og:image': image,
    'og:image:width': 1200,
    'og:image:height': 630,
    'og:image:alt': '中转123 · AI 中转站导航',
  };
  return `<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}"><meta name="robots" content="index,follow,max-image-preview:large">
${Object.entries(neighbors)
  .map(([key, p]) => `<link rel="${key}" href="${origin + p}">`)
  .join('')}
${Object.entries(meta)
  .map(([key, v]) => `<meta property="${key}" content="${esc(v)}">`)
  .join('\n')}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}">
<meta name="msvalidate.01" content="45F1858F158C22706BDD68633AEC82D3" />
<script>
var _hmt = _hmt || [];
(function() {
  var hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?2be8777c665e886220a40825bca9efe6";
  var s = document.getElementsByTagName("script")[0];
  s.parentNode.insertBefore(hm, s);
})();
</script>
<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': [site, page] })}</script>`;
}
function shell({ path, title, description, date, items, crumbs, neighbors, body, root }) {
  const route = (p) => root + p.slice(1);
  const home = `<a class="brand" href="${root}"><img src="${root}assets/brand/mark.svg" width="36" height="34" alt="">中转<span>123</span></a>`;
  return `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${head({ path, title, description, date, items, crumbs, neighbors })}
<link rel="icon" href="${root}assets/brand/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="${root}assets/main.css"><link rel="stylesheet" href="${root}assets/pages.css">
<script defer src="${root}assets/local.js"></script></head>
<body id="top" class="sub"><a class="skip" href="#matches">跳到站点列表</a>
<header><div class="wrap bar">${home}<nav aria-label="主导航"><a href="${root}sites/">完整目录</a><a href="${root}#models">模型分类</a><a href="${root}#prices">API 价格</a><a href="${root}#guide">使用指南</a></nav><a class="solid" href="${root}#query">${icon('search', 17)} 搜索全站</a></div></header>
<main><div class="sky"><div class="wrap"><div class="crumbs" role="navigation" aria-label="面包屑">${crumbs.map(([label, p], i) => (i === crumbs.length - 1 ? `<span aria-current="page">${esc(label)}</span>` : `<a href="${route(p)}">${esc(label)}</a>`)).join(' / ')}</div>
${body}</main>
<footer><div class="wrap">${home}<span>数据来自 <a href="${refer('', 'footer-source')}">禾维 AI</a> · ${date} · <a href="${root}#guide">数据说明</a></span><a href="#top">返回顶部 ↑</a></div></footer></body></html>`;
}
function table(caption, headers, rows) {
  return `<div class="table-box" role="region" aria-label="${esc(caption)}" tabindex="0"><table><caption>${esc(caption)}</caption><thead><tr>${headers.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((cols) => `<tr>${cols.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('\n')}</tbody></table></div>`;
}
function related(ids, root, heading = '相关导航') {
  return `<aside class="wrap also"><h2>${heading}</h2><div class="topic-grid">${ids.map((id) => `<a href="${root}${id}/">${byId.get(id).name} 中转站 ${icon('arrow', 17)}</a>`).join('')}</div></aside>`;
}
// Keep core links fixed; use the same evidence as the target pages for the other two slots.
function directoryTopics(items, models) {
  const matches = topics
    .filter((t) => !coreTopics.includes(t.id))
    .map((t) => ({
      id: t.id,
      count: items.filter((s) =>
        (!t.site || t.site(s)) && (!t.match || s.models.some((id) => t.match(models.get(id)))),
      ).length,
    }))
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count);
  return [...coreTopics, ...matches.slice(0, 2).map((t) => t.id)];
}
function pager(n, max, root) {
  const to = (k, label, rel = '') => `<a ${rel} href="${root}${directoryPath(k).slice(1)}">${label}</a>`;
  const numbers = Array.from({ length: max }, (_, i) => i + 1).filter(
    (k) => k === 1 || k === max || Math.abs(n - k) <= 2,
  );
  return `<div class="pager" role="navigation" aria-label="目录分页">${n > 1 ? to(n - 1, '上一页', 'rel="prev"') : ''}${numbers.map((k, i) => (k - numbers[i - 1] > 1 ? '<span>…</span>' : '') + (k === n ? `<span aria-current="page">${k}</span>` : to(k, k))).join('')}${n < max ? to(n + 1, '下一页', 'rel="next"') : ''}</div>`;
}
export function directoryPages({ date, sites, models }) {
  const modelMap = new Map(models.map((m) => [m.slug, m]));
  const max = Math.ceil(sites.length / pageSize);
  return Array.from({ length: max }, (_, i) => {
    const n = i + 1,
      path = directoryPath(n),
      root = n === 1 ? '../' : '../../../';
    const items = sites.slice(i * pageSize, n * pageSize);
    const names = items
      .slice(0, 3)
      .map((s) => s.name)
      .join('、');
    const title = `API 中转站大全 · 第 ${n} 页｜${items[0].name}等 ${items.length} 家站点 | 中转123`;
    const range = `第 ${i * pageSize + 1}–${i * pageSize + items.length} 家`;
    const description = `本页收录${names}等中转站（${range}），${tally(items, 'invoice')} 家标注可开票，${tally(items, 'refund')} 家标注支持退款。查看运营时间、支付方式和站点档案。`;
    const crumbs = [
      ['首页', '/'],
      ['中转站大全', '/sites/'],
    ];
    const neighbors = {};
    if (n > 1) {
      crumbs.push([`第 ${n} 页`, path]);
      neighbors.prev = directoryPath(n - 1);
    }
    if (n < max) neighbors.next = directoryPath(n + 1);
    const body = `<h1>API 中转站大全 <small>第 ${n} / ${max} 页</small></h1><p>${range}，共 ${sites.length} 家。按公开目录原序列出，不做随机轮换。</p></div></div>
<section class="wrap block" id="matches"><h2>站点档案</h2><p>本页 ${items.filter((s) => s.uptime != null).length} 家有在线率记录，${tally(items, 'invoice')} 家标注可开票，${tally(items, 'refund')} 家标注支持退款。简介关键词仅代表站点提及，空缺用「—」表示。</p>
${pager(n, max, root)}
${table(
  `中转站目录 · ${range}`,
  ['站点 / 禾维档案', '运营起始', '简介关键词', '支付方式', '开票', '退款', '在线率'],
  items.map((s) => [
    `<div class="identity">${logos(s, root)}${link(s, 'page-' + n)}</div>`,
    s.established || '—',
    list([...s.mentions, ...s.keywords].slice(0, 5)),
    payment(s),
    yes(s.invoice),
    yes(s.refund),
    rate(s),
  ]),
)}
${pager(n, max, root)}</section>${related(directoryTopics(items, modelMap), root, '热门模型与相关专题')}`;
    return { path, html: shell({ path, root, title, description, date, items, crumbs, neighbors, body }) };
  });
}

const units = { per_1m_tokens: '百万 tokens', per_call: '次', per_second: '秒' };
const price = (r) =>
  r.unit === 'per_1m_tokens' ? `输入 ${currency(r.input)} / 输出 ${currency(r.output)}` : currency(r.input);
function comparable(r) {
  return r.input > 0 && (r.unit !== 'per_1m_tokens' || r.output > 0) && r.test !== 'fail';
}
export function coverageSummary(bySite) {
  const rows = [...bySite.values()];
  const priced = rows.filter((offers) => offers.some(comparable));
  const passed = priced.filter((offers) => offers.some((r) => comparable(r) && r.test === 'pass'));
  if (!priced.length) return `${rows.length} 家候选站点，暂无可比报价。`;
  const prefix = `${rows.length} 家候选站点中，${priced.length} 家有可比报价`;
  return passed.length === priced.length
    ? `${prefix}，且各有至少一条可比渠道通过最近一次模型检测。`
    : `${prefix}，其中 ${passed.length} 家至少有一条可比渠道通过最近一次模型检测。`;
}
function priceTable(t, offers, models, sites) {
  const groups = new Map();
  for (const r of offers.filter(comparable)) {
    const key = JSON.stringify([r.model, r.unit, r.tier]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  if (!groups.size) return '';
  const rows = [...groups.values()].map((group) => {
    const r = group.sort((a, b) => a.input - b.input || a.output - b.output)[0];
    const m = models.get(r.model);
    return [
      esc(m.name),
      esc([units[r.unit], r.tier].filter(Boolean).join(' · ')),
      price(r),
      `${link(sites.get(r.site), t.id + '-quote')} / ${esc(r.channel)}`,
      `${new Set(group.map((x) => x.site)).size} 家`,
      r.test === 'pass' ? '通过' : '未提供',
    ];
  });
  return `<section class="wrap block" id="prices"><h2>${t.name} API 渠道报价</h2><p>每个型号、单位及已知规格分别取基础单价最低的一条，按 token 计费时按输入价选取，输出价取自同一渠道。仅列完整正价，排除最近检测失败的渠道。未提供检测结果的报价不代表可用，未标规格请先询价。</p>${table('报价单位为人民币，检测指所列渠道上次结果', ['型号', '计费单位', '参考单价', '站点 / 分组', '可比站点', '检测'], rows)}</section>`;
}
// Compare a fixed task on one channel at a time. Never mix the cheapest input
// from one offer with another offer's output, or multiply per-call by seconds.
const workloads = {
  seedance: {
    unit: 'per_second',
    title: 'Seedance 成片预算',
    note: '只用标明清晰度的秒价，分别乘以 5 和 10。未计参考视频、音轨、最低时长和重试；是否支持该时长需向渠道确认。',
    labels: ['5 秒', '10 秒'],
    cost: (r) => [5 * r.input, 10 * r.input],
  },
  'nano-banana': {
    unit: 'per_call',
    title: 'Nano Banana 批量调用估算',
    note: '只计按次收费的请求。按同一型号、站点和渠道计算 10 次及 100 次请求，不假设每次只返回一张图，画质未注明时请先核价。',
    labels: ['10 次请求', '100 次请求'],
    cost: (r) => [10 * r.input, 100 * r.input],
  },
  'gpt-image': {
    unit: 'per_call',
    title: 'GPT Image 返工成本',
    note: '假设交付 20 份素材，每份生成一次。右栏模拟其中 5 份各返工一次的费用。仅比较按次结算的渠道，未计编辑附加费。',
    labels: ['20 次初稿', '含 5 次返工'],
    cost: (r) => [20 * r.input, 25 * r.input],
  },
  codex: {
    unit: 'per_1m_tokens',
    title: 'Codex 代码任务预算',
    note: '按一次小改动输入 2 万、输出 2 千 tokens 估算，再比较仓库任务输入 20 万、输出 1 万的费用。仅取最近检测通过的模型渠道，不含缓存折扣、重试和工具附加费。',
    labels: ['小改动', '仓库任务'],
    cost: (r) => [r.input * 0.02 + r.output * 0.002, r.input * 0.2 + r.output * 0.01],
  },
  'claude-code': {
    unit: 'per_1m_tokens',
    title: 'Claude Code 上下文开销',
    note: '同一轮均输出 5 千 tokens，比较输入 5 万与 15 万时的基础费用。只计算最近检测通过的模型渠道，未折算缓存折扣、长上下文阶梯或外部工具费用。',
    labels: ['5 万输入', '15 万输入'],
    cost: (r) => [r.input * 0.05 + r.output * 0.005, r.input * 0.15 + r.output * 0.005],
  },
};
export function workloadRows(id, offers) {
  const plan = workloads[id];
  if (!plan) return [];
  const selected = offers.filter(
    (r) =>
      comparable(r) &&
      r.unit === plan.unit &&
      (r.unit !== 'per_second' || r.tier) &&
      (r.unit !== 'per_1m_tokens' || r.test === 'pass'),
  );
  const groups = Map.groupBy(selected, (r) => JSON.stringify([r.model, r.tier]));
  return [...groups.values()].flatMap((rows) =>
    rows
      .map((r) => ({ r, costs: plan.cost(r) }))
      .sort((a, b) => a.costs[0] - b.costs[0])
      .slice(0, 3),
  );
}
function estimates(t, offers, models, sites) {
  const rows = workloadRows(t.id, offers);
  if (!rows.length) return '';
  const plan = workloads[t.id];
  return `<section class="wrap block" id="budget"><h2>${plan.title}</h2><p>${plan.note} 每种型号和已知规格按第一列估算费用列出至多三条渠道，人民币计价。</p>${table(
    plan.title,
    ['型号 / 规格', '站点 / 分组', ...plan.labels],
    rows.map(({ r, costs }) => [
      esc([models.get(r.model).name, r.tier].filter(Boolean).join(' · ')),
      `${link(sites.get(r.site), t.id + '-budget')} / ${esc(r.channel)}`,
      ...costs.map(currency),
    ]),
  )}</section>`;
}
function matchingRows(t, items, bySite, models) {
  const headers = ['站点 / 禾维档案'];
  if (t.match) headers.push('对应型号', '有价渠道 / 总记录', '检测通过 / 失败 / 未知');
  else if (t.id === 'invoice') headers.push('对公转账标记', '支付方式', '退款');
  else if (t.id === 'refund') headers.push('支付方式', '开票', '运营起始');
  else if (t.id === 'coding') headers.push('简介提及的工具', '有记录的文本型号');
  else if (t.id === 'stable') headers.push('检测覆盖的型号数', '有结果的渠道中通过数', '开票 / 退款');
  else headers.push('运营起始', '支付方式', '开票 / 退款');
  headers.push('站点在线率', '平均延迟');
  const rows = items.map((s) => {
    const rs = bySite.get(s.slug) || [];
    const names = [...new Set(rs.map((r) => r.model))].map((k) => models.get(k));
    const passed = rs.filter((r) => r.test === 'pass').length,
      failed = rs.filter((r) => r.test === 'fail').length;
    const row = [`<div class="identity">${logos(s, '../')}${link(s, t.id + '-site')}</div>`];
    if (t.match)
      row.push(
        list(names.map((m) => m.name)),
        `${rs.filter((r) => r.input != null).length} / ${rs.length}`,
        `${passed} / ${failed} / ${rs.length - passed - failed}`,
      );
    else if (t.id === 'invoice')
      row.push(s.pay.includes('对公转账') ? '已标注' : '未标注', payment(s), yes(s.refund));
    else if (t.id === 'refund') row.push(payment(s), yes(s.invoice), s.established || '—');
    else if (t.id === 'coding')
      row.push(list(s.mentions), list(names.filter((m) => m.type === 'text').map((m) => m.name)));
    else if (t.id === 'stable')
      row.push(
        new Set(rs.filter((r) => r.test).map((r) => r.model)).size,
        passed + failed ? `${passed} / ${passed + failed}` : '—',
        `${yes(s.invoice)} / ${yes(s.refund)}`,
      );
    else row.push(s.established || '—', payment(s), `${yes(s.invoice)} / ${yes(s.refund)}`);
    return [...row, rate(s), lag(s)];
  });
  return table(`${t.name}中转站 · ${items.length} 家`, headers, rows);
}
export function topicPages({ sites, models, offers, date }) {
  const modelMap = new Map(models.map((m) => [m.slug, m])),
    siteMap = new Map(sites.map((s) => [s.slug, s]));
  return topics.map((t) => {
    const path = `/${t.id}/`,
      root = '../';
    const filtered = offers.filter(
      (r) => (!t.match || t.match(modelMap.get(r.model))) && (!t.site || t.site(siteMap.get(r.site))),
    );
    const bySite = Map.groupBy(filtered, (r) => r.site);
    const items = sites.filter((s) => (!t.site || t.site(s)) && (!t.match || bySite.has(s.slug)));
    assert(items.length >= 3, `Not enough evidence for ${path}`);
    const core = coreTopics.includes(t.id);
    const label = t.name + ' 中转站';
    const title = t.title + ' | 中转123';
    const coverage = core ? coverageSummary(bySite) : '';
    const disclaimer = core && t.site ? '模型检测不代表客户端兼容性测试。' : '';
    const description = core
      ? `${t.intro} ${coverage}${disclaimer}`
      : `${t.intro} 本页列出 ${items.length} 家候选站点，数据截至 ${date}。`;
    const crumbs = [
      ['首页', '/'],
      [label, path],
    ];
    const prices = t.match ? priceTable(t, filtered, modelMap, siteMap) : '';
    const budget = estimates(t, filtered, modelMap, siteMap);
    const summary = t.match
      ? `${new Set(filtered.map((r) => r.model)).size} 个型号，${filtered.length} 条渠道记录。`
      : `其中 ${items.filter((s) => s.uptime != null).length} 家有在线率数据。`;
    const sectionTitle =
      {
        invoice: '开票与对公支付查询',
        refund: '退款与支付政策查询',
        stable: '站点在线率对比',
        coding: '编程工具与文本型号',
      }[t.id] || `${t.name} 渠道查询`;
    const body = `<h1>${label}${core ? '推荐' : ''}</h1><p>${esc(t.intro)}</p>
${core ? `<p class="coverage">${coverage}${disclaimer}</p>` : ''}
<div class="jump"><a class="solid" href="#matches">查看 ${items.length} 家候选 ${icon('down', 16)}</a>${prices ? '<a href="#prices">对比报价 ↓</a>' : ''}${budget ? '<a href="#budget">任务预算 ↓</a>' : ''}<a href="#guide">选站建议 ↓</a></div></div></div>
<section class="wrap block" id="matches"><h2>${sectionTitle}</h2><p>${date} 更新 · ${summary} ${t.id === 'invoice' || t.id === 'refund' ? '开票、退款标记来自站点资料，以最新条款为准。' : '在线率和延迟是站点汇总，不代表每个型号。'}缺失信息标为「—」。</p>
${matchingRows(t, items, bySite, modelMap)}</section>${prices}${budget}
<section class="guide" id="guide"><div class="wrap"><h2>${esc(t.question)}</h2><p>${esc(t.answer)}</p></div></section>${related(t.related, root)}`;
    return { path, html: shell({ path, title, description, date, items, crumbs, root, body }) };
  });
}
