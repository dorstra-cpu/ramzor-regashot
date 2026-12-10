import { useEffect } from 'react';
import { HomeButton } from '../components/HomeButton';
import { ToneHeader } from '../components/ToneHeader';
import { navigate } from '../router';
import { useApp } from '../state';
import { formatAvg, techniqueStats } from '../stats';
import type { Emotion, Technique, TechColor } from '../types';

interface Group {
  emotion: Emotion;
  techniques: Technique[];
  sharedAbove: boolean; // has techniques here, but they are already listed above
}

// All techniques of all selected emotions in this colour, grouped by emotion.
// A technique linked to several selected emotions appears once only.
export function groupTechniques(
  emotions: Emotion[],
  techniques: Technique[],
  emotionIds: string[],
  color: TechColor,
): Group[] {
  const seen = new Set<string>();
  return emotionIds
    .map((id) => emotions.find((e) => e.id === id))
    .filter((e): e is Emotion => !!e)
    .map((emotion) => {
      const all = techniques.filter((t) => t.color === color && t.emotionIds.includes(emotion.id));
      const list = all.filter((t) => !seen.has(t.id));
      list.forEach((t) => seen.add(t.id));
      return { emotion, techniques: list, sharedAbove: all.length > 0 && list.length === 0 };
    });
}

export function escalate(markEscalated: () => void) {
  markEscalated();
  navigate('list-orange');
}

export function TechniqueList({ color }: { color: TechColor }) {
  const { emotions, techniques, visits, flow, markEscalated, openTechnique } = useApp();
  const stats = techniqueStats(visits);

  // Arrived without choosing emotions (e.g. a direct link): go choose first.
  useEffect(() => {
    if (flow.emotionIds.length === 0) navigate(`feel-${color}`);
  }, [flow.emotionIds.length, color]);

  const groups = groupTechniques(emotions, techniques, flow.emotionIds, color);

  return (
    <main className={`screen tone-${color}`}>
      <ToneHeader color={color} />
      <h1 className="screen-title">מה יכול לעזור לי?</h1>
      {flow.escalated && color === 'orange' && (
        <p className="hint">עכשיו המטרה היא להירגע, לא להתמודד עם הסיטואציה.</p>
      )}

      {groups.map(({ emotion, techniques: list, sharedAbove }) => (
        <section key={emotion.id} className="tech-group">
          <h2 className="group-title">
            <span aria-hidden="true">{emotion.emoji}</span> {emotion.name}
          </h2>
          {list.length === 0 ? (
            <p className="empty-note">
              {sharedAbove
                ? 'הטכניקות של הרגש הזה כבר מופיעות למעלה.'
                : 'עדיין אין כאן טכניקות לרגש הזה. אפשר להוסיף בהגדרות.'}
            </p>
          ) : (
            <ul className="tech-list">
              {list.map((t) => (
                <li key={t.id}>
                  <button type="button" className={`tech-card tech-card-${color}`} onClick={() => { openTechnique(t.id); navigate(`tech-${t.id}`); }}>
                    <span className="tech-name">{t.name}</span>
                    {stats.get(t.id)?.avg != null && (
                      <span className="tech-score" aria-label={`ציון ממוצע ${formatAvg(stats.get(t.id)!.avg!)} מתוך 5`}>
                        ⭐ {formatAvg(stats.get(t.id)!.avg!)}
                      </span>
                    )}
                    <span className="chev" aria-hidden="true">‹</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <div className="bottom-actions">
        {color === 'yellow' && (
          <button type="button" className="btn btn-orange" onClick={() => escalate(markEscalated)}>
            לא עזר, עבור לכתום
          </button>
        )}
        <HomeButton variant="ghost" />
      </div>
    </main>
  );
}
