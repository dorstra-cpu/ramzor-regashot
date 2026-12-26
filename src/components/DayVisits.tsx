import { COLOR_NAMES } from '../colors';
import { useApp } from '../state';
import { formatDay, formatTime, techniqueSequence } from '../stats';
import type { Visit } from '../types';

// The visits of one date, under a heading with the full date.
export function DayVisits({ visits }: { visits: Visit[] }) {
  return (
    <div className="day-group">
      <h3 className="day-title">
        {formatDay(visits[0].startedAt)}
        <span className="day-count">{visits.length === 1 ? 'שימוש אחד' : `${visits.length} שימושים`}</span>
      </h3>
      <ul className="plain-list">
        {visits.map((v) => <VisitCard key={v.id} visit={v} />)}
      </ul>
    </div>
  );
}

function VisitCard({ visit: v }: { visit: Visit }) {
  const { allEmotions, allTechniques } = useApp();
  const name = (id: string) => allTechniques.find((t) => t.id === id)?.name ?? 'טכניקה שנמחקה';
  const emo = (id: string) => allEmotions.find((e) => e.id === id);
  return (
    <li className="card visit-card">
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
        <span className="visit-date">{formatTime(v.startedAt)}</span>
      </div>
      {v.emotionIds.length > 0 && (
        <div className="visit-line">
          {v.emotionIds.map((id) => {
            const e = emo(id);
            return (
              <span key={id} className="mini-tag">
                {e ? `${e.emoji} ${e.name}` : 'רגש שנמחק'}
              </span>
            );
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
  );
}
