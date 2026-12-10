import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { KEYS, loadAll, newId, writeJson, type Hidden } from './storage/storage';
import type { Color, Emotion, Technique, Visit } from './types';

// App state: content (emotions + techniques), history (visits) and the
// current flow through the traffic light. Content and history are saved in
// localStorage; the current flow lives in sessionStorage so a refresh
// mid-flow keeps the child's place.

interface Flow {
  visitId: string | null;
  emotionIds: string[];
  escalated: boolean;
}

type Rating = 1 | 2 | 3 | 4 | 5;

interface AppState {
  emotions: Emotion[];        // shown in the app (without removed built-in items)
  techniques: Technique[];
  allEmotions: Emotion[];     // including removed ones (for history names)
  allTechniques: Technique[];
  hidden: Hidden;
  hideBuiltIn: (kind: 'emotion' | 'technique', id: string) => void;
  restoreBuiltIn: (kind: 'emotion' | 'technique', id: string) => void;
  restoreAllBuiltIn: () => void;
  visits: Visit[];
  flow: Flow;
  pressColor: (color: Color) => void;
  setFlowEmotions: (ids: string[]) => void;
  markEscalated: () => void;
  openTechnique: (techniqueId: string) => void;
  rateTechnique: (techniqueId: string, rating: Rating) => void;
  currentRating: (techniqueId: string) => Rating | undefined;
  clearHistory: () => void;
  markCalmed: (techniqueId: string) => void;
  saveEmotion: (e: Emotion) => void;
  deleteEmotion: (id: string) => void;
  saveTechnique: (t: Technique) => void;
  deleteTechnique: (id: string) => void;
}

const Ctx = createContext<AppState | null>(null);

const FLOW_KEY = 'ramzor.flow';
const EMPTY_FLOW: Flow = { visitId: null, emotionIds: [], escalated: false };

