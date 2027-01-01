// Only handle document navigation. Never intercept API requests or store personal data.
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api')) return;

  event.respondWith(fetch(request).catch(() => new Response(`<!doctype html>
    <html lang="pt-BR"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Gluco Log — Sem conexão</title>
    <style>
      body{margin:0;display:grid;place-items:center;min-height:100dvh;background:#f5f9ff;color:#13284f;font:16px system-ui}
      main{max-width:22rem;padding:2rem}strong{color:#1648c7}h1{letter-spacing:-.04em}
      a{display:inline-block;margin-top:1rem;padding:.8rem 1rem;background:#1645c2;color:white;border-radius:12px;text-decoration:none}
      @media(prefers-color-scheme:dark){body{background:#101a2e;color:#eff5ff}strong{color:#a9c6ff}}
    </style>
    <main><strong>Gluco Log</strong><h1>Sem conexão</h1>
    <p>Conecte-se à internet para abrir seu diário e consultar suas medições.</p>
    <a href="">Tentar novamente</a></main></html>`, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  })));
});
