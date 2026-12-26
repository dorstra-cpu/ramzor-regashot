import { useState, type FormEvent } from 'react';
import { COLOR_NAMES } from '../colors';
import { useApp } from '../state';
import { newId } from '../storage/storage';
import type { Emotion, Technique, TechColor } from '../types';

// Short emoji list for new emotions (spec 4.7).
const EMOJI_CHOICES = ['😞', '😔', '😟', '😰', '😠', '😒', '😖', '😩', '😣', '🥺', '😬', '😕', '😭', '🤯', '😓', '😶'];

type Editing =
  | { kind: 'emotion'; item: Emotion }
  | { kind: 'technique'; item: Technique }
  | { kind: 'delete-emotion'; item: Emotion }
  | { kind: 'delete-technique'; item: Technique }
  | null;

const blankEmotion = (): Emotion => ({
  id: newId('emo'), name: '', emoji: EMOJI_CHOICES[0], positiveRole: '', dysfunctional: '', builtIn: false,
});
const blankTechnique = (): Technique => ({
  id: newId('tech'), name: '', emotionIds: [], color: 'yellow', instructions: '', builtIn: false,
});

export function AddContent() {
  const { emotions, allTechniques: techniques, saveEmotion, deleteEmotion, saveTechnique, deleteTechnique } = useApp();
  const [editing, setEditing] = useState<Editing>(null);
  const [saved, setSaved] = useState('');

  const myEmotions = emotions.filter((e) => !e.builtIn);
  const myTechniques = techniques.filter((t) => !t.builtIn);
  const emotionName = (id: string) => emotions.find((e) => e.id === id);

  const done = (msg: string) => {
    setEditing(null);
    setSaved(msg);
  };

  if (editing?.kind === 'emotion') {
    return (
      <EmotionForm
        initial={editing.item}
        isNew={!emotions.some((e) => e.id === editing.item.id)}
        onCancel={() => setEditing(null)}
        onSave={(e) => { saveEmotion(e); done(`הרגש "${e.name}" נשמר. הוא כבר מופיע ברמזור.`); }}
      />
    );
  }
  if (editing?.kind === 'technique') {
    return (
      <TechniqueForm
        initial={editing.item}
        isNew={!techniques.some((t) => t.id === editing.item.id)}
        emotions={emotions}
        onCancel={() => setEditing(null)}
        onSave={(t) => { saveTechnique(t); done(`הטכניקה "${t.name}" נשמרה. היא כבר מופיעה ברשימת הטכניקות.`); }}
      />
    );
  }

  return (
    <div className="add-content">
      {saved && <p className="saved-banner" role="status">{saved}</p>}

      {editing?.kind === 'delete-emotion' && (
        <ConfirmDelete
          text={`למחוק לצמיתות את הרגש "${editing.item.name}"? גם הטכניקות ששייכות רק לרגש הזה יימחקו. אי אפשר להחזיר אותם אחר כך.`}
          onYes={() => { deleteEmotion(editing.item.id); done('הרגש נמחק.'); }}
          onNo={() => setEditing(null)}
        />
      )}
      {editing?.kind === 'delete-technique' && (
        <ConfirmDelete
          text={`למחוק לצמיתות את הטכניקה "${editing.item.name}"? אי אפשר להחזיר אותה אחר כך.`}
          onYes={() => { deleteTechnique(editing.item.id); done('הטכניקה נמחקה.'); }}
          onNo={() => setEditing(null)}
        />
      )}

      <section>
        <h2 className="group-title">הרגשות שהוספתי</h2>
        {myEmotions.length === 0 && <p className="empty-note">עוד לא הוספת רגשות.</p>}
        <ul className="plain-list">
          {myEmotions.map((e) => (
            <li key={e.id} className="card item-row">
              <span className="row-main"><span aria-hidden="true">{e.emoji}</span> {e.name}</span>
              <span className="item-actions">
                <button type="button" className="small-btn" onClick={() => { setSaved(''); setEditing({ kind: 'emotion', item: e }); }}>עריכה</button>
                <button type="button" className="small-btn danger" onClick={() => { setSaved(''); setEditing({ kind: 'delete-emotion', item: e }); }}>מחיקה</button>
              </span>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-primary" onClick={() => { setSaved(''); setEditing({ kind: 'emotion', item: blankEmotion() }); }}>
          + הוספת רגש
        </button>
      </section>

      <section>
        <h2 className="group-title">הטכניקות שהוספתי</h2>
        {myTechniques.length === 0 && <p className="empty-note">עוד לא הוספת טכניקות.</p>}
        <ul className="plain-list">
          {myTechniques.map((t) => (
            <li key={t.id} className={`card item-row tech-row tech-row-${t.color}`}>
              <span className="row-main">{t.name}</span>
              <span className="row-sub">
                {COLOR_NAMES[t.color]} · {t.emotionIds.map((id) => emotionName(id)?.name).filter(Boolean).join(', ')}
              </span>
              <span className="item-actions">
                <button type="button" className="small-btn" onClick={() => { setSaved(''); setEditing({ kind: 'technique', item: t }); }}>עריכה</button>
                <button type="button" className="small-btn danger" onClick={() => { setSaved(''); setEditing({ kind: 'delete-technique', item: t }); }}>מחיקה</button>
              </span>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-primary" onClick={() => { setSaved(''); setEditing({ kind: 'technique', item: blankTechnique() }); }}>
          + הוספת טכניקה
        </button>
      </section>

      <p className="small-note">את התוכן המובנה אי אפשר לערוך או למחוק. אפשר לערוך ולמחוק רק תוכן שהוספת.</p>
    </div>
  );
}

function ConfirmDelete({ text, onYes, onNo }: { text: string; onYes: () => void; onNo: () => void }) {
  return (
    <div className="confirm-box" role="alertdialog" aria-label="אישור מחיקה">
      <p>{text}</p>
      <div className="confirm-actions">
        <button type="button" className="btn btn-danger" onClick={onYes}>כן, למחוק</button>
        <button type="button" className="btn btn-soft-dark" onClick={onNo}>ביטול</button>
      </div>
    </div>
  );
}

// Save buttons are type="button" + onClick, not form submit: sandboxed frames
// (like the preview link) block form submission entirely.
function EmotionForm({ initial, isNew, onSave, onCancel }: {
  initial: Emotion; isNew: boolean; onSave: (e: Emotion) => void; onCancel: () => void;
}) {
  const [e, setE] = useState(initial);
  const [error, setError] = useState('');
  const submit = (ev?: FormEvent) => {
    ev?.preventDefault();
    const name = e.name.trim();
    if (!name) return setError('צריך לכתוב שם לרגש.');
    onSave({ ...e, name, positiveRole: e.positiveRole.trim(), dysfunctional: e.dysfunctional.trim() });
  };
  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2 className="group-title">{isNew ? 'הוספת רגש' : 'עריכת רגש'}</h2>
      <label className="field">
        <span>שם</span>
        <input value={e.name} onChange={(x) => setE({ ...e, name: x.target.value })} maxLength={30} autoFocus />
      </label>
      <fieldset className="field">
        <legend>אימוג'י</legend>
        <div className="emoji-picker">
          {EMOJI_CHOICES.map((em) => (
            <button
              key={em}
              type="button"
              className={`emoji-choice${e.emoji === em ? ' is-on' : ''}`}
              aria-pressed={e.emoji === em}
              onClick={() => setE({ ...e, emoji: em })}
            >
              {em}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="field">
        <span>תפקיד חיובי</span>
        <textarea rows={2} value={e.positiveRole} onChange={(x) => setE({ ...e, positiveRole: x.target.value })} />
      </label>
      <label className="field">
        <span>צורה לא תפקודית</span>
        <textarea rows={2} value={e.dysfunctional} onChange={(x) => setE({ ...e, dysfunctional: x.target.value })} />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="confirm-actions">
        <button type="button" className="btn btn-primary" onClick={() => submit()}>שמירה</button>
        <button type="button" className="btn btn-soft-dark" onClick={onCancel}>ביטול</button>
      </div>
    </form>
  );
}

function TechniqueForm({ initial, isNew, emotions, onSave, onCancel }: {
  initial: Technique; isNew: boolean; emotions: Emotion[]; onSave: (t: Technique) => void; onCancel: () => void;
}) {
  const [t, setT] = useState(initial);
  const [error, setError] = useState('');
  const toggle = (id: string) =>
    setT({ ...t, emotionIds: t.emotionIds.includes(id) ? t.emotionIds.filter((x) => x !== id) : [...t.emotionIds, id] });
  const submit = (ev?: FormEvent) => {
    ev?.preventDefault();
    const name = t.name.trim();
    const instructions = t.instructions.trim();
    if (!name) return setError('צריך לכתוב שם לטכניקה.');
    if (t.emotionIds.length === 0) return setError('צריך לבחור לפחות רגש אחד.');
    if (!instructions) return setError('צריך לכתוב תיאור ואופן שימוש.');
    onSave({ ...t, name, instructions });
  };
  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2 className="group-title">{isNew ? 'הוספת טכניקה' : 'עריכת טכניקה'}</h2>
      <label className="field">
        <span>שם</span>
        <input value={t.name} onChange={(x) => setT({ ...t, name: x.target.value })} maxLength={40} autoFocus />
      </label>
      <fieldset className="field">
        <legend>לאיזה רגש? (אפשר לבחור כמה)</legend>
        <div className="chip-picker">
          {emotions.map((e) => (
            <button
              key={e.id}
              type="button"
              className={`chip${t.emotionIds.includes(e.id) ? ' is-on' : ''}`}
              aria-pressed={t.emotionIds.includes(e.id)}
              onClick={() => toggle(e.id)}
            >
              {e.emoji} {e.name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend>צבע</legend>
        <div className="color-picker">
          {(['yellow', 'orange'] as TechColor[]).map((c) => (
            <button
              key={c}
              type="button"
              className={`color-choice choice-${c}${t.color === c ? ' is-on' : ''}`}
              aria-pressed={t.color === c}
              onClick={() => setT({ ...t, color: c })}
            >
              {COLOR_NAMES[c]}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="field">
        <span>תיאור ואופן שימוש</span>
        <textarea rows={4} value={t.instructions} onChange={(x) => setT({ ...t, instructions: x.target.value })} />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="confirm-actions">
        <button type="button" className="btn btn-primary" onClick={() => submit()}>שמירה</button>
        <button type="button" className="btn btn-soft-dark" onClick={onCancel}>ביטול</button>
      </div>
    </form>
  );
}
