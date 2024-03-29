import { SyncHandler } from "./sync-handler";

// Strapi Typings
export type StrapiEventEntry = {
  id: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
  [key: string]: any;
};

export enum StrapiEventEnum {
  CREATE = "entry.create",
  UPDATE = "entry.update",
  PUBLISH = "entry.publish",
  UNPUBLISH = "entry.unpublish",
  DELETE = "entry.delete",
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
    targetKey: string;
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
