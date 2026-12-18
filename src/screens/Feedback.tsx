import { useState } from 'react';
import { COLOR_NAMES } from '../colors';
import { StarRating } from '../components/StarRating';
import { FEEDBACK_EMAIL, LIVE_URL } from '../links';
import { useApp } from '../state';
import type { TechColor } from '../types';

type Rating = 1 | 2 | 3 | 4 | 5;

interface Suggestion {
  key: number;
  name: string;
  emotion: string;
  other: boolean; // "אחר": an emotion that isn't in the app yet
  color: TechColor | '';
  description: string;
}

type Status = 'idle' | 'sending' | 'sent' | 'failed' | 'activation';

const FORM_URL = `https://formsubmit.co/ajax/${FEEDBACK_EMAIL}`;

let nextKey = 1;
const blankSuggestion = (): Suggestion => ({ key: nextKey++, name: '', emotion: '', other: false, color: '', description: '' });

const emotionText = (s: Suggestion) => `${s.emotion.trim()}${s.other ? ' (רגש חדש, לא קיים באפליקציה)' : ''}`;

const isEmpty = (s: Suggestion) => !s.name.trim() && !s.emotion.trim() && !s.other && !s.color && !s.description.trim();

// Plain-text version of the feedback, used for the email body and the mail-app fallback.
function toText(rating: Rating | undefined, text: string, suggestions: Suggestion[]): string {
  const lines = [`דירוג: ${rating ? `${rating} מתוך 5` : 'לא נבחר'}`, '', 'משוב:', text.trim() || '(ריק)'];
  suggestions.forEach((s, i) => {
    lines.push(
      '',
      `הצעה לטכניקה ${i + 1}:`,
      `שם: ${s.name.trim() || '(לא נכתב)'}`,
      `רגש: ${emotionText(s)}`,
      `צבע: ${s.color ? COLOR_NAMES[s.color] : ''}`,
      `תיאור: ${s.description.trim()}`,
    );
  });
  return lines.join('\n');
}

