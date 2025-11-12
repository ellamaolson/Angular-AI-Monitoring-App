export interface PredictionExplanation {
  feature: string;
  contribution: number;
}

export interface PredictionInputFeatures {
  [key: string]: number | string;
}

export interface SensitiveAttributes {
  [key: string]: string | number | boolean;
}

export interface Prediction {
  id: string;
  modelId: string;
  timestamp: string;
  inputSummary: string;
  latencyMs: number;
  decision: string;
  score: number;
  sensitiveAttributes: SensitiveAttributes;
  inputFeatures: PredictionInputFeatures;
  explanations: PredictionExplanation[];
}
