export interface OneOffConfig {
  EXPIRY_ONE_YEAR: number;
  RC_HOST: string;
  RC_API_KEY: string;
}

export interface RcSyncUser {
  email: string;
  level: string;
  subscriptionExpiry: number;
  userUuid: string;
}