export function Feedback() {
  const { emotions } = useApp();
  const [rating, setRating] = useState<Rating>();
  const [text, setText] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [failDetail, setFailDetail] = useState('');

  const update = (key: number, patch: Partial<Suggestion>) =>
    setSuggestions((list) => list.map((s) => (s.key === key ? { ...s, ...patch } : s)));

  const filled = suggestions.filter((s) => !isEmpty(s));
  const body = toText(rating, text, filled);
  const mailto = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('משוב על רמזור רגשות')}&body=${encodeURIComponent(body)}`;

  const reset = () => {
    setRating(undefined);
    setText('');
    setSuggestions([]);
    setError('');
  };

  // type="button" + onClick, not form submit: sandboxed frames block form submission.
  const send = async () => {
    setError('');
    if (!rating && !text.trim() && filled.length === 0) return setError('צריך לדרג, לכתוב משהו או להציע טכניקה.');
    for (const s of filled) {
      if (!s.emotion.trim()) return setError(s.other ? 'בהצעה עם רגש "אחר" צריך לכתוב את שם הרגש.' : 'בכל הצעה לטכניקה צריך לבחור לאיזה רגש היא מתאימה.');
      if (!s.color) return setError('בכל הצעה לטכניקה צריך לבחור צבע.');
      if (!s.description.trim()) return setError('בכל הצעה לטכניקה צריך לכתוב תיאור קצר.');
    }
    setStatus('sending');
    const data: Record<string, string> = {
      _subject: `משוב על רמזור רגשות${rating ? ` (${rating}/5)` : ''}`,
      _template: 'box',
      _captcha: 'false',
      // FormSubmit refuses posts without a page address (missing Referer); _url supplies it.
      _url: /^https?:/.test(window.location.protocol) ? window.location.href.split('#')[0] : LIVE_URL,
      'דירוג': rating ? `${rating} מתוך 5` : 'לא נבחר',
      'משוב': text.trim() || '(ריק)',
    };
    filled.forEach((s, i) => {
      data[`הצעה לטכניקה ${i + 1}`] =
        `שם: ${s.name.trim() || '(לא נכתב)'}\nרגש: ${emotionText(s)}\nצבע: ${COLOR_NAMES[s.color as TechColor]}\nתיאור: ${s.description.trim()}`;
    });
    try {
      const res = await fetch(FORM_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      const message = String(json.message || res.statusText || '');
      if (res.ok && String(json.success) === 'true') {
        setStatus('sent');
        reset();
      } else if (/activat|activ/i.test(message)) {
        // First use: FormSubmit emailed an "Activate Form" link to the inbox; the feedback is kept and delivered once confirmed.
        setStatus('activation');
        reset();
      } else {
        setFailDetail(message);
        setStatus('failed');
      }
    } catch (e) {
      setFailDetail(e instanceof Error ? e.message : '');
      setStatus('failed');
    }
  };

  if (status === 'activation') {
    return (
      <div className="card feedback-done" role="status">
        <p className="feedback-done-icon" aria-hidden="true">📬</p>
        <h2 className="group-title">תודה! המשוב התקבל.</h2>
        <p>זו השליחה הראשונה, ולכן נשלח לתיבה {FEEDBACK_EMAIL} מייל אימות. אחרי לחיצה על הקישור שבו, המשוב הזה וכל המשובים הבאים יגיעו למייל.</p>
        <button type="button" className="btn btn-soft-dark" onClick={() => setStatus('idle')}>משוב נוסף</button>
      </div>
    );
  }

  if (status === 'sent') {
    return (
      <div className="card feedback-done" role="status">
        <p className="feedback-done-icon" aria-hidden="true">💌</p>
        <h2 className="group-title">תודה! המשוב נשלח.</h2>
        <p>כל משוב עוזר לנו לשפר את האפליקציה.</p>
        <button type="button" className="btn btn-soft-dark" onClick={() => setStatus('idle')}>משוב נוסף</button>
      </div>
    );
  }

  return (
    <div className="feedback">
      <section className="card form">
        <h2 className="group-title">כמה האפליקציה עוזרת לי?</h2>
        <StarRating value={rating} onChange={setRating} label="דירוג האפליקציה" />
      </section>

      <section className="card form">
        <label className="field">
          <span className="group-title">מה אני רוצה לספר?</span>
          <textarea
            rows={4}
            value={text}
            maxLength={2000}
            placeholder="מה אהבתי, מה היה קשה, מה הייתי משנה…"
            onChange={(x) => setText(x.target.value)}
          />
        </label>
      </section>

      <section className="feedback-suggestions">
        <h2 className="group-title">הצעה לטכניקה חדשה</h2>
        {suggestions.map((s, i) => (
          <div key={s.key} className="card form">
            <div className="suggestion-head">
              <strong>טכניקה {i + 1}</strong>
              <button type="button" className="small-btn danger" onClick={() => setSuggestions((l) => l.filter((x) => x.key !== s.key))}>
                הסרה
              </button>
            </div>
            <label className="field">
              <span>שם הטכניקה (לא חובה)</span>
              <input value={s.name} maxLength={60} onChange={(x) => update(s.key, { name: x.target.value })} />
            </label>
            <fieldset className="field">
              <legend>לאיזה רגש היא מתאימה?</legend>
              <div className="chip-picker">
                {emotions.map((e) => {
                  const on = !s.other && s.emotion === e.name;
                  return (
                    <button key={e.id} type="button" className={`chip${on ? ' is-on' : ''}`} aria-pressed={on}
                      onClick={() => update(s.key, { emotion: e.name, other: false })}>
                      {e.emoji} {e.name}
                    </button>
                  );
                })}
                <button type="button" className={`chip${s.other ? ' is-on' : ''}`} aria-pressed={s.other}
                  onClick={() => update(s.key, { emotion: '', other: true })}>
                  ✏️ אחר
                </button>
              </div>
              {s.other && (
                <input
                  className="other-emotion"
                  value={s.emotion}
                  maxLength={60}
                  autoFocus
                  aria-label="שם הרגש"
                  placeholder="איזה רגש? למשל: קנאה"
                  onChange={(x) => update(s.key, { emotion: x.target.value })}
                />
              )}
            </fieldset>
            <fieldset className="field">
              <legend>לאיזה צבע?</legend>
              <div className="color-picker">
                {(['yellow', 'orange'] as TechColor[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`color-choice choice-${c}${s.color === c ? ' is-on' : ''}`}
                    aria-pressed={s.color === c}
                    onClick={() => update(s.key, { color: c })}
                  >
                    {COLOR_NAMES[c]}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="field">
              <span>תיאור קצר</span>
              <textarea rows={3} maxLength={1000} value={s.description} onChange={(x) => update(s.key, { description: x.target.value })} />
            </label>
          </div>
        ))}
        <button type="button" className="btn btn-soft-dark" onClick={() => setSuggestions((l) => [...l, blankSuggestion()])}>
          + הוספת הצעה לטכניקה
        </button>
      </section>

      {error && <p className="form-error" role="alert">{error}</p>}
      {status === 'failed' && (
        <div className="confirm-box" role="alert">
          <p>לא הצלחנו לשלוח עכשיו. אפשר לבדוק שיש אינטרנט ולנסות שוב, או לשלוח דרך אפליקציית המייל.</p>
          <a className="btn btn-soft-dark" href={mailto}>שליחה דרך אפליקציית המייל</a>
          {failDetail && <p className="small-note" dir="auto">פרטים: {failDetail}</p>}
        </div>
      )}
      <button type="button" className="btn btn-primary" disabled={status === 'sending'} onClick={send}>
        {status === 'sending' ? 'שולח…' : 'שליחת המשוב'}
      </button>
      <p className="small-note">המשוב נשלח לצוות ISSHO. לא נשלחים פרטים אישיים או ההיסטוריה שלך, רק מה שכתבת כאן.</p>
    </div>
  );
}
