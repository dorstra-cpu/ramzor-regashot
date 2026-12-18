import { useState, type ReactNode } from 'react';
import { LIVE_URL } from '../links';
import { detectPlatform, useInstall, type Platform } from '../install';

// Small inline marks that look like the buttons people need to find.
const ShareMark = () => (
  <span className="ui-mark" aria-label="כפתור שיתוף">
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 10H6v10h12V10h-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  </span>
);
const Mark = ({ children }: { children: ReactNode }) => <span className="ui-mark">{children}</span>;

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

function CopyLink() {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  return (
    <div className="install-copy">
      <button type="button" className="btn btn-ghost" onClick={async () => setState((await copy(LIVE_URL)) ? 'ok' : 'fail')}>
        {state === 'ok' ? '✓ הקישור הועתק' : 'העתקת הקישור לאפליקציה'}
      </button>
      {state === 'fail' && <p className="install-url" dir="ltr">{LIVE_URL}</p>}
    </div>
  );
}

function Steps({ platform }: { platform: Platform }) {
  switch (platform) {
    case 'ios-safari':
      return (
        <>
          <ol>
            <li>
              לחצו על כפתור השיתוף <ShareMark /> בשורת הכתובת. אם הוא לא מופיע, לחצו קודם על <Mark>•••</Mark>.
            </li>
            <li>
              גללו ובחרו <strong>"הוספה למסך הבית"</strong>.
            </li>
            <li>
              לחצו <strong>"הוספה"</strong>. הסמל של רמזור רגשות יופיע במסך הבית.
            </li>
          </ol>
        </>
      );
    case 'ios-other':
      return (
        <>
          <ol>
            <li>
              לחצו על כפתור השיתוף <ShareMark /> בשורת הכתובת.
            </li>
            <li>
              בחרו <strong>"הוספה למסך הבית"</strong> ואז <strong>"הוספה"</strong>.
            </li>
          </ol>
          <p className="install-note">אם האפשרות לא מופיעה, פתחו את הקישור בספארי ונסו שם.</p>
          <CopyLink />
        </>
      );
    case 'ios-inapp':
    case 'android-inapp': {
      const inBrowser = platform === 'ios-inapp' ? 'בספארי' : 'ב-Chrome';
      return (
        <>
          <p className="install-note">
            האפליקציה נפתחה בתוך אפליקציה אחרת (למשל וואטסאפ, אינסטגרם או פייסבוק), ומשם אי אפשר להתקין. צריך לפתוח אותה {inBrowser}:
          </p>
          <ol>
            <li>
              לחצו על <Mark>{platform === 'ios-inapp' ? '•••' : '⋮'}</Mark> בפינת המסך ובחרו <strong>"פתיחה {inBrowser}"</strong> (או "פתיחה בדפדפן").
            </li>
            <li>
              אם אין אפשרות כזו, העתיקו את הקישור והדביקו אותו {inBrowser}.
            </li>
            <li>
              שם היכנסו להגדרות ולחצו שוב על <strong>"התקנת האפליקציה בטלפון"</strong>.
            </li>
          </ol>
          <CopyLink />
        </>
      );
    }
    case 'android-chrome':
      return (
        <>
          <ol>
            <li>
              לחצו על <Mark>⋮</Mark> בפינה העליונה של Chrome.
            </li>
            <li>
              בחרו <strong>"הוספה למסך הבית"</strong> ואז <strong>"התקנה"</strong> (בחלק מהטלפונים כתוב ישר "התקנת האפליקציה").
            </li>
          </ol>
          <p className="install-note">אם האפשרות לא מופיעה, ייתכן שהאפליקציה כבר מותקנת: חפשו את הסמל של רמזור רגשות ברשימת האפליקציות.</p>
        </>
      );
    case 'android-samsung':
      return (
        <ol>
          <li>
            לחצו על <Mark>☰</Mark> בתחתית המסך.
          </li>
          <li>
            בחרו <strong>"הוסף דף אל"</strong> ואז <strong>"מסך הבית"</strong>.
          </li>
        </ol>
      );
    case 'android-firefox':
      return (
        <ol>
          <li>
            לחצו על <Mark>⋮</Mark> בפינת המסך.
          </li>
          <li>
            בחרו <strong>"התקנה"</strong> או <strong>"הוספה למסך הבית"</strong>.
          </li>
        </ol>
      );
    case 'android-other':
      return (
        <>
          <p className="install-note">בדפדפן הזה אי אפשר להתקין. פתחו את הקישור ב-Chrome ולחצו שם שוב על "התקנת האפליקציה בטלפון".</p>
          <CopyLink />
        </>
      );
    default:
      return (
        <>
          <p className="install-note">
            האפליקציה מיועדת לטלפון. שלחו לעצמכם את הקישור ופתחו אותו בטלפון: באייפון בספארי, ובאנדרואיד ב-Chrome. אחר כך לחצו שם בהגדרות על "התקנת האפליקציה בטלפון".
          </p>
          <CopyLink />
        </>
      );
  }
}

export function InstallApp() {
  const { canPrompt, installed, prompt } = useInstall();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  // Already running from the home screen icon: nothing to install.
  if (installed && !done) return null;

  const onClick = async () => {
    if (canPrompt) {
      if (await prompt()) setDone(true);
      return;
    }
    setOpen((o) => !o);
  };

  return (
    <div className="install">
      <button type="button" className={`video-link install-link${open ? ' is-on' : ''}`} aria-expanded={open} onClick={onClick}>
        <span className="video-play install-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 7v7.5M9 11.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="video-text">
          <strong>התקנת האפליקציה בטלפון</strong>
          <span>{done ? 'הותקנה! הסמל נמצא במסך הבית' : 'סמל במסך הבית, כמו כל אפליקציה'}</span>
        </span>
        <span className="chev" aria-hidden="true">‹</span>
      </button>
      {open && !done && (
        <div className="install-panel card">
          <Steps platform={detectPlatform()} />
        </div>
      )}
    </div>
  );
}
