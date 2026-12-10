export type Color = 'green' | 'yellow' | 'orange' | 'red';
export type TechColor = 'yellow' | 'orange';

export interface Emotion {
  id: string;
  name: string;
  emoji: string;
  positiveRole: string;
  dysfunctional: string;
  builtIn: boolean;
}

export interface Technique {
  id: string;
  name: string;
  emotionIds: string[];
  color: TechColor;
  instructions: string;
  builtIn: boolean;
}

export interface TechniqueUse {
  techniqueId: string;
  rating?: 1 | 2 | 3 | 4 | 5;
  at: string;
}

export interface Visit {
  id: string;
  startedAt: string;
  color: Color;
  emotionIds: string[];
  escalatedToOrange?: boolean;
  techniqueUses: TechniqueUse[];
  calmedAt?: string;            // pressed "הצלחתי להירגע"
  calmedTechniqueId?: string;   // the technique that helped

}
