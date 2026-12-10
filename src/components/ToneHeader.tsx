import { COLOR_LABELS, COLOR_NAMES } from '../colors';
import type { TechColor } from '../types';

// Reminds the child which stage of the traffic light they are in.
export function ToneHeader({ color }: { color: TechColor }) {
  return (
    <div className={`tone-chip tone-chip-${color}`}>
      <span className="tone-dot" aria-hidden="true" />
      <span>
        <strong>{COLOR_NAMES[color]}</strong> · {COLOR_LABELS[color]}
      </span>
    </div>
  );
}
