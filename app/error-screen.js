import { contactAction, errorStates } from './error-states';

export function ErrorScreen({ code, retry }) {
  const { title, description, action = contactAction } = errorStates[code];

  return <>
    <link rel="stylesheet" href="/error-screen.css" precedence="default" />
    <div className="fa-error">
      <header className="fa-error-header">
        <a href="/" className="fa-error-brand">
          <img src="/favicon.svg" alt="" width="44" height="40" />
          <span>First Arch <small>Cleaning Services</small></span>
        </a>
      </header>
      <main className="fa-error-main">
        <section className="fa-error-copy" aria-labelledby="fa-error-title">
          <p className="fa-error-code">Error {code}</p>
          <h1 id="fa-error-title">{title}</h1>
          <p className="fa-error-description">{description}</p>
          <div className="fa-error-actions">
            {retry && <button type="button" className="fa-error-primary" onClick={retry}>Try again</button>}
            <a href="/" className={retry ? undefined : 'fa-error-primary'}>Back to homepage</a>
            <a className="fa-error-contact" href={action.href}>{action.label}</a>
          </div>
        </section>
        <div className="fa-error-photo" aria-hidden="true">
          <img src="/img/cleaning-team-serekunda.webp" alt="" width="1100" height="800" />
        </div>
      </main>
    </div>
  </>;
}
