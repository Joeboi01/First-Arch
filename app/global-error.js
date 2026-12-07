'use client';

import { ErrorScreen } from './error-screen';

export default function GlobalError({ retry }) {
  return <html lang="en-GM">
    <head>
      <title>Something went wrong | First Arch</title>
      <meta name="robots" content="noindex" />
      <link rel="icon" href="/favicon.svg" />
    </head>
    <body className="fa-error-document">
      <ErrorScreen code={500} retry={retry ?? (() => window.location.reload())} />
    </body>
  </html>;
}
