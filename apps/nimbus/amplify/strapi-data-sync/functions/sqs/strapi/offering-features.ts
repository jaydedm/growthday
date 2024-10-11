/**
 * Model definition for offering-features
 */
export interface IOfferingFeatures {
  id: number;
  title: string;
  icon?: EnumOfferingFeaturesIcon;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export enum EnumOfferingFeaturesIcon {
  CHECK = 'CHECK',
  CHECK_CIRCLE = 'CHECK_CIRCLE',
  ADD = 'ADD',
  ADD_CIRCLE = 'ADD_CIRCLE',
  MINUS = 'MINUS',
  MINUS_CIRCLE = 'MINUS_CIRCLE',
}