function loadFlow(): Flow {
  try {
    const raw = sessionStorage.getItem(FLOW_KEY);
    if (raw) return { ...EMPTY_FLOW, ...(JSON.parse(raw) as Partial<Flow>) };
  } catch { /* storage unavailable */ }
  return EMPTY_FLOW;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadAll);
  const [allEmotions, setEmotionsState] = useState<Emotion[]>(initial.emotions);
  const [allTechniques, setTechniquesState] = useState<Technique[]>(initial.techniques);
  const [hidden, setHiddenState] = useState<Hidden>(initial.hidden);

  // A removed built-in emotion takes its techniques' place with it: techniques
  // left with no visible emotion are not shown either.
  const emotions = useMemo(
    () => allEmotions.filter((e) => !(e.builtIn && hidden.emotions.includes(e.id))),
    [allEmotions, hidden],
  );
  const techniques = useMemo(() => {
    const visible = new Set(emotions.map((e) => e.id));
    return allTechniques
      .filter((t) => !(t.builtIn && hidden.techniques.includes(t.id)))
      .filter((t) => t.emotionIds.some((id) => visible.has(id)));
  }, [allTechniques, emotions, hidden]);
  const [visits, setVisitsState] = useState<Visit[]>(initial.visits);
  const [flow, setFlowState] = useState<Flow>(loadFlow);

  const setVisits = useCallback((fn: (v: Visit[]) => Visit[]) => {
    setVisitsState((prev) => {
      const next = fn(prev);
      writeJson(KEYS.visits, next);
      return next;
    });
  }, []);

  const setFlow = useCallback((fn: (f: Flow) => Flow) => {
    setFlowState((prev) => {
      const next = fn(prev);
      try { sessionStorage.setItem(FLOW_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const updateVisit = useCallback(
    (id: string | null, fn: (v: Visit) => Visit) => {
      if (!id) return;
      setVisits((list) => list.map((v) => (v.id === id ? fn(v) : v)));
    },
    [setVisits],
  );

  // Every press on the traffic light opens a new visit.
  const pressColor = useCallback(
    (color: Color) => {
      const visit: Visit = {
        id: newId('v'),
        startedAt: new Date().toISOString(),
        color,
        emotionIds: [],
        techniqueUses: [],
      };
      setVisits((list) => [...list, visit]);
      setFlow(() => ({ ...EMPTY_FLOW, visitId: visit.id }));
    },
    [setVisits, setFlow],
  );

  const setFlowEmotions = useCallback(
    (ids: string[]) => {
      setFlow((f) => ({ ...f, emotionIds: ids }));
      updateVisit(flow.visitId, (v) => ({ ...v, emotionIds: ids }));
    },
    [setFlow, updateVisit, flow.visitId],
  );

  const markEscalated = useCallback(() => {
    setFlow((f) => ({ ...f, escalated: true }));
    updateVisit(flow.visitId, (v) => ({ ...v, escalatedToOrange: true }));
  }, [setFlow, updateVisit, flow.visitId]);

  // Opening a technique adds a techniqueUse; rating updates that same use.
  const openTechnique = useCallback(
    (techniqueId: string) => {
      updateVisit(flow.visitId, (v) => ({
        ...v,
        techniqueUses: [...v.techniqueUses, { techniqueId, at: new Date().toISOString() }],
      }));
    },
    [updateVisit, flow.visitId],
  );

  const rateTechnique = useCallback(
    (techniqueId: string, rating: Rating) => {
      const at = new Date().toISOString();
      const current = visits.find((v) => v.id === flow.visitId);
      if (!current) {
        // Opened without going through the traffic light (e.g. a saved link):
        // still keep the rating, in a visit of the technique's colour.
        const tech = allTechniques.find((t) => t.id === techniqueId);
        const visit: Visit = {
          id: newId('v'),
          startedAt: at,
          color: tech?.color ?? 'yellow',
          emotionIds: [],
          techniqueUses: [{ techniqueId, rating, at }],
        };
        setVisits((list) => [...list, visit]);
        setFlow((f) => ({ ...f, visitId: visit.id }));
        return;
      }
      updateVisit(current.id, (v) => {
        const uses = [...v.techniqueUses];
        let idx = -1;
        for (let i = uses.length - 1; i >= 0; i--) {
          if (uses[i].techniqueId === techniqueId) { idx = i; break; }
        }
        if (idx === -1) uses.push({ techniqueId, rating, at });
        else uses[idx] = { ...uses[idx], rating };
        return { ...v, techniqueUses: uses };
      });
    },
    [visits, flow.visitId, allTechniques, setVisits, setFlow, updateVisit],
  );

  const currentRating = useCallback(
    (techniqueId: string) => {
      const v = visits.find((x) => x.id === flow.visitId);
      if (!v) return undefined;
      for (let i = v.techniqueUses.length - 1; i >= 0; i--) {
        if (v.techniqueUses[i].techniqueId === techniqueId) return v.techniqueUses[i].rating;
      }
      return undefined;
    },
    [visits, flow.visitId],
  );

  // "הצלחתי להירגע": the visit ends well, and we remember which technique helped.
  const markCalmed = useCallback(
    (techniqueId: string) => {
      const at = new Date().toISOString();
      const current = visits.find((v) => v.id === flow.visitId);
      if (!current) {
        const tech = allTechniques.find((t) => t.id === techniqueId);
        const visit: Visit = {
          id: newId('v'),
          startedAt: at,
          color: tech?.color ?? 'yellow',
          emotionIds: [],
          techniqueUses: [{ techniqueId, at }],
          calmedAt: at,
          calmedTechniqueId: techniqueId,
        };
        setVisits((list) => [...list, visit]);
        setFlow((f) => ({ ...f, visitId: visit.id }));
        return;
      }
      updateVisit(current.id, (v) => ({
        ...v,
        techniqueUses: v.techniqueUses.some((u) => u.techniqueId === techniqueId)
          ? v.techniqueUses
          : [...v.techniqueUses, { techniqueId, at }],
        calmedAt: at,
        calmedTechniqueId: techniqueId,
      }));
    },
    [visits, flow.visitId, allTechniques, setVisits, setFlow, updateVisit],
  );

  const clearHistory = useCallback(() => {
    setVisits(() => []);
    setFlow(() => EMPTY_FLOW);
  }, [setVisits, setFlow]);

  // ---- User content (built-in items can't be changed or deleted) ----
  const setEmotions = useCallback((fn: (l: Emotion[]) => Emotion[]) => {
    setEmotionsState((prev) => {
      const next = fn(prev);
      writeJson(KEYS.emotions, next);
      return next;
    });
  }, []);
  const setTechniques = useCallback((fn: (l: Technique[]) => Technique[]) => {
    setTechniquesState((prev) => {
      const next = fn(prev);
      writeJson(KEYS.techniques, next);
      return next;
    });
  }, []);

  const saveEmotion = useCallback(
    (e: Emotion) =>
      setEmotions((list) => {
        const item = { ...e, builtIn: false };
        const i = list.findIndex((x) => x.id === e.id);
        if (i === -1) return [...list, item];
        if (list[i].builtIn) return list;
        return list.map((x) => (x.id === e.id ? item : x));
      }),
    [setEmotions],
  );

  // Deleting an emotion unlinks it from the user's techniques; a user
  // technique left with no emotion at all is deleted with it.
  const deleteEmotion = useCallback(
    (id: string) => {
      setEmotions((list) => list.filter((x) => x.builtIn || x.id !== id));
      setTechniques((list) =>
        list
          .map((t) => (t.builtIn ? t : { ...t, emotionIds: t.emotionIds.filter((x) => x !== id) }))
          .filter((t) => t.builtIn || t.emotionIds.length > 0),
      );
      setFlow((f) => ({ ...f, emotionIds: f.emotionIds.filter((x) => x !== id) }));
    },
    [setEmotions, setTechniques, setFlow],
  );

  const saveTechnique = useCallback(
    (t: Technique) =>
      setTechniques((list) => {
        const item = { ...t, builtIn: false };
        const i = list.findIndex((x) => x.id === t.id);
        if (i === -1) return [...list, item];
        if (list[i].builtIn) return list;
        return list.map((x) => (x.id === t.id ? item : x));
      }),
    [setTechniques],
  );

  const deleteTechnique = useCallback(
    (id: string) => setTechniques((list) => list.filter((x) => x.builtIn || x.id !== id)),
    [setTechniques],
  );

  // Built-in items can't be deleted for good; "removing" one hides it, and it
  // can be restored at any time.
  const setHidden = useCallback((fn: (h: Hidden) => Hidden) => {
    setHiddenState((prev) => {
      const next = fn(prev);
      writeJson(KEYS.hidden, next);
      return next;
    });
  }, []);
  const hideBuiltIn = useCallback(
    (kind: 'emotion' | 'technique', id: string) => {
      setHidden((h) =>
        kind === 'emotion'
          ? { ...h, emotions: h.emotions.includes(id) ? h.emotions : [...h.emotions, id] }
          : { ...h, techniques: h.techniques.includes(id) ? h.techniques : [...h.techniques, id] },
      );
      if (kind === 'emotion') setFlow((f) => ({ ...f, emotionIds: f.emotionIds.filter((x) => x !== id) }));
    },
    [setHidden, setFlow],
  );
  const restoreBuiltIn = useCallback(
    (kind: 'emotion' | 'technique', id: string) =>
      setHidden((h) =>
        kind === 'emotion'
          ? { ...h, emotions: h.emotions.filter((x) => x !== id) }
          : { ...h, techniques: h.techniques.filter((x) => x !== id) },
      ),
    [setHidden],
  );
  const restoreAllBuiltIn = useCallback(() => setHidden(() => ({ emotions: [], techniques: [] })), [setHidden]);

  const value = useMemo(
    () => ({
      emotions, techniques, allEmotions, allTechniques, hidden, hideBuiltIn, restoreBuiltIn, restoreAllBuiltIn,
      visits, flow,
      pressColor, setFlowEmotions, markEscalated, openTechnique, rateTechnique, currentRating, clearHistory,
      markCalmed, saveEmotion, deleteEmotion, saveTechnique, deleteTechnique,
    }),
    [emotions, techniques, allEmotions, allTechniques, hidden, hideBuiltIn, restoreBuiltIn, restoreAllBuiltIn,
      visits, flow, pressColor, setFlowEmotions, markEscalated, openTechnique, rateTechnique,
      currentRating, clearHistory, markCalmed, saveEmotion, deleteEmotion, saveTechnique, deleteTechnique],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside AppProvider');
  return v;
}
