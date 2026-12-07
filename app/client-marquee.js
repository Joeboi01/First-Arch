'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function ClientMarquee({ count, children }) {
  const [paused, setPaused] = useState(false);

  return <div className="bx-client-marquee" data-paused={paused || undefined}>
    <div className="bx-client-viewport">
      <div className="bx-client-track" style={{ '--bx-logo-duration': `${Math.max(38, count * 6)}s` }}>
        {children}
      </div>
    </div>
    <button type="button" className="bx-client-toggle" onClick={() => setPaused(value => !value)}
      aria-label={paused ? 'Resume client logos' : 'Pause client logos'}
      title={paused ? 'Resume client logos' : 'Pause client logos'}>
      {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
    </button>
  </div>;
}
