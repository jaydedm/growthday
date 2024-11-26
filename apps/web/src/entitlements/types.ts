import { EntityType } from '@/__generated__/API';
import type { Schema } from '@/schema';
import { SelectionSet } from 'aws-amplify/api';

export type WebUpsellOfferingMappingConfig = {
  default?: string;
  feature?: {
    'ai-brendon'?: string;
  };
  entity?: Record<string, string>;
  entityType?: {
    course?: string;
    event?: string;
    challenge?: string;
    dailyfire?: string;
    'featured-video'?: string;
    replay?: string;
  };
  entitlement?: Record<string, string>;
};

export type UpsellOfferingOptions = {
  requiredEntitlements?: string[] | null;
  entityId?: string | null;
  entityType?: EntityType;
  feature?: keyof NonNullable<WebUpsellOfferingMappingConfig['feature']>;
};

export const getOfferingSelectionSet = [
  'id',
  'readableTitle',
  'image.url',
  'image.width',
  'image.height',
  'image.cdnId',
  'media.locator',
  'media.title',
  'media.assetType',
  'heading',
  'description',
  'cta',
  'products.product.id',
  'products.product.title',
  'products.product.frequency',
  'products.product.stripePriceId',
  'products.product.subscriptionGroup',
  'products.product.subscriptionGroupOrder',
  'overrides.skipCreditCard'
] as const;

export type Offering = SelectionSet<
  Schema['Offering']['type'],
  typeof getOfferingSelectionSet
>;
