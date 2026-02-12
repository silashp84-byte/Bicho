
export interface DrawResult {
  id: string;
  drawName: string; // PTM, PT, PTV, PTN, Coruja, Federal
  date: string;
  prizes: string[]; // List of 5 to 7 numbers (thousands)
  animalNames: string[];
}

export interface Suggestion {
  type: 'Milhar' | 'Centena' | 'Dezena' | 'Grupo';
  value: string;
  animal?: string;
  reasoning: string;
}

export interface WeeklyAnalysis {
  mostFrequentAnimals: { name: string; count: number }[];
  latelyMissingAnimals: string[];
  trendScore: number;
  summary: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}
