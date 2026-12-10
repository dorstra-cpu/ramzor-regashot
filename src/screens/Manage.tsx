import { useState } from 'react';
import { COLOR_NAMES } from '../colors';
import { useApp } from '../state';
import type { Emotion, Technique } from '../types';

// "מחיקת תוכן": one organised place to remove emotions and techniques.
// Items the user added are deleted for good. Built-in items are removed from
// the app but kept aside, so they can be brought back from the list below.

type Pending = { kind: 'emotion'; item: Emotion } | { kind: 'technique'; item: Technique } | null;

export function Manage() {
  const {
    emotions, techniques, allEmotions, allTechniques, hidden,
    deleteEmotion, deleteTechnique, hideBuiltIn, restoreBuiltIn, restoreAllBuiltIn,
  } = useApp();
  const [pending, setPending] = useState<Pending>(null);
  const [done, setDone] = useState('');

  const ask = (p: Pending) => { setDone(''); setPending(p); };

  const confirm = () => {
    if (!pending) return;
    const { kind, item } = pending;
    if (item.builtIn) hideBuiltIn(kind, item.id);
    else if (kind === 'emotion') deleteEmotion(item.id);
    else deleteTechnique(item.id);
    setDone(`"${item.name}" נמחק${kind === 'technique' ? 'ה' : ''}.`);
    setPending(null);
  };

  const confirmText = (p: NonNullable<Pending>) => {
    if (p.kind === 'emotion') {
      return p.item.builtIn
        ? `למחוק את הרגש "${p.item.name}"? הוא והטכניקות שלו לא יופיעו יותר באפליקציה. אפשר להחזיר אותו בכל רגע מהרשימה "תוכן מובנה שנמחק".`
        : `למחוק את הרגש "${p.item.name}"? טכניקות שהוספת רק לרגש הזה יימחקו גם הן. אי אפשר לבטל את זה.`;
    }
    return p.item.builtIn
      ? `למחוק את הטכניקה "${p.item.name}"? אפשר להחזיר אותה בכל רגע מהרשימה "תוכן מובנה שנמחק".`
      : `למחוק את הטכניקה "${p.item.name}"? אי אפשר לבטל את זה.`;
  };

  const hiddenEmotions = allEmotions.filter((e) => e.builtIn && hidden.emotions.includes(e.id));
  const hiddenTechniques = allTechniques.filter((t) => t.builtIn && hidden.techniques.includes(t.id));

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

      {(hiddenEmotions.length > 0 || hiddenTechniques.length > 0) && (
        <section className="restore-zone">
          <h2 className="group-title">תוכן מובנה שנמחק</h2>
          <ul className="plain-list">
            {hiddenEmotions.map((e) => (
              <li key={e.id} className="card manage-row">
                <div className="manage-main">
                  <span className="row-main"><span aria-hidden="true">{e.emoji}</span> {e.name}</span>
                  <button type="button" className="small-btn" onClick={() => { restoreBuiltIn('emotion', e.id); setDone(`"${e.name}" הוחזר.`); }}>
                    החזרה
                  </button>
                </div>
              </li>
            ))}
            {hiddenTechniques.map((t) => (
              <li key={t.id} className="card manage-row">
                <div className="manage-main">
                  <span className="row-main"><span className={`dot dot-${t.color}`} aria-hidden="true" /> {t.name}</span>
                  <button type="button" className="small-btn" onClick={() => { restoreBuiltIn('technique', t.id); setDone(`"${t.name}" הוחזרה.`); }}>
                    החזרה
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-soft-dark" onClick={() => { restoreAllBuiltIn(); setDone('כל התוכן המובנה הוחזר.'); }}>
            החזרת כל התוכן המובנה
          </button>
        </section>
      )}

      <p className="small-note">
        מחיקה לא משנה את ההיסטוריה. תוכן מובנה שנמחק אפשר תמיד להחזיר. תוכן שהוספת נמחק לגמרי.
      </p>
    </div>
  );
}
