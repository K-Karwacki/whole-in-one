const forbiddenHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Access denied | Whole in One</title>
    <style>
      :root { color-scheme: light dark; font-family: Arial, Helvetica, sans-serif; }
      * { box-sizing: border-box; }
      body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; background: #fff; color: #171717; }
      header { border-bottom: 1px solid #e4e4e7; padding: 1.25rem 1.5rem; }
      header a { display: block; max-width: 61rem; margin: auto; font-weight: 600; text-decoration: none; }
      a { color: inherit; }
      main { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; padding: 6rem 1.5rem; text-align: center; }
      h1 { margin: 0; font-size: 1.875rem; font-weight: 600; letter-spacing: -.025em; }
      p { max-width: 28rem; margin: 0; color: #71717a; line-height: 1.5; }
      main a { display: inline-flex; padding: .75rem 1.25rem; border: 1px solid #e4e4e7; border-radius: .75rem; text-decoration: none; font-size: .875rem; font-weight: 500; }
      main a:hover { background: #f4f4f5; }
      a:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
      footer { padding: 1.5rem; text-align: center; color: #71717a; font-size: .875rem; }
      @media (prefers-color-scheme: dark) {
        body { background: #0a0a0a; color: #ededed; }
        header, main a { border-color: #3f3f46; }
        p, footer { color: #a1a1aa; }
        main a:hover { background: #27272a; }
      }
    </style>
  </head>
  <body>
    <header><a href="/">Whole in One</a></header>
    <main>
      <h1>403 &mdash; Forbidden</h1>
      <p>You don't have permission to access this area.</p>
      <a href="/">Back to home</a>
    </main>
    <footer>Whole in One</footer>
  </body>
</html>`;

// An explicit response keeps the 403 status even when app pages use streaming.
export function GET() {
  return new Response(forbiddenHtml, {
    status: 403,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
