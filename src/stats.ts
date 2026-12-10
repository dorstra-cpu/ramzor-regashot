import type { Color, Technique, Visit } from './types';

// Was this visit (also) in the given colour? A yellow visit that escalated
// counts as orange too (spec section 6).
export function visitHasColor(v: Visit, c: Color): boolean {
  return v.color === c || (c === 'orange' && !!v.escalatedToOrange);
}

export interface TechStat {
  uses: number;
  calmed: number;   // how many times this technique was the one that calmed me
  ratings: number;
  avg: number | null;
}

export function techniqueStats(visits: Visit[]): Map<string, TechStat> {
  const acc = new Map<string, { uses: number; sum: number; n: number; calmed: number }>();
  for (const v of visits) {
    if (v.calmedTechniqueId) {
      const s = acc.get(v.calmedTechniqueId) ?? { uses: 0, sum: 0, n: 0, calmed: 0 };
      s.calmed += 1;
      acc.set(v.calmedTechniqueId, s);
    }
    for (const u of v.techniqueUses) {
      const s = acc.get(u.techniqueId) ?? { uses: 0, sum: 0, n: 0, calmed: 0 };
      s.uses += 1;
      if (u.rating) {
        s.sum += u.rating;
        s.n += 1;
      }
      acc.set(u.techniqueId, s);
    }
  }
  const out = new Map<string, TechStat>();
  acc.forEach((s, id) => out.set(id, { uses: s.uses, calmed: s.calmed, ratings: s.n, avg: s.n ? s.sum / s.n : null }));
  return out;
}

export function formatAvg(avg: number): string {
  return avg.toFixed(1);
}

export function sortTechniquesByScore(techs: Technique[], stats: Map<string, TechStat>) {
  return [...techs].sort((a, b) => {
    const sa = stats.get(a.id)?.avg ?? -1;
    const sb = stats.get(b.id)?.avg ?? -1;
    if (sb !== sa) return sb - sa;
    return (stats.get(b.id)?.uses ?? 0) - (stats.get(a.id)?.uses ?? 0);
  });
}

const dateFmt = new Intl.DateTimeFormat('he-IL', {
  weekday: 'short',
  day: 'numeric',
  month: 'numeric',
  year: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDateTime(iso: string): string {
  try {
    return dateFmt.format(new Date(iso));
  } catch {
    return iso;
  }
}

// The techniques tried in a visit, in order, without repeating the same one twice in a row.
export function techniqueSequence(v: Visit): { techniqueId: string; rating?: number }[] {
  const seq: { techniqueId: string; rating?: number }[] = [];
  for (const u of v.techniqueUses) {
    const last = seq[seq.length - 1];
    if (last && last.techniqueId === u.techniqueId) {
      if (u.rating) last.rating = u.rating;
    } else {
      seq.push({ techniqueId: u.techniqueId, rating: u.rating });
    }
  }
  return seq;
}
