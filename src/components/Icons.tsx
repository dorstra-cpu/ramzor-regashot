export function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M19.14 12.94a7.7 7.7 0 0 0 .06-.94 7.7 7.7 0 0 0-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 13.9 2h-3.84a.5.5 0 0 0-.49.42l-.36 2.54c-.59.24-1.14.55-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.67 8.48a.5.5 0 0 0 .12.64l2.03 1.58a7.7 7.7 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.3.6.22l2.39-.96c.5.39 1.04.7 1.63.94l.36 2.54c.04.24.25.42.49.42h3.84c.24 0 .45-.18.49-.42l.36-2.54c.59-.24 1.14-.55 1.63-.94l2.39.96c.22.08.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z"
      />
    </svg>
  );
}

export function GreenSmiley() {
  return (
    <svg viewBox="0 0 200 200" className="smiley" role="img" aria-label="סמיילי ירוק מחייך">
      <defs>
        <radialGradient id="smileGrad" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#8fe3a2" />
          <stop offset="60%" stopColor="#3fae5a" />
          <stop offset="100%" stopColor="#2a8a43" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="92" fill="url(#smileGrad)" />
      <ellipse cx="72" cy="80" rx="10" ry="15" fill="#1f3b27" />
      <ellipse cx="128" cy="80" rx="10" ry="15" fill="#1f3b27" />
      <circle cx="52" cy="118" r="11" fill="#ffffff" opacity="0.25" />
      <circle cx="148" cy="118" r="11" fill="#ffffff" opacity="0.25" />
      <path
        d="M58 116 Q100 166 142 116"
        fill="none"
        stroke="#1f3b27"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <ellipse cx="70" cy="44" rx="24" ry="12" fill="#ffffff" opacity="0.28" />
    </svg>
  );
}

export function BigHeart() {
  return (
    <svg viewBox="0 0 200 180" className="heart" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="heartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f07f86" />
          <stop offset="100%" stopColor="#d9475a" />
        </linearGradient>
      </defs>
      <path
        d="M100 170 C 40 125, 8 92, 8 55 C 8 26, 30 6, 58 6 C 77 6, 92 16, 100 32 C 108 16, 123 6, 142 6 C 170 6, 192 26, 192 55 C 192 92, 160 125, 100 170 Z"
        fill="url(#heartGrad)"
      />
      <ellipse cx="55" cy="45" rx="20" ry="11" fill="#ffffff" opacity="0.3" transform="rotate(-25 55 45)" />
    </svg>
  );
}
