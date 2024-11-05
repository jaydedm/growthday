/**
 * Model definition for Product
 */
export interface IProduct {
  id: number;
  readableTitle: string;
  title: string;
  frequency?: EnumProductFrequency;
  stripePriceId: string;
  stripeProductId: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export enum EnumProductFrequency {
  MONTH = 'MONTH',
  YEAR = 'YEAR',
  ONE_TIME = 'ONE_TIME'
}
