// Same card markup for the HTML build and local filtering in the browser.
(function (root) {
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const paths = {
    arrow: 'M5 12h14m-6-6 6 6-6 6',
    out: 'M5 19 19 5M6 5h13v13',
    search: 'M17 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2.2 5.3L21 22',
    star: 'm12 2 3 6.4 7 1-5.1 4.9 1.3 7L12 18l-6.2 3.3 1.3-7L2 9.4l7-1Z',
    down: 'm6 9 6 6 6-6',
    menu: 'M3 6h18M3 12h18M3 18h18',
    close: 'M5 5l14 14M19 5 5 19',
    sort: 'M7 4v16m-4-4 4 4 4-4M17 20V4m-4 4 4-4 4 4',
    pulse: 'M2 12h5l3-8 4 16 3-8h5',
    clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-5v5l3 2',
    refresh: 'M4 10a8 8 0 0 1 14-3l2 3m0-6v6h-6M20 14a8 8 0 0 1-14 3l-2-3m0 6v-6h6',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    list: 'M4 6h16M4 12h16M4 18h16',
  };
  function icon(key, size = 18) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
  }
  function refer(path, slot) {
    return escape(
      `https://www.hvoyai.com/${path}?utm_source=zhongzhuan123&utm_medium=referral&utm_campaign=api-directory&utm_content=${encodeURIComponent(slot)}`,
    );
  }
  function summary(s) {
    const labels = [];
    if (s.models.length) labels.push(`${s.models.length} 个型号有渠道记录`);
    else if (s.keywords.length) labels.push(`简介提及 ${s.keywords.slice(0, 3).join('、')}`);
    else if (s.established) labels.push(`${s.established} 开始运营`);
    if (s.pay.length) labels.push(`支持${s.pay.slice(0, 3).join('、')}`);
    else if (s.invoice === true) labels.push('标注可开发票');
    else if (s.refund === true) labels.push('标注支持退款');
    return labels.length ? labels.join('，') + '。' : '仅收录站点名称，使用前请向服务商确认具体型号和费用。';
  }
  function card(s, saved = false) {
    const name = escape(s.name),
      slug = s.slug;
    const text = summary(s);
    const tags = [...new Set([...s.mentions, ...s.families])];
    return `<article class="card">
      <div class="card-head">${s.logo ? `<img src="assets/sites/${slug}.webp" width="36" height="36" alt="">` : ''}
      <h3><a href="${refer(`sites/${slug}/`, 'home-card-' + slug)}" target="_blank" rel="noopener" aria-label="查看${name}的禾维档案（新窗口）">${name}${icon('out', 15)}</a></h3>
      <button class="star js" data-star="${slug}" aria-pressed="${saved}" aria-label="收藏 ${name}" title="${saved ? '取消收藏' : '收藏'}">${icon('star', 19)}</button></div>
      <p>${escape(text)}</p><div class="tags">${tags
        .slice(0, 3)
        .map((k) => `<span>${escape(k)}</span>`)
        .join(
          '',
        )}${tags.length > 3 ? `<span title="${escape(tags.slice(3).join('、'))}">+${tags.length - 3}</span>` : ''}</div>
      <div class="metrics"><span>${icon('pulse', 16)}在线率 <b>${s.uptime == null ? '—' : s.uptime + '%'}</b></span><span>${icon('clock', 15)}延迟 <b>${s.latency == null ? '—' : (s.latency / 1000).toFixed(2) + 's'}</b></span></div>
    </article>`;
  }
  root.DirectoryView = { escape, icon, card, refer };
})(globalThis);
