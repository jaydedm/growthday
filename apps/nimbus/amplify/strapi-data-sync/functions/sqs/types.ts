import type { Schema } from '../../../data/resource';
import { IDailyFires, IEntitlementCheck } from './strapi';
import { SyncHandler } from './sync-handler';

// Strapi Typings
export type StrapiEventEntry = {
  id: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
  [key: string]: any;
};

export enum StrapiEventEnum {
  CREATE = 'entry.create',
  UPDATE = 'entry.update',
  PUBLISH = 'entry.publish',
  UNPUBLISH = 'entry.unpublish',
  DELETE = 'entry.delete'
}

export type StrapiEventData = {
  event: StrapiEventEnum;
  entry: StrapiEventEntry;
  model: string;
  skipFetch?: boolean;
};

// Sync Handler Typings

export type HasOneRelationship = {
  [sourceKey: string]: {
    modelKey: string;
    handler: SyncHandler;
  };
};

export type HasManyRelationship = {
  [sourceKey: string]: {
    modelKey: string;
    handler: SyncHandler;
  };
};

export type ManyToManyRelationship = {
  [sourceKey: string]: {
    modelKey: string;
    targetKey: string;
    relationName: string;
    handler: SyncHandler;
  };
};

export type Relationships = {
  hasOne?: HasOneRelationship;
  hasMany?: HasManyRelationship;
  manyToMany?: ManyToManyRelationship;
};

export type AppSyncModel = {
  name: keyof Schema;
  primaryKey: string;
  primaryKeyType?: string;
  selectionSet?: string[];
};

// Schema Types

export type AssetType = Schema['Asset']['type']['assetType'];
export type EntityImageType = NonNullable<
  NonNullable<Schema['Entity']['type']['images']>[0]
>['imageType'];
export type EntityType = Schema['Entity']['type']['entityType'];
export type EntityVisibility = Schema['Entity']['type']['visibility'];
export type EntityLiveState = Schema['Entity']['type']['liveState'];
export type CreateAssetInput = Schema['Asset']['createType'];
export type CreateEntityInput = Schema['Entity']['createType'];
export type EntityImageInput = NonNullable<
  NonNullable<CreateEntityInput['images']>[0]
>;
export type EntityShareContentInput = NonNullable<
  CreateEntityInput['shareContent']
>;
export type CreateEntityRelationsInput =
  Schema['EntityRelations']['createType'];

export type CreateChatRoomInput = Schema['ChatRoom']['createType'];

export type CreateProductInput = Schema['Product']['createType'];
export type CreateOfferingInput = Schema['Offering']['createType'];
export type CreateOfferingProductInput =
  Schema['OfferingProduct']['createType'];
export type CreateOfferingStackInput = Schema['OfferingStack']['createType'];
export type CreateOfferingStackUpsellInput =
  Schema['OfferingStackUpsell']['createType'];
export type CreateCampaignInput = Schema['Campaign']['createType'];

export type CreateDashboardCardInput = Schema['DashboardCard']['createType'];

export type CreateDashboardItemCardInput =
  Schema['DashboardCardItem']['createType'];

export type DailyFireEntry = IDailyFires & {
  entitlement?: IEntitlementCheck;
};
