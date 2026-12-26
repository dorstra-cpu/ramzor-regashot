import { useState } from 'react';
import { COLOR_NAMES, LIGHT_ORDER } from '../colors';
import { dayKey, formatDay, groupByDay, visitHasColor } from '../stats';
import type { Visit } from '../types';

const monthFmt = new Intl.DateTimeFormat('he-IL', { month: 'long', year: 'numeric' });
const WEEKDAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];

interface Props {
  visits: Visit[];
  selected: string | null;
  onSelect: (day: string | null) => void;
}

// A month of dates; each date the app was used on carries the colours of that day.
export function UsageCalendar({ visits, selected, onSelect }: Props) {
  const now = new Date();
  const byDay = new Map(groupByDay(visits).map((g) => [g.day, g.visits]));

  // Opens on the month of the latest use.
  const [month, setMonth] = useState(() => {
    const times = visits.map((v) => new Date(v.startedAt).getTime());
    const d = times.length ? new Date(Math.max(...times)) : now;
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const y = month.getFullYear();
  const m = month.getMonth();

  const days = [...byDay.keys()].sort();
  const monthKey = dayKey(month).slice(0, 7);
  const hasPrev = days.length > 0 && days[0].slice(0, 7) < monthKey;
  const hasNext = monthKey < dayKey(now).slice(0, 7);
  const move = (by: number) => {
    onSelect(null);
    setMonth(new Date(y, m + by, 1));
  };

  const daysInMonth = new Date(y, m + 1, 0).getDate();

  return (
    <div className="card calendar">
      <div className="cal-head">
        <button type="button" className="cal-nav" aria-label="החודש הקודם" disabled={!hasPrev} onClick={() => move(-1)}>
          <span aria-hidden="true">→</span>
        </button>
        <strong aria-live="polite">{monthFmt.format(month)}</strong>
        <button type="button" className="cal-nav" aria-label="החודש הבא" disabled={!hasNext} onClick={() => move(1)}>
          <span aria-hidden="true">←</span>
        </button>
      </div>
      <div className="cal-grid">
        {WEEKDAYS.map((d) => <span key={d} className="cal-weekday" aria-hidden="true">{d}</span>)}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const date = new Date(y, m, i + 1);
          const key = dayKey(date);
          const list = byDay.get(key) ?? [];
          const style = i === 0 ? { gridColumnStart: month.getDay() + 1 } : undefined;
          const today = key === dayKey(now) ? ' is-today' : '';
          if (list.length === 0) {
            return <span key={key} className={`cal-day${today}`} style={style}>{i + 1}</span>;
          }
          const colors = LIGHT_ORDER.filter((c) => list.some((v) => visitHasColor(v, c)));
          const on = selected === key;
          return (
            <button
              key={key}
              type="button"
              className={`cal-day is-used${today}${on ? ' is-on' : ''}`}
              style={style}
              aria-pressed={on}
              aria-label={`${formatDay(date.toISOString())}, שימושים: ${list.length}, ${colors.map((c) => COLOR_NAMES[c]).join(', ')}`}
              onClick={() => onSelect(on ? null : key)}
            >
              {i + 1}
              <span className="cal-dots" aria-hidden="true">
                {colors.map((c) => <span key={c} className={`dot dot-${c}`} />)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
