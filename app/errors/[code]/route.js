import { contactAction, errorStates } from '../../error-states';

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = value => value.replace(/[&<>"']/g, character => entities[character]);

export async function GET(_request, { params }) {
  const { code } = await params;
  const status = Object.hasOwn(errorStates, code) ? Number(code) : 404;
  const { title, description, action = contactAction } = errorStates[status];
  const page = `<!doctype html>
<html lang="en-GM">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>${escapeHtml(title)} | First Arch</title>
    <link rel="icon" href="/favicon.svg">
    <link rel="stylesheet" href="/error-screen.css">
  </head>
  <body class="fa-error-document">
    <div class="fa-error">
      <header class="fa-error-header">
        <a href="/" class="fa-error-brand">
          <img src="/favicon.svg" alt="" width="44" height="40">
          <span>First Arch <small>Cleaning Services</small></span>
        </a>
      </header>
      <main class="fa-error-main">
        <section class="fa-error-copy" aria-labelledby="fa-error-title">
          <p class="fa-error-code">Error ${status}</p>
          <h1 id="fa-error-title">${escapeHtml(title)}</h1>
          <p class="fa-error-description">${escapeHtml(description)}</p>
          <div class="fa-error-actions">
            <a href="/" class="fa-error-primary">Back to homepage</a>
            <a class="fa-error-contact" href="${escapeHtml(action.href)}">${escapeHtml(action.label)}</a>
          </div>
        </section>
        <div class="fa-error-photo" aria-hidden="true">
          <img src="/img/cleaning-team-serekunda.webp" alt="" width="1100" height="800">
        </div>
      </main>
    </div>
  </body>
</html>`;

  return new Response(page, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
