import { COLOR_NAMES } from '../colors';
import { useApp } from '../state';
import type { TechColor } from '../types';

// "הסבר על רגשות" (spec 4.7 ג): a card per emotion.
export function Learn() {
  const { emotions, techniques } = useApp();
  return (
    <div className="learn">
      {emotions.map((e) => (
        <article key={e.id} className="card emotion-card">
          <h2 className="emotion-card-title">
            <span className="emotion-card-emoji" aria-hidden="true">{e.emoji}</span> {e.name}
          </h2>
          {e.positiveRole && (
            <p><strong>התפקיד החיובי:</strong> {e.positiveRole}</p>
          )}
          {e.dysfunctional && (
            <p><strong>הצורה הלא תפקודית:</strong> {e.dysfunctional}</p>
          )}
          <h3 className="what-title">מה אפשר לעשות?</h3>
          {(['yellow', 'orange'] as TechColor[]).map((c) => {
            const list = techniques.filter((t) => t.color === c && t.emotionIds.includes(e.id));
            return (
              <div key={c} className="learn-color">
                <span className={`tone-chip tone-chip-${c} small`}>
                  <span className="tone-dot" aria-hidden="true" />
                  <strong>{COLOR_NAMES[c]}</strong>
                </span>
                {list.length ? (
                  <ul className="learn-list">
                    {list.map((t) => <li key={t.id}>{t.name}</li>)}
                  </ul>
                ) : (
                  <p className="empty-note">עדיין אין טכניקות בצבע הזה.</p>
                )}
              </div>
            );
          })}
        </article>
      ))}
    </div>
  );
}
