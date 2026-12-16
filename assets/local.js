// GitHub Pages resolves directory indexes. file:// needs the filename explicitly.
if (location.protocol === 'file:') {
  for (const a of document.querySelectorAll('a[href]')) {
    const url = new URL(a.href);
    if (url.protocol === 'file:' && url.pathname.endsWith('/')) {
      url.pathname += 'index.html';
      a.href = url.href;
    }
  }
}
