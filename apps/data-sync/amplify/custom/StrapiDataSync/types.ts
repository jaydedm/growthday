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
};
