'use client';

import { ErrorScreen } from './error-screen';

export default function Error({ retry }) {
  return <ErrorScreen code={500} retry={retry ?? (() => window.location.reload())} />;
}
