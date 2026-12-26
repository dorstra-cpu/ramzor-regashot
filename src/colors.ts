import type { Color } from './types';

export const COLOR_NAMES: Record<Color, string> = {
  red: 'אדום',
  orange: 'כתום',
  yellow: 'צהוב',
  green: 'ירוק',
};

// Short text on each traffic-light button (red and green: spec 4.1;
// orange and yellow: changed at the user's request).
export const COLOR_LABELS: Record<Color, string> = {
  red: 'הרגש משתלט עליי',
  orange: 'אני צריך להירגע',
  yellow: 'אני יכול להישאר',
  green: 'אני בסדר',
};

// Top to bottom, like a real traffic light.
export const LIGHT_ORDER: Color[] = ['red', 'orange', 'yellow', 'green'];
