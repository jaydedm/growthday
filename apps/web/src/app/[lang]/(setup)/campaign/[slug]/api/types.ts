import type { Schema } from '@/schema';
import { OverridePathToArray } from '@/types';
import { SelectionSet } from 'aws-amplify/data';

export const getCampaignSelectionSet = [
  'title',
  'isDefault',

  // Offer Stack
  'offeringStack.id',
  'offeringStack.title',

  // Main Offering
  'offeringStack.offering.id',
  'offeringStack.offering.title',
  'offeringStack.offering.image.url',
  'offeringStack.offering.image.width',
  'offeringStack.offering.image.height',
  'offeringStack.offering.image.cdnId',
  'offeringStack.offering.description',
  'offeringStack.offering.cta',
  'offeringStack.offering.products.product.title',
  'offeringStack.offering.products.product.frequency',
  'offeringStack.offering.products.product.stripePriceId',
  'offeringStack.offering.products.product.stripeProductId',
  'offeringStack.offering.features.title',
  'offeringStack.offering.features.icon',
  'offeringStack.offering.overrides.skipCreditCard',
  'offeringStack.offering.overrides.trialDuration',
  'offeringStack.offering.overrides.trialFrequency',

  // Order Bump
  'offeringStack.orderBump.id',
  'offeringStack.orderBump.title',
  'offeringStack.orderBump.image.url',
  'offeringStack.orderBump.image.width',
  'offeringStack.orderBump.image.height',
  'offeringStack.orderBump.image.cdnId',
  'offeringStack.orderBump.description',
  'offeringStack.orderBump.cta',
  'offeringStack.orderBump.products.product.title',
  'offeringStack.orderBump.products.product.frequency',
  'offeringStack.orderBump.products.product.stripePriceId',
  'offeringStack.orderBump.products.product.stripeProductId',
  'offeringStack.orderBump.features.title',
  'offeringStack.orderBump.features.icon',
  'offeringStack.orderBump.overrides.skipCreditCard',
  'offeringStack.orderBump.overrides.trialDuration',
  'offeringStack.orderBump.overrides.trialFrequency'
] as const;

type CampaignSelectedSet = SelectionSet<
  Schema['Campaign']['type'],
  typeof getCampaignSelectionSet
>;

export type Campaign = OverridePathToArray<
  CampaignSelectedSet,
  'offeringStack.offering.features' | 'offeringStack.orderBump.features'
>;

export type OfferingStack = OverridePathToArray<
  CampaignSelectedSet['offeringStack'],
  'offering.features' | 'orderBump.features'
>;

export type Offering = OverridePathToArray<
  CampaignSelectedSet['offeringStack']['offering'],
  'features'
>;

export type OfferingStackUpsell = {
  offering: Offering;
  upsellYes?: OfferingStackUpsell | null;
  upsellNo?: OfferingStackUpsell | null;
};
