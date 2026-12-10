import type { Color } from './types';

export const COLOR_NAMES: Record<Color, string> = {
  red: 'אדום',
  orange: 'כתום',
  yellow: 'צהוב',
  green: 'ירוק',
};

// Short text on each traffic-light button (spec 4.1), verbatim.
export const COLOR_LABELS: Record<Color, string> = {
  red: 'הרגש משתלט עליי',
  orange: 'קשה לי מאוד',
  yellow: 'מתחיל להרגיש לא נעים',
  green: 'אני בסדר',
};

// Top to bottom, like a real traffic light.
export const LIGHT_ORDER: Color[] = ['red', 'orange', 'yellow', 'green'];
