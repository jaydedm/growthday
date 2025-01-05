export enum LifeScoreType {
  DAILY = 'DAILY',
  // on iOS and web
  MONTHLY = 'MONTHLY',
  // on Android, the same as `MONTHLY` in web or iOS
  WHOLE_LIFE = 'WHOLE_LIFE'
}

export type LifeScoreEvent = {
  average_score_percentage: number | null;
  score_map: LifeScoreMap;
  score_type: LifeScoreType;
};

/**
 * Life scores on input from FE events
 */
export type LifeScoreMap = {
  clarity?: number | null;
  courage?: number | null;
  energy?: number | null;
  influence: number | null;
  mood: number | null;
  movement: number | null;
  necessity: number | null;
  nutrition: number | null;
  productivity: number | null;
  sleep: number | null;
};

/**
 * Life scores as stored in `USER` dataset.
 */
export type LifeScoreProps = {
  averageScore?: number | null;
  clarityScore?: number | null;
  courageScore?: number | null;
  energyScore?: number | null;
  influenceScore?: number | null;
  moodScore?: number | null;
  movementScore?: number | null;
  necessityScore?: number | null;
  nutritionScore?: number | null;
  productivityScore?: number | null;
  sleepScore?: number | null;
};
