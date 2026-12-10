import { useState } from 'react';
import { COLOR_NAMES, LIGHT_ORDER } from '../colors';
import { useApp } from '../state';
import { formatAvg, formatDateTime, sortTechniquesByScore, techniqueSequence, techniqueStats, visitHasColor } from '../stats';
import type { Color } from '../types';

// Colour order for history: as on the traffic light, bottom to top.
const HISTORY_ORDER: Color[] = [...LIGHT_ORDER].reverse();

export function History() {
  const { visits, allEmotions: emotions, allTechniques: techniques, clearHistory } = useApp();
  const [filter, setFilter] = useState<Color | null>(null);
  const [confirming, setConfirming] = useState(false);

  if (visits.length === 0) {
    return <p className="empty-note">עוד אין היסטוריה. כל לחיצה על הרמזור תירשם כאן.</p>;
  }

  const newestFirst = [...visits].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const shown = filter ? newestFirst.filter((v) => visitHasColor(v, filter)) : newestFirst;

  // Emotions marked in yellow / orange, with how many times and when.
  const emotionRows = emotions
    .map((e) => {
      const withIt = newestFirst.filter((v) => v.emotionIds.includes(e.id));
      return {
        emotion: e,
        yellow: withIt.filter((v) => v.color === 'yellow').length,
        orange: withIt.filter((v) => visitHasColor(v, 'orange')).length,
        last: withIt[0]?.startedAt,
      };
    })
    .filter((r) => r.yellow + r.orange > 0);

  const stats = techniqueStats(visits);
  const usedTechs = sortTechniquesByScore(
    techniques.filter((t) => stats.has(t.id)),
    stats,
  );

  const calmedCount = visits.filter((v) => v.calmedAt).length;
  const name = (id: string) => techniques.find((t) => t.id === id)?.name ?? 'טכניקה שנמחקה';
  const emo = (id: string) => emotions.find((e) => e.id === id);

  return (
    <div className="history">
      <section className="card total-card">
        <span className="total-number">{visits.length}</span>
        <span>{visits.length === 1 ? "שימוש אחד באפליקציה בסך הכול" : "שימושים באפליקציה בסך הכול"}</span>
      </section>
      <section className="card total-card calm-card">
        <span className="total-number">{calmedCount}</span>
        <span>{calmedCount === 1 ? 'פעם אחת הצלחתי להירגע' : 'פעמים שהצלחתי להירגע'}</span>
      </section>

      <section>
        <h2 className="group-title">כמה פעמים הייתי בכל צבע</h2>
        <div className="color-tiles">
          {HISTORY_ORDER.map((c) => {
            const n = visits.filter((v) => visitHasColor(v, c)).length;
            const on = filter === c;
            return (
              <button
                key={c}
                type="button"
                className={`color-tile tile-${c}${on ? ' is-on' : ''}`}
                aria-pressed={on}
                onClick={() => setFilter(on ? null : c)}
              >
                <span className="tile-num">{n}</span>
                <span className="tile-name">{COLOR_NAMES[c]}</span>
              </button>
            );
          })}
        </div>
        <p className="small-note">לחיצה על צבע מציגה למטה רק את הביקורים בצבע הזה.</p>
      </section>

      {emotionRows.length > 0 && (
        <section>
          <h2 className="group-title">רגשות שסימנתי</h2>
          <ul className="plain-list">
            {emotionRows.map((r) => (
              <li key={r.emotion.id} className="card row-card">
                <span className="row-main">
                  <span aria-hidden="true">{r.emotion.emoji}</span> {r.emotion.name}
                </span>
                <span className="row-sub">
                  בצהוב: {r.yellow} · בכתום: {r.orange}
                  {r.last && <> · לאחרונה: {formatDateTime(r.last)}</>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {usedTechs.length > 0 && (
        <section>
          <h2 className="group-title">טכניקות שהשתמשתי בהן</h2>
          <ul className="plain-list">
            {usedTechs.map((t) => {
              const s = stats.get(t.id)!;
              return (
                <li key={t.id} className={`card row-card tech-row tech-row-${t.color}`}>
                  <span className="row-main">{t.name}</span>
                  <span className="row-sub">
                    {s.uses === 1 ? 'פעם אחת' : `${s.uses} פעמים`}
                    {' · '}
                    {s.avg != null ? `⭐ ${formatAvg(s.avg)}` : 'עוד לא דורגה'}
                  </span>
                  {s.calmed > 0 && (
                    <span className="calm-badge">
                      ✅ {s.calmed === 1 ? 'הרגיעה אותי פעם אחת' : `הרגיעה אותי ${s.calmed} פעמים`}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <h2 className="group-title">
          הביקורים שלי{filter && ` (${COLOR_NAMES[filter]})`}
        </h2>
        <ul className="plain-list">
          {shown.map((v) => (
            <li key={v.id} className="card visit-card">
              <div className="visit-head">
                <span className={`dot dot-${v.color}`} aria-hidden="true" />
                <strong>{COLOR_NAMES[v.color]}</strong>
                {v.escalatedToOrange && (
                  <>
                    <span aria-hidden="true">←</span>
                    <span className="dot dot-orange" aria-hidden="true" />
                    <strong>כתום</strong>
                  </>
                )}
                <span className="visit-date">{formatDateTime(v.startedAt)}</span>
              </div>
              {v.emotionIds.length > 0 && (
                <div className="visit-line">
                  {v.emotionIds.map((id) => {
                    const e = emo(id);
                    return e ? (
                      <span key={id} className="mini-tag">
                        {e.emoji} {e.name}
                      </span>
                    ) : null;
                  })}
                </div>
              )}
              {v.techniqueUses.length > 0 && (
                <div className="visit-seq">
                  {v.calmedAt && <span className="seq-title">הדרך שלי להירגע:</span>}
                  <ol className="seq-list">
                    {techniqueSequence(v).map((u, i) => {
                      const helped = v.calmedTechniqueId === u.techniqueId;
                      return (
                        <li key={i} className={helped ? 'seq-item is-helped' : 'seq-item'}>
                          <span className="seq-num" aria-hidden="true">{i + 1}</span>
                          <span>
                            {name(u.techniqueId)}
                            {u.rating ? ` · ⭐ ${u.rating}` : ''}
                          </span>
                        </li>
                      );
                    })}
                    {v.calmedAt && (
                      <li className="seq-item seq-done">
                        <span className="seq-num" aria-hidden="true">✓</span>
                        <span>הצלחתי להירגע</span>
                      </li>
                    )}
                  </ol>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="danger-zone">
        {!confirming ? (
          <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
            מחיקת כל ההיסטוריה
          </button>
        ) : (
          <div className="confirm-box" role="alertdialog" aria-label="אישור מחיקה">
            <p>למחוק את כל ההיסטוריה? אי אפשר לבטל את זה.</p>
            <div className="confirm-actions">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  clearHistory();
                  setConfirming(false);
                  setFilter(null);
                }}
              >
                כן, למחוק
              </button>
              <button type="button" className="btn btn-soft-dark" onClick={() => setConfirming(false)}>
                ביטול
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
