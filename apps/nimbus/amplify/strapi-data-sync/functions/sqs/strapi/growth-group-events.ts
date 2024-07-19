/**
 * Model definition for growth-group-events
 */
export interface IGrowthGroupEvents {
  id: number;
  name?: string;
  type?: EnumGrowthGroupEventsType;
  trigger?: EnumGrowthGroupEventsTrigger;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export enum EnumGrowthGroupEventsType {
  FACEBOOK = 'FACEBOOK',
  BING = 'BING',
  GOOGLE = 'GOOGLE',
  MIXPANEL = 'MIXPANEL',
}

export enum EnumGrowthGroupEventsTrigger {
  SIGNUP = 'SIGNUP',
  CREATED = 'CREATED',
  JOINED = 'JOINED',
  STARTED = 'STARTED',
}
