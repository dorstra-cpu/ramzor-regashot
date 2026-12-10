import type { ReactNode } from 'react';
import { Disclaimer } from '../components/Disclaimer';
import { HomeButton } from '../components/HomeButton';
import { navigate } from '../router';
import { AddContent } from './AddContent';
import { History } from './History';
import { Learn } from './Learn';

export type SettingsTab = 'add' | 'history' | 'learn';

const TABS: { id: SettingsTab; label: string }[] = [
  { id: 'add', label: 'הוספת תוכן' },
  { id: 'history', label: 'ההיסטוריה שלי' },
  { id: 'learn', label: 'הסבר על רגשות' },
];

export function Settings({ tab }: { tab: SettingsTab }) {
  let body: ReactNode;
  if (tab === 'history') body = <History />;
  else if (tab === 'learn') body = <Learn />;
  else body = <AddContent />;

  return (
    <main className="screen settings">
      <header className="topbar">
        <h1 className="screen-title">הגדרות</h1>
      </header>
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
