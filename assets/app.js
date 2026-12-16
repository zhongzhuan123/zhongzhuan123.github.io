(() => {
  const $ = (selector) => document.querySelector(selector);
  const { card, icon } = window.DirectoryView;
  const { sites, models } = JSON.parse($('#catalog').textContent);
  const fields = new Map(models.map((m) => [m.slug, m]));
  const storageKey = 'zhongzhuan123.saved';
  let favorites = new Set(),
    persistent = true;
  try {
    favorites = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]'));
  } catch {
    persistent = false;
  }
  const input = $('#query'),
    grid = $('.cards'),
    more = $('.more'),
    sort = $('select');
  const normalize = (text) => text.toLowerCase().replace(/[\s.\-_]/g, '');
  const aliases = {
    GPT: 'OpenAI ChatGPT',
    Claude: 'Anthropic',
    Gemini: 'Google',
    GLM: '智谱',
    Qwen: '通义千问',
    Kimi: '月之暗面',
    Grok: 'xAI',
  };
  for (const s of sites) {
    const types = s.models.map((k) => fields.get(k).type);
    s.search = [
      s.name,
      s.slug,
      ...s.mentions,
      ...s.keywords,
      ...s.pay,
      ...s.models.map((k) => fields.get(k).name),
      ...s.families.flatMap((k) => [k, aliases[k] || '']),
    ].map(normalize);
    s.flags = {
      all: true,
      coding: s.mentions.length > 0,
      text: types.includes('text'),
      image: types.includes('image') || types.includes('video'),
      stable: s.uptime >= 99,
      refund: s.refund,
      invoice: s.invoice,
    };
  }
  const notes = {
    coding: '简介明确提及 Claude Code 或 Codex，接入前请确认协议。',
    text: '有文本模型渠道记录。',
    image: '有图片或视频模型渠道记录。',
    stable: '历史在线率 ≥ 99%，不代表实时可用。',
  };
  let filter = 'all',
    saved = false,
    limit = 12;
  function render() {
    const query = normalize(input.value);
    const rows = sites.filter(
      (s) =>
        s.flags[filter] &&
        (!saved || favorites.has(s.slug)) &&
        (!query || s.search.some((val) => val.includes(query))),
    );
    if (sort.value === 'uptime') rows.sort((a, b) => (b.uptime ?? -1) - (a.uptime ?? -1));
    if (sort.value === 'latency') rows.sort((a, b) => (a.latency ?? Infinity) - (b.latency ?? Infinity));
    const status = $('#results');
    status.replaceChildren();
    if (query || filter !== 'all' || saved) {
      const title = saved ? '我的收藏' : query ? `「${input.value.trim()}」` : '当前筛选';
      status.textContent = `${title} · ${rows.length} 家　${notes[filter] || ''}${!persistent ? ' 收藏仅在当前页面有效。' : ''}`;
      if (!rows.length)
        status.textContent =
          saved && !favorites.size
            ? '暂未收藏，点击站点右上角的星标即可收藏。'
            : '没有匹配的中转站，请更换搜索词或分类。';
      const reset = document.createElement('button');
      reset.textContent = '重置';
      reset.onclick = () => start();
      status.append(reset);
    }
    grid.innerHTML = rows
      .slice(0, limit)
      .map((s) => card(s, favorites.has(s.slug)))
      .join('');
    more.hidden = rows.length <= limit;
    more.innerHTML = `加载更多（${Math.min(limit, rows.length)} / ${rows.length}）${icon('down', 16)}`;
    $('.saved').setAttribute('aria-pressed', saved);
    document
      .querySelectorAll('[data-filter]')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === filter));
  }
  function jump() {
    window.scrollTo({ top: $('#directory').getBoundingClientRect().top + scrollY - 20 });
  }
  function start(term = '', onlySaved = false) {
    saved = onlySaved;
    filter = 'all';
    limit = 12;
    input.value = term;
    sort.value = 'rank';
    $('.filters').scrollLeft = 0;
    render();
  }
  $('.search').onsubmit = (e) => {
    e.preventDefault();
    start(input.value);
    jump();
  };
  input.oninput = () => {
    saved = false;
    filter = 'all';
    limit = 12;
    render();
  };
  $('.filters').onclick = (e) => {
    const btn = e.target.closest('button');
    if (btn) {
      filter = btn.dataset.filter;
      limit = 12;
      render();
    }
  };
  $('.saved').onclick = () => {
    start('', !saved);
    jump();
  };
  more.onclick = () => {
    limit += 36;
    render();
  };
  sort.onchange = () => {
    limit = 12;
    render();
  };
  grid.onclick = (e) => {
    const btn = e.target.closest('[data-star]');
    if (!btn) return;
    const id = btn.dataset.star;
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...favorites]));
    } catch {
      persistent = false;
    }
    if (saved) {
      render();
      return;
    }
    btn.setAttribute('aria-pressed', favorites.has(id));
    btn.title = favorites.has(id) ? '取消收藏' : '收藏';
    if (!persistent) $('#results').textContent = '浏览器禁止存储，收藏仅在当前页面有效。';
  };
  $('.layout').onclick = () => {
    const list = grid.classList.toggle('list');
    const btn = $('.layout');
    btn.innerHTML = icon(list ? 'grid' : 'list', 19);
    btn.setAttribute('aria-pressed', list);
    btn.title = list ? '切换卡片视图' : '切换列表视图';
    btn.setAttribute('aria-label', btn.title);
  };
  function menu(open) {
    $('#links').classList.toggle('open', open);
    $('.toggle').setAttribute('aria-expanded', open);
    $('.toggle').innerHTML = icon(open ? 'close' : 'menu', 22);
  }
  $('.toggle').onclick = () => menu(!$('#links').classList.contains('open'));
  $('#links').onclick = () => menu(false);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') menu(false);
    if (e.key === '/' && !e.altKey && !e.ctrlKey && !e.metaKey && e.target !== input) {
      e.preventDefault();
      input.focus();
      input.select();
    }
  });
  document.documentElement.classList.add('ready');
  start(new URLSearchParams(location.search).get('q') || '');
})();
