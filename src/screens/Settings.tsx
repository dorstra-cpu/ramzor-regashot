import type { ReactNode } from 'react';
import { Disclaimer } from '../components/Disclaimer';
import { HomeButton } from '../components/HomeButton';
import { InstallApp } from '../components/InstallApp';
import { Logo } from '../components/Logo';
import { TUTORIALS_URL } from '../links';
import { navigate } from '../router';
import { AddContent } from './AddContent';
import { Feedback } from './Feedback';
import { History } from './History';
import { Learn } from './Learn';
import { Manage } from './Manage';

export type SettingsTab = 'add' | 'manage' | 'history' | 'learn' | 'feedback';

const TABS: { id: SettingsTab; label: string }[] = [
  { id: 'add', label: 'הוספת תוכן' },
  { id: 'manage', label: 'מחיקת תוכן' },
  { id: 'history', label: 'ההיסטוריה שלי' },
  { id: 'learn', label: 'הסבר על רגשות' },
];

export function Settings({ tab }: { tab: SettingsTab }) {
  let body: ReactNode;
  if (tab === 'history') body = <History />;
  else if (tab === 'learn') body = <Learn />;
  else if (tab === 'manage') body = <Manage />;
  else if (tab === 'feedback') body = <Feedback />;
  else body = <AddContent />;

  return (
    <main className="screen settings">
      <header className="topbar">
        <h1 className="screen-title">הגדרות</h1>
        <Logo size={56} />
      </header>
      <InstallApp />
      <a className="video-link" href={TUTORIALS_URL} target="_blank" rel="noopener noreferrer">
        <span className="video-play" aria-hidden="true">▶</span>
        <span className="video-text">
          <strong>סרטוני הדרכה</strong>
          <span>סרטונים שמסבירים את הטכניקות</span>
        </span>
        <span className="chev" aria-hidden="true">‹</span>
      </a>
      <button
        type="button"
        className={`video-link feedback-link${tab === 'feedback' ? ' is-on' : ''}`}
        aria-pressed={tab === 'feedback'}
        onClick={() => navigate('settings-feedback')}
      >
        <span className="video-play feedback-icon" aria-hidden="true">✉</span>
        <span className="video-text">
          <strong>משוב על האפליקציה</strong>
          <span>דירוג, הערות והצעות לטכניקות חדשות</span>
        </span>
        <span className="chev" aria-hidden="true">‹</span>
      </button>
      <nav className="tabs" role="tablist" aria-label="הגדרות">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`tab${tab === t.id ? ' is-on' : ''}`}
            onClick={() => navigate(`settings-${t.id}`)}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <div className="tab-body">{body}</div>
      <div className="bottom-actions">
        <HomeButton />
      </div>
      <Disclaimer />
    </main>
  );
}
