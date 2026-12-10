import { useEffect, useState } from 'react';
import { Logo } from './Logo';

// Opening screen: ISSHO logo (a bit larger) above a traffic-light drawing and
// the app name. Shown once each time the app is opened; a tap skips it.
const SHOW_MS = 1800;
const FADE_MS = 400;

export function TrafficLightDrawing({ height = 150 }: { height?: number }) {
  return (
    <svg viewBox="0 0 80 176" height={height} width={(height * 80) / 176} aria-hidden="true" focusable="false">
      <rect x="4" y="4" width="72" height="168" rx="28" fill="#2b2d42" />
      {[
        ['#e5484d', 34],
        ['#f5923e', 70],
        ['#ffd23f', 106],
        ['#3fae5a', 142],
      ].map(([c, y]) => (
        <g key={String(c)}>
          <circle cx="40" cy={Number(y)} r="14" fill={String(c)} />
          <circle cx="35.5" cy={Number(y) - 4.5} r="4" fill="#fff" opacity="0.45" />
        </g>
      ))}
    </svg>
  );
}

export function Splash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setLeaving(true), SHOW_MS);
    const t2 = window.setTimeout(onDone, SHOW_MS + FADE_MS);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <div
      className={`splash${leaving ? ' is-leaving' : ''}`}
      role="button"
      tabIndex={0}
      aria-label="רמזור רגשות – לחצו כדי להמשיך"
      onClick={onDone}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onDone(); }}
    >
      <Logo size={190} className="splash-logo" />
      <TrafficLightDrawing height={150} />
      <h1 className="splash-name">רמזור רגשות</h1>
    </div>
  );
}
