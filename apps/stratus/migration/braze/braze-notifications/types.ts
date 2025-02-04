export interface BrazeConfig {
  BRAZE_HOST: string;
  BRAZE_API_KEY: string;
  CAMPAIGN_ID: string;
}

export interface UserWithIds {
  userId: string;
  userUuid: string;
}
