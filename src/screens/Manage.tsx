import { useState } from 'react';
import { COLOR_NAMES } from '../colors';
import { useApp } from '../state';
import type { Emotion, Technique } from '../types';

// "מחיקת תוכן": one organised place to remove emotions and techniques.
// Every deletion is for good, for built-in and user-added items alike.

type Pending = { kind: 'emotion'; item: Emotion } | { kind: 'technique'; item: Technique } | null;

export function Manage() {
  const { emotions, techniques, deleteEmotion, deleteTechnique } = useApp();
  const [pending, setPending] = useState<Pending>(null);
  const [done, setDone] = useState('');

  const ask = (p: Pending) => { setDone(''); setPending(p); };

  const confirm = () => {
    if (!pending) return;
    const { kind, item } = pending;
    if (kind === 'emotion') deleteEmotion(item.id);
    else deleteTechnique(item.id);
    setDone(`"${item.name}" נמחק${kind === 'technique' ? 'ה' : ''} לצמיתות.`);
    setPending(null);
  };

  const confirmText = (p: NonNullable<Pending>) =>
    p.kind === 'emotion'
      ? `למחוק לצמיתות את הרגש "${p.item.name}"? גם הטכניקות ששייכות רק לרגש הזה יימחקו. אי אפשר להחזיר אותם אחר כך.`
      : `למחוק לצמיתות את הטכניקה "${p.item.name}"? אי אפשר להחזיר אותה אחר כך.`;

  const row = (kind: 'emotion' | 'technique', item: Emotion | Technique, label: React.ReactNode) => {
    const isPending = pending?.item.id === item.id && pending.kind === kind;
    return (
      <li key={`${kind}-${item.id}`} className="card manage-row">
        <div className="manage-main">
          <span className="row-main">{label}</span>
          {!isPending && (
            <button
              type="button"
              className="small-btn danger"
              aria-label={`מחיקה: ${item.name}`}
              onClick={() => ask(kind === 'emotion' ? { kind, item: item as Emotion } : { kind, item: item as Technique })}
            >
              מחיקה
            </button>
          )}
        </div>
        {isPending && pending && (
          <div className="confirm-box" role="alertdialog" aria-label="אישור מחיקה">
            <p>{confirmText(pending)}</p>
            <div className="confirm-actions">
              <button type="button" className="btn btn-danger" onClick={confirm}>כן, למחוק</button>
              <button type="button" className="btn btn-soft-dark" onClick={() => setPending(null)}>ביטול</button>
            </div>
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="manage">
      {done && <p className="saved-banner" role="status">{done}</p>}

      <section>
        <h2 className="group-title">רגשות</h2>
        <ul className="plain-list">
          {emotions.map((e) =>
            row('emotion', e, (
              <>
                <span aria-hidden="true">{e.emoji}</span> {e.name}
                {!e.builtIn && <span className="mine-tag">הוספתי</span>}
              </>
            )),
          )}
        </ul>
      </section>

      <section>
        <h2 className="group-title">טכניקות</h2>
        {emotions.map((e) => {
          // Each technique is listed once, under its first emotion that is still shown.
          const list = techniques.filter((t) => t.emotionIds.find((id) => emotions.some((x) => x.id === id)) === e.id);
          if (list.length === 0) return null;
          return (
            <div key={e.id} className="manage-group">
              <h3 className="manage-group-title">
                <span aria-hidden="true">{e.emoji}</span> {e.name}
              </h3>
              <ul className="plain-list">
                {list.map((t) =>
                  row('technique', t, (
                    <>
                      <span className={`dot dot-${t.color}`} aria-hidden="true" /> {t.name}
                      <span className="sr-only"> ({COLOR_NAMES[t.color]})</span>
                      {!t.builtIn && <span className="mine-tag">הוספתי</span>}
                    </>
                  )),
                )}
              </ul>
            </div>
          );
        })}
      </section>

      <p className="small-note">
        מה שנמחק נמחק לצמיתות ואי אפשר להחזיר אותו. הביקורים שכבר נרשמו בהיסטוריה נשארים.
      </p>
    </div>
  );
}
