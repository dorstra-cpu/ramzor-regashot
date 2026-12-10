import { useState } from 'react';
import { HomeButton } from '../components/HomeButton';
import { ToneHeader } from '../components/ToneHeader';
import { navigate } from '../router';
import { useApp } from '../state';
import type { TechColor } from '../types';

export function Feel({ color }: { color: TechColor }) {
  const { emotions, flow, setFlowEmotions } = useApp();
  const [selected, setSelected] = useState<string[]>(() =>
    flow.emotionIds.filter((id) => emotions.some((e) => e.id === id)),
  );

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const next = () => {
    // Keep the order of the emotions list, not the order of tapping.
    setFlowEmotions(emotions.filter((e) => selected.includes(e.id)).map((e) => e.id));
    navigate(`list-${color}`);
  };

  return (
    <main className={`screen tone-${color}`}>
      <ToneHeader color={color} />
      <h1 className="screen-title">מה אני מרגיש?</h1>

      <div className="emotion-grid" role="group" aria-label="מה אני מרגיש?">
        {emotions.map((e) => {
          const on = selected.includes(e.id);
          return (
            <button
              key={e.id}
              type="button"
              className={`emotion-btn${on ? ' is-on' : ''}`}
              aria-pressed={on}
              onClick={() => toggle(e.id)}
            >
              <span className="emotion-emoji" aria-hidden="true">{e.emoji}</span>
              <span className="emotion-name">{e.name}</span>
              <span className="emotion-check" aria-hidden="true">✓</span>
            </button>
          );
        })}
      </div>

      <div className="bottom-actions">
        <button type="button" className="btn btn-primary" disabled={selected.length === 0} onClick={next}>
          המשך
        </button>
        <HomeButton variant="ghost" />
      </div>
    </main>
  );
}
