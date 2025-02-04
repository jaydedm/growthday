export interface BadgesConfig {
  RUDDER_HOST: string;
  RUDDER_RC_KEY: string;
}

export interface UserWithIds {
  userId?: string | null;
  userUuid: string;
}
