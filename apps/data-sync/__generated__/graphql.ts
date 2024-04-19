export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  AWSDate: { input: any; output: any; }
  AWSDateTime: { input: any; output: any; }
  AWSEmail: { input: any; output: any; }
  AWSIPAddress: { input: any; output: any; }
  AWSJSON: { input: any; output: any; }
  AWSPhone: { input: any; output: any; }
  AWSTime: { input: any; output: any; }
  AWSTimestamp: { input: any; output: any; }
  AWSURL: { input: any; output: any; }
  BigInt: { input: any; output: any; }
  Double: { input: any; output: any; }
};

export type Asset = {
  __typename?: 'Asset';
  _deleted?: Maybe<Scalars['Boolean']['output']>;
  _lastChangedAt: Scalars['AWSTimestamp']['output'];
  _version: Scalars['Int']['output'];
  assetType: AssetType;
  createdAt: Scalars['AWSDateTime']['output'];
  entityId: Scalars['ID']['output'];
  id: Scalars['ID']['output'];
  locator: Scalars['String']['output'];
  title?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['AWSDateTime']['output'];
};

export enum AssetType {
  AUDIO_URL = 'AUDIO_URL',
  PDF_URL = 'PDF_URL',
  VIDEO_URL = 'VIDEO_URL',
  VIMEO_ID = 'VIMEO_ID',
  WISTIA_ID = 'WISTIA_ID',
  YOUTUBE_ID = 'YOUTUBE_ID'
}

export type Comment = {
  __typename?: 'Comment';
  _deleted?: Maybe<Scalars['Boolean']['output']>;
  _lastChangedAt: Scalars['AWSTimestamp']['output'];
  _version: Scalars['Int']['output'];
  author?: Maybe<UserProfile>;
  commentRepliesId?: Maybe<Scalars['ID']['output']>;
  commentVisibility: CommentVisibility;
  content: Scalars['String']['output'];
  createdAt: Scalars['AWSDateTime']['output'];
  entity?: Maybe<Entity>;
  entityId?: Maybe<Scalars['ID']['output']>;
  id: Scalars['ID']['output'];
  owner?: Maybe<Scalars['String']['output']>;
  replies?: Maybe<ModelCommentConnection>;
  updatedAt: Scalars['AWSDateTime']['output'];
};


export type CommentRepliesArgs = {
  filter?: InputMaybe<ModelCommentFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export enum CommentVisibility {
  HIDDEN = 'HIDDEN',
  VISIBLE = 'VISIBLE'
}

export type ContentTag = {
  __typename?: 'ContentTag';
  _deleted?: Maybe<Scalars['Boolean']['output']>;
  _lastChangedAt: Scalars['AWSTimestamp']['output'];
  _version: Scalars['Int']['output'];
  createdAt: Scalars['AWSDateTime']['output'];
  entities?: Maybe<ModelEntityContentTagConnection>;
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  updatedAt: Scalars['AWSDateTime']['output'];
};


export type ContentTagEntitiesArgs = {
  filter?: InputMaybe<ModelEntityContentTagFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type CreateAssetInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  assetType: AssetType;
  entityId: Scalars['ID']['input'];
  id?: InputMaybe<Scalars['ID']['input']>;
  locator: Scalars['String']['input'];
  title?: InputMaybe<Scalars['String']['input']>;
};

export type CreateCommentInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  commentRepliesId?: InputMaybe<Scalars['ID']['input']>;
  commentVisibility: CommentVisibility;
  content: Scalars['String']['input'];
  entityId?: InputMaybe<Scalars['ID']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  owner?: InputMaybe<Scalars['String']['input']>;
};

export type CreateContentTagInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  name: Scalars['String']['input'];
};

export type CreateEntityContentTagInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  contentTagId: Scalars['ID']['input'];
  entityId: Scalars['ID']['input'];
  id?: InputMaybe<Scalars['ID']['input']>;
};

export type CreateEntityInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  entityChildrenId?: InputMaybe<Scalars['ID']['input']>;
  entityParentId?: InputMaybe<Scalars['ID']['input']>;
  entityShareContentId?: InputMaybe<Scalars['ID']['input']>;
  entityType: EntityType;
  entityVisibility: EntityVisibility;
  id?: InputMaybe<Scalars['ID']['input']>;
  publishAt?: InputMaybe<Scalars['AWSDate']['input']>;
  slugId: Scalars['String']['input'];
  title: Scalars['String']['input'];
  validUntil?: InputMaybe<Scalars['AWSDate']['input']>;
};

export type CreateImageInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  entityImagesId?: InputMaybe<Scalars['ID']['input']>;
  height?: InputMaybe<Scalars['Int']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  imageType: ImageType;
  shareImagesId?: InputMaybe<Scalars['ID']['input']>;
  url: Scalars['AWSURL']['input'];
  width?: InputMaybe<Scalars['Int']['input']>;
};

export type CreateNoteInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  content: Scalars['String']['input'];
  entityId?: InputMaybe<Scalars['ID']['input']>;
  entityPosition?: InputMaybe<Scalars['Int']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  owner?: InputMaybe<Scalars['String']['input']>;
  parentReferenceId?: InputMaybe<Scalars['ID']['input']>;
  pinned?: InputMaybe<Scalars['Boolean']['input']>;
};

export type CreateRecentPlayedInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  entityId: Scalars['ID']['input'];
  lastPlayedAt: Scalars['AWSDateTime']['input'];
  owner: Scalars['String']['input'];
  playbackPercentage?: InputMaybe<Scalars['Float']['input']>;
  recentPlayedChildrenRecentPlayedEntityId: Scalars['ID']['input'];
  recentPlayedChildrenRecentPlayedOwner: Scalars['String']['input'];
};

export type CreateShareInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  description: Scalars['String']['input'];
  id?: InputMaybe<Scalars['ID']['input']>;
  title: Scalars['String']['input'];
};

export type CreateUserProfileInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  displayName: Scalars['String']['input'];
  owner: Scalars['String']['input'];
  profilePic?: InputMaybe<Scalars['AWSURL']['input']>;
  socialMediaLinks?: InputMaybe<SocialMediaLinksInput>;
};

export type DeleteAssetInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  id: Scalars['ID']['input'];
};

export type DeleteCommentInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  id: Scalars['ID']['input'];
};

export type DeleteContentTagInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  id: Scalars['ID']['input'];
};

export type DeleteEntityContentTagInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  id: Scalars['ID']['input'];
};

export type DeleteEntityInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  id: Scalars['ID']['input'];
};

export type DeleteImageInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  id: Scalars['ID']['input'];
};

export type DeleteNoteInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  id: Scalars['ID']['input'];
};

export type DeleteRecentPlayedInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  entityId: Scalars['ID']['input'];
  owner: Scalars['String']['input'];
};

export type DeleteShareInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  id: Scalars['ID']['input'];
};

export type DeleteUserProfileInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  owner: Scalars['String']['input'];
};

export type Entity = {
  __typename?: 'Entity';
  _deleted?: Maybe<Scalars['Boolean']['output']>;
  _lastChangedAt: Scalars['AWSTimestamp']['output'];
  _version: Scalars['Int']['output'];
  children?: Maybe<ModelEntityConnection>;
  createdAt: Scalars['AWSDateTime']['output'];
  description?: Maybe<Scalars['String']['output']>;
  entityChildrenId?: Maybe<Scalars['ID']['output']>;
  entityParentId?: Maybe<Scalars['ID']['output']>;
  entityShareContentId?: Maybe<Scalars['ID']['output']>;
  entityType: EntityType;
  entityVisibility: EntityVisibility;
  id: Scalars['ID']['output'];
  images?: Maybe<ModelImageConnection>;
  parent?: Maybe<ModelEntityConnection>;
  playbackContents?: Maybe<ModelAssetConnection>;
  publishAt?: Maybe<Scalars['AWSDate']['output']>;
  shareContent?: Maybe<Share>;
  slugId: Scalars['String']['output'];
  tags?: Maybe<ModelEntityContentTagConnection>;
  title: Scalars['String']['output'];
  updatedAt: Scalars['AWSDateTime']['output'];
  validUntil?: Maybe<Scalars['AWSDate']['output']>;
};


export type EntityChildrenArgs = {
  filter?: InputMaybe<ModelEntityFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type EntityImagesArgs = {
  filter?: InputMaybe<ModelImageFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type EntityParentArgs = {
  filter?: InputMaybe<ModelEntityFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type EntityPlaybackContentsArgs = {
  filter?: InputMaybe<ModelAssetFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type EntityTagsArgs = {
  filter?: InputMaybe<ModelEntityContentTagFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type EntityContentTag = {
  __typename?: 'EntityContentTag';
  _deleted?: Maybe<Scalars['Boolean']['output']>;
  _lastChangedAt: Scalars['AWSTimestamp']['output'];
  _version: Scalars['Int']['output'];
  contentTag: ContentTag;
  contentTagId: Scalars['ID']['output'];
  createdAt: Scalars['AWSDateTime']['output'];
  entity: Entity;
  entityId: Scalars['ID']['output'];
  id: Scalars['ID']['output'];
  updatedAt: Scalars['AWSDateTime']['output'];
};

export enum EntityType {
  COURSE = 'COURSE',
  COURSE_CHAPTER = 'COURSE_CHAPTER',
  COURSE_LESSON = 'COURSE_LESSON',
  DAILYFIRE = 'DAILYFIRE',
  FEATURED_VIDEO = 'FEATURED_VIDEO',
  REPLAY = 'REPLAY'
}

export enum EntityVisibility {
  PRIVATE = 'PRIVATE',
  PUBLIC = 'PUBLIC',
  UNLISTED = 'UNLISTED'
}

export type Image = {
  __typename?: 'Image';
  _deleted?: Maybe<Scalars['Boolean']['output']>;
  _lastChangedAt: Scalars['AWSTimestamp']['output'];
  _version: Scalars['Int']['output'];
  createdAt: Scalars['AWSDateTime']['output'];
  entityImagesId?: Maybe<Scalars['ID']['output']>;
  height?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  imageType: ImageType;
  shareImagesId?: Maybe<Scalars['ID']['output']>;
  updatedAt: Scalars['AWSDateTime']['output'];
  url: Scalars['AWSURL']['output'];
  width?: Maybe<Scalars['Int']['output']>;
};

export enum ImageType {
  BACKGROUND = 'BACKGROUND',
  BANNER = 'BANNER',
  LANDSCAPE = 'LANDSCAPE',
  PORTRAIT = 'PORTRAIT',
  THUMBNAIL = 'THUMBNAIL',
  TITLE = 'TITLE'
}

export type ModelAssetConditionInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelAssetConditionInput>>>;
  assetType?: InputMaybe<ModelAssetTypeInput>;
  entityId?: InputMaybe<ModelIdInput>;
  locator?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelAssetConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelAssetConditionInput>>>;
  title?: InputMaybe<ModelStringInput>;
};

export type ModelAssetConnection = {
  __typename?: 'ModelAssetConnection';
  items: Array<Maybe<Asset>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  startedAt?: Maybe<Scalars['AWSTimestamp']['output']>;
};

export type ModelAssetFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelAssetFilterInput>>>;
  assetType?: InputMaybe<ModelAssetTypeInput>;
  entityId?: InputMaybe<ModelIdInput>;
  locator?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelAssetFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelAssetFilterInput>>>;
  title?: InputMaybe<ModelStringInput>;
};

export type ModelAssetTypeInput = {
  eq?: InputMaybe<AssetType>;
  ne?: InputMaybe<AssetType>;
};

export enum ModelAttributeTypes {
  NULL = '_null',
  BINARY = 'binary',
  BINARY_SET = 'binarySet',
  BOOL = 'bool',
  LIST = 'list',
  MAP = 'map',
  NUMBER = 'number',
  NUMBER_SET = 'numberSet',
  STRING = 'string',
  STRING_SET = 'stringSet'
}

export type ModelBooleanInput = {
  attributeExists?: InputMaybe<Scalars['Boolean']['input']>;
  attributeType?: InputMaybe<ModelAttributeTypes>;
  eq?: InputMaybe<Scalars['Boolean']['input']>;
  ne?: InputMaybe<Scalars['Boolean']['input']>;
};

export type ModelCommentConditionInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelCommentConditionInput>>>;
  commentRepliesId?: InputMaybe<ModelIdInput>;
  commentVisibility?: InputMaybe<ModelCommentVisibilityInput>;
  content?: InputMaybe<ModelStringInput>;
  entityId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelCommentConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelCommentConditionInput>>>;
  owner?: InputMaybe<ModelStringInput>;
};

export type ModelCommentConnection = {
  __typename?: 'ModelCommentConnection';
  items: Array<Maybe<Comment>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  startedAt?: Maybe<Scalars['AWSTimestamp']['output']>;
};

export type ModelCommentFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelCommentFilterInput>>>;
  commentRepliesId?: InputMaybe<ModelIdInput>;
  commentVisibility?: InputMaybe<ModelCommentVisibilityInput>;
  content?: InputMaybe<ModelStringInput>;
  entityId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelCommentFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelCommentFilterInput>>>;
  owner?: InputMaybe<ModelStringInput>;
};

export type ModelCommentVisibilityInput = {
  eq?: InputMaybe<CommentVisibility>;
  ne?: InputMaybe<CommentVisibility>;
};

export type ModelContentTagConditionInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelContentTagConditionInput>>>;
  name?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelContentTagConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelContentTagConditionInput>>>;
};

export type ModelContentTagConnection = {
  __typename?: 'ModelContentTagConnection';
  items: Array<Maybe<ContentTag>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  startedAt?: Maybe<Scalars['AWSTimestamp']['output']>;
};

export type ModelContentTagFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelContentTagFilterInput>>>;
  name?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelContentTagFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelContentTagFilterInput>>>;
};

export type ModelEntityConditionInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelEntityConditionInput>>>;
  description?: InputMaybe<ModelStringInput>;
  entityChildrenId?: InputMaybe<ModelIdInput>;
  entityParentId?: InputMaybe<ModelIdInput>;
  entityShareContentId?: InputMaybe<ModelIdInput>;
  entityType?: InputMaybe<ModelEntityTypeInput>;
  entityVisibility?: InputMaybe<ModelEntityVisibilityInput>;
  not?: InputMaybe<ModelEntityConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelEntityConditionInput>>>;
  publishAt?: InputMaybe<ModelStringInput>;
  slugId?: InputMaybe<ModelStringInput>;
  title?: InputMaybe<ModelStringInput>;
  validUntil?: InputMaybe<ModelStringInput>;
};

export type ModelEntityConnection = {
  __typename?: 'ModelEntityConnection';
  items: Array<Maybe<Entity>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  startedAt?: Maybe<Scalars['AWSTimestamp']['output']>;
};

export type ModelEntityContentTagConditionInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelEntityContentTagConditionInput>>>;
  contentTagId?: InputMaybe<ModelIdInput>;
  entityId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelEntityContentTagConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelEntityContentTagConditionInput>>>;
};

export type ModelEntityContentTagConnection = {
  __typename?: 'ModelEntityContentTagConnection';
  items: Array<Maybe<EntityContentTag>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  startedAt?: Maybe<Scalars['AWSTimestamp']['output']>;
};

export type ModelEntityContentTagFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelEntityContentTagFilterInput>>>;
  contentTagId?: InputMaybe<ModelIdInput>;
  entityId?: InputMaybe<ModelIdInput>;
  id?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelEntityContentTagFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelEntityContentTagFilterInput>>>;
};

export type ModelEntityFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelEntityFilterInput>>>;
  description?: InputMaybe<ModelStringInput>;
  entityChildrenId?: InputMaybe<ModelIdInput>;
  entityParentId?: InputMaybe<ModelIdInput>;
  entityShareContentId?: InputMaybe<ModelIdInput>;
  entityType?: InputMaybe<ModelEntityTypeInput>;
  entityVisibility?: InputMaybe<ModelEntityVisibilityInput>;
  id?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelEntityFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelEntityFilterInput>>>;
  publishAt?: InputMaybe<ModelStringInput>;
  slugId?: InputMaybe<ModelStringInput>;
  title?: InputMaybe<ModelStringInput>;
  validUntil?: InputMaybe<ModelStringInput>;
};

export type ModelEntityTypeInput = {
  eq?: InputMaybe<EntityType>;
  ne?: InputMaybe<EntityType>;
};

export type ModelEntityVisibilityInput = {
  eq?: InputMaybe<EntityVisibility>;
  ne?: InputMaybe<EntityVisibility>;
};

export type ModelFloatInput = {
  attributeExists?: InputMaybe<Scalars['Boolean']['input']>;
  attributeType?: InputMaybe<ModelAttributeTypes>;
  between?: InputMaybe<Array<InputMaybe<Scalars['Float']['input']>>>;
  eq?: InputMaybe<Scalars['Float']['input']>;
  ge?: InputMaybe<Scalars['Float']['input']>;
  gt?: InputMaybe<Scalars['Float']['input']>;
  le?: InputMaybe<Scalars['Float']['input']>;
  lt?: InputMaybe<Scalars['Float']['input']>;
  ne?: InputMaybe<Scalars['Float']['input']>;
};

export type ModelIdInput = {
  attributeExists?: InputMaybe<Scalars['Boolean']['input']>;
  attributeType?: InputMaybe<ModelAttributeTypes>;
  beginsWith?: InputMaybe<Scalars['ID']['input']>;
  between?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  contains?: InputMaybe<Scalars['ID']['input']>;
  eq?: InputMaybe<Scalars['ID']['input']>;
  ge?: InputMaybe<Scalars['ID']['input']>;
  gt?: InputMaybe<Scalars['ID']['input']>;
  le?: InputMaybe<Scalars['ID']['input']>;
  lt?: InputMaybe<Scalars['ID']['input']>;
  ne?: InputMaybe<Scalars['ID']['input']>;
  notContains?: InputMaybe<Scalars['ID']['input']>;
  size?: InputMaybe<ModelSizeInput>;
};

export type ModelIdKeyConditionInput = {
  beginsWith?: InputMaybe<Scalars['ID']['input']>;
  between?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  eq?: InputMaybe<Scalars['ID']['input']>;
  ge?: InputMaybe<Scalars['ID']['input']>;
  gt?: InputMaybe<Scalars['ID']['input']>;
  le?: InputMaybe<Scalars['ID']['input']>;
  lt?: InputMaybe<Scalars['ID']['input']>;
};

export type ModelImageConditionInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelImageConditionInput>>>;
  entityImagesId?: InputMaybe<ModelIdInput>;
  height?: InputMaybe<ModelIntInput>;
  imageType?: InputMaybe<ModelImageTypeInput>;
  not?: InputMaybe<ModelImageConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelImageConditionInput>>>;
  shareImagesId?: InputMaybe<ModelIdInput>;
  url?: InputMaybe<ModelStringInput>;
  width?: InputMaybe<ModelIntInput>;
};

export type ModelImageConnection = {
  __typename?: 'ModelImageConnection';
  items: Array<Maybe<Image>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  startedAt?: Maybe<Scalars['AWSTimestamp']['output']>;
};

export type ModelImageFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelImageFilterInput>>>;
  entityImagesId?: InputMaybe<ModelIdInput>;
  height?: InputMaybe<ModelIntInput>;
  imageType?: InputMaybe<ModelImageTypeInput>;
  not?: InputMaybe<ModelImageFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelImageFilterInput>>>;
  shareImagesId?: InputMaybe<ModelIdInput>;
  url?: InputMaybe<ModelStringInput>;
  width?: InputMaybe<ModelIntInput>;
};

export type ModelImageTypeInput = {
  eq?: InputMaybe<ImageType>;
  ne?: InputMaybe<ImageType>;
};

export type ModelIntInput = {
  attributeExists?: InputMaybe<Scalars['Boolean']['input']>;
  attributeType?: InputMaybe<ModelAttributeTypes>;
  between?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  eq?: InputMaybe<Scalars['Int']['input']>;
  ge?: InputMaybe<Scalars['Int']['input']>;
  gt?: InputMaybe<Scalars['Int']['input']>;
  le?: InputMaybe<Scalars['Int']['input']>;
  lt?: InputMaybe<Scalars['Int']['input']>;
  ne?: InputMaybe<Scalars['Int']['input']>;
};

export type ModelNoteConditionInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelNoteConditionInput>>>;
  content?: InputMaybe<ModelStringInput>;
  entityId?: InputMaybe<ModelIdInput>;
  entityPosition?: InputMaybe<ModelIntInput>;
  not?: InputMaybe<ModelNoteConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelNoteConditionInput>>>;
  owner?: InputMaybe<ModelStringInput>;
  parentReferenceId?: InputMaybe<ModelIdInput>;
  pinned?: InputMaybe<ModelBooleanInput>;
};

export type ModelNoteConnection = {
  __typename?: 'ModelNoteConnection';
  items: Array<Maybe<Note>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  startedAt?: Maybe<Scalars['AWSTimestamp']['output']>;
};

export type ModelNoteFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelNoteFilterInput>>>;
  content?: InputMaybe<ModelStringInput>;
  entityId?: InputMaybe<ModelIdInput>;
  entityPosition?: InputMaybe<ModelIntInput>;
  not?: InputMaybe<ModelNoteFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelNoteFilterInput>>>;
  owner?: InputMaybe<ModelStringInput>;
  parentReferenceId?: InputMaybe<ModelIdInput>;
  pinned?: InputMaybe<ModelBooleanInput>;
};

export type ModelPlaybackMediaInput = {
  assetType?: InputMaybe<AssetType>;
  locator?: InputMaybe<Scalars['String']['input']>;
};

export type ModelRecentPlayedConditionInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelRecentPlayedConditionInput>>>;
  lastPlayedAt?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelRecentPlayedConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelRecentPlayedConditionInput>>>;
  playbackPercentage?: InputMaybe<ModelFloatInput>;
  recentPlayedChildrenRecentPlayedEntityId?: InputMaybe<ModelIdInput>;
  recentPlayedChildrenRecentPlayedOwner?: InputMaybe<ModelStringInput>;
};

export type ModelRecentPlayedConnection = {
  __typename?: 'ModelRecentPlayedConnection';
  items: Array<Maybe<RecentPlayed>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  startedAt?: Maybe<Scalars['AWSTimestamp']['output']>;
};

export type ModelRecentPlayedFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelRecentPlayedFilterInput>>>;
  entityId?: InputMaybe<ModelIdInput>;
  lastPlayedAt?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelRecentPlayedFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelRecentPlayedFilterInput>>>;
  owner?: InputMaybe<ModelStringInput>;
  playbackPercentage?: InputMaybe<ModelFloatInput>;
  recentPlayedChildrenRecentPlayedEntityId?: InputMaybe<ModelIdInput>;
  recentPlayedChildrenRecentPlayedOwner?: InputMaybe<ModelStringInput>;
};

export type ModelShareConditionInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelShareConditionInput>>>;
  description?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelShareConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelShareConditionInput>>>;
  title?: InputMaybe<ModelStringInput>;
};

export type ModelShareConnection = {
  __typename?: 'ModelShareConnection';
  items: Array<Maybe<Share>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  startedAt?: Maybe<Scalars['AWSTimestamp']['output']>;
};

export type ModelShareFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelShareFilterInput>>>;
  description?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelShareFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelShareFilterInput>>>;
  title?: InputMaybe<ModelStringInput>;
};

export type ModelSizeInput = {
  between?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  eq?: InputMaybe<Scalars['Int']['input']>;
  ge?: InputMaybe<Scalars['Int']['input']>;
  gt?: InputMaybe<Scalars['Int']['input']>;
  le?: InputMaybe<Scalars['Int']['input']>;
  lt?: InputMaybe<Scalars['Int']['input']>;
  ne?: InputMaybe<Scalars['Int']['input']>;
};

export enum ModelSortDirection {
  ASC = 'ASC',
  DESC = 'DESC'
}

export type ModelStringInput = {
  attributeExists?: InputMaybe<Scalars['Boolean']['input']>;
  attributeType?: InputMaybe<ModelAttributeTypes>;
  beginsWith?: InputMaybe<Scalars['String']['input']>;
  between?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  contains?: InputMaybe<Scalars['String']['input']>;
  eq?: InputMaybe<Scalars['String']['input']>;
  ge?: InputMaybe<Scalars['String']['input']>;
  gt?: InputMaybe<Scalars['String']['input']>;
  le?: InputMaybe<Scalars['String']['input']>;
  lt?: InputMaybe<Scalars['String']['input']>;
  ne?: InputMaybe<Scalars['String']['input']>;
  notContains?: InputMaybe<Scalars['String']['input']>;
  size?: InputMaybe<ModelSizeInput>;
};

export type ModelStringKeyConditionInput = {
  beginsWith?: InputMaybe<Scalars['String']['input']>;
  between?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  eq?: InputMaybe<Scalars['String']['input']>;
  ge?: InputMaybe<Scalars['String']['input']>;
  gt?: InputMaybe<Scalars['String']['input']>;
  le?: InputMaybe<Scalars['String']['input']>;
  lt?: InputMaybe<Scalars['String']['input']>;
};

export type ModelSubscriptionAssetFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionAssetFilterInput>>>;
  assetType?: InputMaybe<ModelSubscriptionStringInput>;
  entityId?: InputMaybe<ModelSubscriptionIdInput>;
  locator?: InputMaybe<ModelSubscriptionStringInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionAssetFilterInput>>>;
  title?: InputMaybe<ModelSubscriptionStringInput>;
};

export type ModelSubscriptionBooleanInput = {
  eq?: InputMaybe<Scalars['Boolean']['input']>;
  ne?: InputMaybe<Scalars['Boolean']['input']>;
};

export type ModelSubscriptionCommentFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionCommentFilterInput>>>;
  commentVisibility?: InputMaybe<ModelSubscriptionStringInput>;
  content?: InputMaybe<ModelSubscriptionStringInput>;
  entityId?: InputMaybe<ModelSubscriptionIdInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionCommentFilterInput>>>;
};

export type ModelSubscriptionContentTagFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionContentTagFilterInput>>>;
  name?: InputMaybe<ModelSubscriptionStringInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionContentTagFilterInput>>>;
};

export type ModelSubscriptionEntityContentTagFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionEntityContentTagFilterInput>>>;
  contentTagId?: InputMaybe<ModelSubscriptionIdInput>;
  entityId?: InputMaybe<ModelSubscriptionIdInput>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionEntityContentTagFilterInput>>>;
};

export type ModelSubscriptionEntityFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionEntityFilterInput>>>;
  description?: InputMaybe<ModelSubscriptionStringInput>;
  entityType?: InputMaybe<ModelSubscriptionStringInput>;
  entityVisibility?: InputMaybe<ModelSubscriptionStringInput>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionEntityFilterInput>>>;
  publishAt?: InputMaybe<ModelSubscriptionStringInput>;
  slugId?: InputMaybe<ModelSubscriptionStringInput>;
  title?: InputMaybe<ModelSubscriptionStringInput>;
  validUntil?: InputMaybe<ModelSubscriptionStringInput>;
};

export type ModelSubscriptionFloatInput = {
  between?: InputMaybe<Array<InputMaybe<Scalars['Float']['input']>>>;
  eq?: InputMaybe<Scalars['Float']['input']>;
  ge?: InputMaybe<Scalars['Float']['input']>;
  gt?: InputMaybe<Scalars['Float']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['Float']['input']>>>;
  le?: InputMaybe<Scalars['Float']['input']>;
  lt?: InputMaybe<Scalars['Float']['input']>;
  ne?: InputMaybe<Scalars['Float']['input']>;
  notIn?: InputMaybe<Array<InputMaybe<Scalars['Float']['input']>>>;
};

export type ModelSubscriptionIdInput = {
  beginsWith?: InputMaybe<Scalars['ID']['input']>;
  between?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  contains?: InputMaybe<Scalars['ID']['input']>;
  eq?: InputMaybe<Scalars['ID']['input']>;
  ge?: InputMaybe<Scalars['ID']['input']>;
  gt?: InputMaybe<Scalars['ID']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  le?: InputMaybe<Scalars['ID']['input']>;
  lt?: InputMaybe<Scalars['ID']['input']>;
  ne?: InputMaybe<Scalars['ID']['input']>;
  notContains?: InputMaybe<Scalars['ID']['input']>;
  notIn?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
};

export type ModelSubscriptionImageFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionImageFilterInput>>>;
  height?: InputMaybe<ModelSubscriptionIntInput>;
  imageType?: InputMaybe<ModelSubscriptionStringInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionImageFilterInput>>>;
  url?: InputMaybe<ModelSubscriptionStringInput>;
  width?: InputMaybe<ModelSubscriptionIntInput>;
};

export type ModelSubscriptionIntInput = {
  between?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  eq?: InputMaybe<Scalars['Int']['input']>;
  ge?: InputMaybe<Scalars['Int']['input']>;
  gt?: InputMaybe<Scalars['Int']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  le?: InputMaybe<Scalars['Int']['input']>;
  lt?: InputMaybe<Scalars['Int']['input']>;
  ne?: InputMaybe<Scalars['Int']['input']>;
  notIn?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type ModelSubscriptionNoteFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionNoteFilterInput>>>;
  content?: InputMaybe<ModelSubscriptionStringInput>;
  entityId?: InputMaybe<ModelSubscriptionIdInput>;
  entityPosition?: InputMaybe<ModelSubscriptionIntInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionNoteFilterInput>>>;
  parentReferenceId?: InputMaybe<ModelSubscriptionIdInput>;
  pinned?: InputMaybe<ModelSubscriptionBooleanInput>;
};

export type ModelSubscriptionRecentPlayedFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionRecentPlayedFilterInput>>>;
  entityId?: InputMaybe<ModelSubscriptionIdInput>;
  lastPlayedAt?: InputMaybe<ModelSubscriptionStringInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionRecentPlayedFilterInput>>>;
  playbackPercentage?: InputMaybe<ModelSubscriptionFloatInput>;
};

export type ModelSubscriptionShareFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionShareFilterInput>>>;
  description?: InputMaybe<ModelSubscriptionStringInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionShareFilterInput>>>;
  title?: InputMaybe<ModelSubscriptionStringInput>;
};

export type ModelSubscriptionStringInput = {
  beginsWith?: InputMaybe<Scalars['String']['input']>;
  between?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  contains?: InputMaybe<Scalars['String']['input']>;
  eq?: InputMaybe<Scalars['String']['input']>;
  ge?: InputMaybe<Scalars['String']['input']>;
  gt?: InputMaybe<Scalars['String']['input']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  le?: InputMaybe<Scalars['String']['input']>;
  lt?: InputMaybe<Scalars['String']['input']>;
  ne?: InputMaybe<Scalars['String']['input']>;
  notContains?: InputMaybe<Scalars['String']['input']>;
  notIn?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};

export type ModelSubscriptionUserProfileFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionUserProfileFilterInput>>>;
  displayName?: InputMaybe<ModelSubscriptionStringInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionUserProfileFilterInput>>>;
  profilePic?: InputMaybe<ModelSubscriptionStringInput>;
};

export type ModelUserProfileConditionInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelUserProfileConditionInput>>>;
  displayName?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelUserProfileConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelUserProfileConditionInput>>>;
  profilePic?: InputMaybe<ModelStringInput>;
};

export type ModelUserProfileConnection = {
  __typename?: 'ModelUserProfileConnection';
  items: Array<Maybe<UserProfile>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  startedAt?: Maybe<Scalars['AWSTimestamp']['output']>;
};

export type ModelUserProfileFilterInput = {
  _deleted?: InputMaybe<ModelBooleanInput>;
  and?: InputMaybe<Array<InputMaybe<ModelUserProfileFilterInput>>>;
  displayName?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelUserProfileFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelUserProfileFilterInput>>>;
  owner?: InputMaybe<ModelStringInput>;
  profilePic?: InputMaybe<ModelStringInput>;
};

export type Mutation = {
  __typename?: 'Mutation';
  createAsset?: Maybe<Asset>;
  createComment?: Maybe<Comment>;
  createContentTag?: Maybe<ContentTag>;
  createEntity?: Maybe<Entity>;
  createEntityContentTag?: Maybe<EntityContentTag>;
  createImage?: Maybe<Image>;
  createNote?: Maybe<Note>;
  createRecentPlayed?: Maybe<RecentPlayed>;
  createShare?: Maybe<Share>;
  createUserProfile?: Maybe<UserProfile>;
  deleteAsset?: Maybe<Asset>;
  deleteComment?: Maybe<Comment>;
  deleteContentTag?: Maybe<ContentTag>;
  deleteEntity?: Maybe<Entity>;
  deleteEntityContentTag?: Maybe<EntityContentTag>;
  deleteImage?: Maybe<Image>;
  deleteNote?: Maybe<Note>;
  deleteRecentPlayed?: Maybe<RecentPlayed>;
  deleteShare?: Maybe<Share>;
  deleteUserProfile?: Maybe<UserProfile>;
  updateAsset?: Maybe<Asset>;
  updateCognitoUser?: Maybe<Scalars['String']['output']>;
  updateComment?: Maybe<Comment>;
  updateContentTag?: Maybe<ContentTag>;
  updateEntity?: Maybe<Entity>;
  updateEntityContentTag?: Maybe<EntityContentTag>;
  updateImage?: Maybe<Image>;
  updateNote?: Maybe<Note>;
  updateRecentPlayed?: Maybe<RecentPlayed>;
  updateShare?: Maybe<Share>;
  updateUserProfile?: Maybe<UserProfile>;
};


export type MutationCreateAssetArgs = {
  condition?: InputMaybe<ModelAssetConditionInput>;
  input: CreateAssetInput;
};


export type MutationCreateCommentArgs = {
  condition?: InputMaybe<ModelCommentConditionInput>;
  input: CreateCommentInput;
};


export type MutationCreateContentTagArgs = {
  condition?: InputMaybe<ModelContentTagConditionInput>;
  input: CreateContentTagInput;
};


export type MutationCreateEntityArgs = {
  condition?: InputMaybe<ModelEntityConditionInput>;
  input: CreateEntityInput;
};


export type MutationCreateEntityContentTagArgs = {
  condition?: InputMaybe<ModelEntityContentTagConditionInput>;
  input: CreateEntityContentTagInput;
};


export type MutationCreateImageArgs = {
  condition?: InputMaybe<ModelImageConditionInput>;
  input: CreateImageInput;
};


export type MutationCreateNoteArgs = {
  condition?: InputMaybe<ModelNoteConditionInput>;
  input: CreateNoteInput;
};


export type MutationCreateRecentPlayedArgs = {
  condition?: InputMaybe<ModelRecentPlayedConditionInput>;
  input: CreateRecentPlayedInput;
};


export type MutationCreateShareArgs = {
  condition?: InputMaybe<ModelShareConditionInput>;
  input: CreateShareInput;
};


export type MutationCreateUserProfileArgs = {
  condition?: InputMaybe<ModelUserProfileConditionInput>;
  input: CreateUserProfileInput;
};


export type MutationDeleteAssetArgs = {
  condition?: InputMaybe<ModelAssetConditionInput>;
  input: DeleteAssetInput;
};


export type MutationDeleteCommentArgs = {
  condition?: InputMaybe<ModelCommentConditionInput>;
  input: DeleteCommentInput;
};


export type MutationDeleteContentTagArgs = {
  condition?: InputMaybe<ModelContentTagConditionInput>;
  input: DeleteContentTagInput;
};


export type MutationDeleteEntityArgs = {
  condition?: InputMaybe<ModelEntityConditionInput>;
  input: DeleteEntityInput;
};


export type MutationDeleteEntityContentTagArgs = {
  condition?: InputMaybe<ModelEntityContentTagConditionInput>;
  input: DeleteEntityContentTagInput;
};


export type MutationDeleteImageArgs = {
  condition?: InputMaybe<ModelImageConditionInput>;
  input: DeleteImageInput;
};


export type MutationDeleteNoteArgs = {
  condition?: InputMaybe<ModelNoteConditionInput>;
  input: DeleteNoteInput;
};


export type MutationDeleteRecentPlayedArgs = {
  condition?: InputMaybe<ModelRecentPlayedConditionInput>;
  input: DeleteRecentPlayedInput;
};


export type MutationDeleteShareArgs = {
  condition?: InputMaybe<ModelShareConditionInput>;
  input: DeleteShareInput;
};


export type MutationDeleteUserProfileArgs = {
  condition?: InputMaybe<ModelUserProfileConditionInput>;
  input: DeleteUserProfileInput;
};


export type MutationUpdateAssetArgs = {
  condition?: InputMaybe<ModelAssetConditionInput>;
  input: UpdateAssetInput;
};


export type MutationUpdateCognitoUserArgs = {
  input: UpdateCognitoUserInput;
};


export type MutationUpdateCommentArgs = {
  condition?: InputMaybe<ModelCommentConditionInput>;
  input: UpdateCommentInput;
};


export type MutationUpdateContentTagArgs = {
  condition?: InputMaybe<ModelContentTagConditionInput>;
  input: UpdateContentTagInput;
};


export type MutationUpdateEntityArgs = {
  condition?: InputMaybe<ModelEntityConditionInput>;
  input: UpdateEntityInput;
};


export type MutationUpdateEntityContentTagArgs = {
  condition?: InputMaybe<ModelEntityContentTagConditionInput>;
  input: UpdateEntityContentTagInput;
};


export type MutationUpdateImageArgs = {
  condition?: InputMaybe<ModelImageConditionInput>;
  input: UpdateImageInput;
};


export type MutationUpdateNoteArgs = {
  condition?: InputMaybe<ModelNoteConditionInput>;
  input: UpdateNoteInput;
};


export type MutationUpdateRecentPlayedArgs = {
  condition?: InputMaybe<ModelRecentPlayedConditionInput>;
  input: UpdateRecentPlayedInput;
};


export type MutationUpdateShareArgs = {
  condition?: InputMaybe<ModelShareConditionInput>;
  input: UpdateShareInput;
};


export type MutationUpdateUserProfileArgs = {
  condition?: InputMaybe<ModelUserProfileConditionInput>;
  input: UpdateUserProfileInput;
};

export type Note = {
  __typename?: 'Note';
  _deleted?: Maybe<Scalars['Boolean']['output']>;
  _lastChangedAt: Scalars['AWSTimestamp']['output'];
  _version: Scalars['Int']['output'];
  content: Scalars['String']['output'];
  createdAt: Scalars['AWSDateTime']['output'];
  entity?: Maybe<Entity>;
  entityId?: Maybe<Scalars['ID']['output']>;
  entityPosition?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  owner?: Maybe<Scalars['String']['output']>;
  parentReference?: Maybe<Entity>;
  parentReferenceId?: Maybe<Scalars['ID']['output']>;
  pinned?: Maybe<Scalars['Boolean']['output']>;
  updatedAt: Scalars['AWSDateTime']['output'];
};

export type PlaybackMedia = {
  __typename?: 'PlaybackMedia';
  poster?: Maybe<Scalars['String']['output']>;
  src: Scalars['String']['output'];
  thumbPreview?: Maybe<ThumbPreview>;
  tracks?: Maybe<Array<Maybe<Track>>>;
};

export type Query = {
  __typename?: 'Query';
  assetsByEntityId?: Maybe<ModelAssetConnection>;
  commentsByEntityId?: Maybe<ModelCommentConnection>;
  entitiesBySlugId?: Maybe<ModelEntityConnection>;
  entityContentTagsByContentTagId?: Maybe<ModelEntityContentTagConnection>;
  entityContentTagsByEntityId?: Maybe<ModelEntityContentTagConnection>;
  getAsset?: Maybe<Asset>;
  getComment?: Maybe<Comment>;
  getContentTag?: Maybe<ContentTag>;
  getEntity?: Maybe<Entity>;
  getEntityContentTag?: Maybe<EntityContentTag>;
  getImage?: Maybe<Image>;
  getNote?: Maybe<Note>;
  getPlaybackMedia?: Maybe<PlaybackMedia>;
  getRecentPlayed?: Maybe<RecentPlayed>;
  getShare?: Maybe<Share>;
  getUserProfile?: Maybe<UserProfile>;
  listAssets?: Maybe<ModelAssetConnection>;
  listComments?: Maybe<ModelCommentConnection>;
  listContentTags?: Maybe<ModelContentTagConnection>;
  listEntities?: Maybe<ModelEntityConnection>;
  listEntityContentTags?: Maybe<ModelEntityContentTagConnection>;
  listImages?: Maybe<ModelImageConnection>;
  listNotes?: Maybe<ModelNoteConnection>;
  listRecentPlayeds?: Maybe<ModelRecentPlayedConnection>;
  listShares?: Maybe<ModelShareConnection>;
  listUserProfiles?: Maybe<ModelUserProfileConnection>;
  notesByEntityId?: Maybe<ModelNoteConnection>;
  notesByParentReferenceId?: Maybe<ModelNoteConnection>;
  recentPlayedsByOwnerAndLastPlayedAt?: Maybe<ModelRecentPlayedConnection>;
  searchEntities?: Maybe<SearchableEntityConnection>;
  searchNotes?: Maybe<SearchableNoteConnection>;
  syncAssets?: Maybe<ModelAssetConnection>;
  syncComments?: Maybe<ModelCommentConnection>;
  syncContentTags?: Maybe<ModelContentTagConnection>;
  syncEntities?: Maybe<ModelEntityConnection>;
  syncEntityContentTags?: Maybe<ModelEntityContentTagConnection>;
  syncImages?: Maybe<ModelImageConnection>;
  syncNotes?: Maybe<ModelNoteConnection>;
  syncRecentPlayeds?: Maybe<ModelRecentPlayedConnection>;
  syncShares?: Maybe<ModelShareConnection>;
  syncUserProfiles?: Maybe<ModelUserProfileConnection>;
};


export type QueryAssetsByEntityIdArgs = {
  entityId: Scalars['ID']['input'];
  filter?: InputMaybe<ModelAssetFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type QueryCommentsByEntityIdArgs = {
  entityId: Scalars['ID']['input'];
  filter?: InputMaybe<ModelCommentFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type QueryEntitiesBySlugIdArgs = {
  filter?: InputMaybe<ModelEntityFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  slugId: Scalars['String']['input'];
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type QueryEntityContentTagsByContentTagIdArgs = {
  contentTagId: Scalars['ID']['input'];
  filter?: InputMaybe<ModelEntityContentTagFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type QueryEntityContentTagsByEntityIdArgs = {
  entityId: Scalars['ID']['input'];
  filter?: InputMaybe<ModelEntityContentTagFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type QueryGetAssetArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetCommentArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetContentTagArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetEntityArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetEntityContentTagArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetImageArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetNoteArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetPlaybackMediaArgs = {
  input: ModelPlaybackMediaInput;
};


export type QueryGetRecentPlayedArgs = {
  entityId: Scalars['ID']['input'];
  owner: Scalars['String']['input'];
};


export type QueryGetShareArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetUserProfileArgs = {
  owner: Scalars['String']['input'];
};


export type QueryListAssetsArgs = {
  filter?: InputMaybe<ModelAssetFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QueryListCommentsArgs = {
  filter?: InputMaybe<ModelCommentFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QueryListContentTagsArgs = {
  filter?: InputMaybe<ModelContentTagFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QueryListEntitiesArgs = {
  filter?: InputMaybe<ModelEntityFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QueryListEntityContentTagsArgs = {
  filter?: InputMaybe<ModelEntityContentTagFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QueryListImagesArgs = {
  filter?: InputMaybe<ModelImageFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QueryListNotesArgs = {
  filter?: InputMaybe<ModelNoteFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QueryListRecentPlayedsArgs = {
  entityId?: InputMaybe<ModelIdKeyConditionInput>;
  filter?: InputMaybe<ModelRecentPlayedFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  owner?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type QueryListSharesArgs = {
  filter?: InputMaybe<ModelShareFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QueryListUserProfilesArgs = {
  filter?: InputMaybe<ModelUserProfileFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  owner?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type QueryNotesByEntityIdArgs = {
  entityId: Scalars['ID']['input'];
  filter?: InputMaybe<ModelNoteFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type QueryNotesByParentReferenceIdArgs = {
  filter?: InputMaybe<ModelNoteFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  parentReferenceId: Scalars['ID']['input'];
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type QueryRecentPlayedsByOwnerAndLastPlayedAtArgs = {
  filter?: InputMaybe<ModelRecentPlayedFilterInput>;
  lastPlayedAt?: InputMaybe<ModelStringKeyConditionInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  owner: Scalars['String']['input'];
  sortDirection?: InputMaybe<ModelSortDirection>;
};


export type QuerySearchEntitiesArgs = {
  aggregates?: InputMaybe<Array<InputMaybe<SearchableEntityAggregationInput>>>;
  filter?: InputMaybe<SearchableEntityFilterInput>;
  from?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sort?: InputMaybe<Array<InputMaybe<SearchableEntitySortInput>>>;
};


export type QuerySearchNotesArgs = {
  aggregates?: InputMaybe<Array<InputMaybe<SearchableNoteAggregationInput>>>;
  filter?: InputMaybe<SearchableNoteFilterInput>;
  from?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sort?: InputMaybe<Array<InputMaybe<SearchableNoteSortInput>>>;
};


export type QuerySyncAssetsArgs = {
  filter?: InputMaybe<ModelAssetFilterInput>;
  lastSync?: InputMaybe<Scalars['AWSTimestamp']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySyncCommentsArgs = {
  filter?: InputMaybe<ModelCommentFilterInput>;
  lastSync?: InputMaybe<Scalars['AWSTimestamp']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySyncContentTagsArgs = {
  filter?: InputMaybe<ModelContentTagFilterInput>;
  lastSync?: InputMaybe<Scalars['AWSTimestamp']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySyncEntitiesArgs = {
  filter?: InputMaybe<ModelEntityFilterInput>;
  lastSync?: InputMaybe<Scalars['AWSTimestamp']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySyncEntityContentTagsArgs = {
  filter?: InputMaybe<ModelEntityContentTagFilterInput>;
  lastSync?: InputMaybe<Scalars['AWSTimestamp']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySyncImagesArgs = {
  filter?: InputMaybe<ModelImageFilterInput>;
  lastSync?: InputMaybe<Scalars['AWSTimestamp']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySyncNotesArgs = {
  filter?: InputMaybe<ModelNoteFilterInput>;
  lastSync?: InputMaybe<Scalars['AWSTimestamp']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySyncRecentPlayedsArgs = {
  filter?: InputMaybe<ModelRecentPlayedFilterInput>;
  lastSync?: InputMaybe<Scalars['AWSTimestamp']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySyncSharesArgs = {
  filter?: InputMaybe<ModelShareFilterInput>;
  lastSync?: InputMaybe<Scalars['AWSTimestamp']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};


export type QuerySyncUserProfilesArgs = {
  filter?: InputMaybe<ModelUserProfileFilterInput>;
  lastSync?: InputMaybe<Scalars['AWSTimestamp']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
};

export type RecentPlayed = {
  __typename?: 'RecentPlayed';
  _deleted?: Maybe<Scalars['Boolean']['output']>;
  _lastChangedAt: Scalars['AWSTimestamp']['output'];
  _version: Scalars['Int']['output'];
  childrenRecentPlayed?: Maybe<ModelRecentPlayedConnection>;
  createdAt: Scalars['AWSDateTime']['output'];
  entity?: Maybe<Entity>;
  entityId: Scalars['ID']['output'];
  lastPlayedAt: Scalars['AWSDateTime']['output'];
  owner: Scalars['String']['output'];
  playbackPercentage?: Maybe<Scalars['Float']['output']>;
  recentPlayedChildrenRecentPlayedEntityId: Scalars['ID']['output'];
  recentPlayedChildrenRecentPlayedOwner: Scalars['String']['output'];
  updatedAt: Scalars['AWSDateTime']['output'];
};


export type RecentPlayedChildrenRecentPlayedArgs = {
  entityId?: InputMaybe<ModelIdKeyConditionInput>;
  filter?: InputMaybe<ModelRecentPlayedFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type SearchableAggregateBucketResult = {
  __typename?: 'SearchableAggregateBucketResult';
  buckets?: Maybe<Array<Maybe<SearchableAggregateBucketResultItem>>>;
};

export type SearchableAggregateBucketResultItem = {
  __typename?: 'SearchableAggregateBucketResultItem';
  doc_count: Scalars['Int']['output'];
  key: Scalars['String']['output'];
};

export type SearchableAggregateGenericResult = SearchableAggregateBucketResult | SearchableAggregateScalarResult;

export type SearchableAggregateResult = {
  __typename?: 'SearchableAggregateResult';
  name: Scalars['String']['output'];
  result?: Maybe<SearchableAggregateGenericResult>;
};

export type SearchableAggregateScalarResult = {
  __typename?: 'SearchableAggregateScalarResult';
  value: Scalars['Float']['output'];
};

export enum SearchableAggregateType {
  AVG = 'avg',
  MAX = 'max',
  MIN = 'min',
  SUM = 'sum',
  TERMS = 'terms'
}

export type SearchableBooleanFilterInput = {
  eq?: InputMaybe<Scalars['Boolean']['input']>;
  ne?: InputMaybe<Scalars['Boolean']['input']>;
};

export enum SearchableEntityAggregateField {
  DELETED = '_deleted',
  LAST_CHANGED_AT = '_lastChangedAt',
  VERSION = '_version',
  CREATED_AT = 'createdAt',
  DESCRIPTION = 'description',
  ENTITY_CHILDREN_ID = 'entityChildrenId',
  ENTITY_PARENT_ID = 'entityParentId',
  ENTITY_SHARE_CONTENT_ID = 'entityShareContentId',
  ENTITY_TYPE = 'entityType',
  ENTITY_VISIBILITY = 'entityVisibility',
  ID = 'id',
  PUBLISH_AT = 'publishAt',
  SLUG_ID = 'slugId',
  TITLE = 'title',
  UPDATED_AT = 'updatedAt',
  VALID_UNTIL = 'validUntil'
}

export type SearchableEntityAggregationInput = {
  field: SearchableEntityAggregateField;
  name: Scalars['String']['input'];
  type: SearchableAggregateType;
};

export type SearchableEntityConnection = {
  __typename?: 'SearchableEntityConnection';
  aggregateItems: Array<Maybe<SearchableAggregateResult>>;
  items: Array<Maybe<Entity>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  total?: Maybe<Scalars['Int']['output']>;
};

export type SearchableEntityFilterInput = {
  _deleted?: InputMaybe<SearchableBooleanFilterInput>;
  _lastChangedAt?: InputMaybe<SearchableIntFilterInput>;
  _version?: InputMaybe<SearchableIntFilterInput>;
  and?: InputMaybe<Array<InputMaybe<SearchableEntityFilterInput>>>;
  createdAt?: InputMaybe<SearchableStringFilterInput>;
  description?: InputMaybe<SearchableStringFilterInput>;
  entityChildrenId?: InputMaybe<SearchableIdFilterInput>;
  entityParentId?: InputMaybe<SearchableIdFilterInput>;
  entityShareContentId?: InputMaybe<SearchableIdFilterInput>;
  entityType?: InputMaybe<SearchableStringFilterInput>;
  entityVisibility?: InputMaybe<SearchableStringFilterInput>;
  id?: InputMaybe<SearchableIdFilterInput>;
  not?: InputMaybe<SearchableEntityFilterInput>;
  or?: InputMaybe<Array<InputMaybe<SearchableEntityFilterInput>>>;
  publishAt?: InputMaybe<SearchableStringFilterInput>;
  slugId?: InputMaybe<SearchableStringFilterInput>;
  title?: InputMaybe<SearchableStringFilterInput>;
  updatedAt?: InputMaybe<SearchableStringFilterInput>;
  validUntil?: InputMaybe<SearchableStringFilterInput>;
};

export type SearchableEntitySortInput = {
  direction?: InputMaybe<SearchableSortDirection>;
  field?: InputMaybe<SearchableEntitySortableFields>;
};

export enum SearchableEntitySortableFields {
  DELETED = '_deleted',
  LAST_CHANGED_AT = '_lastChangedAt',
  VERSION = '_version',
  CREATED_AT = 'createdAt',
  DESCRIPTION = 'description',
  ENTITY_CHILDREN_ID = 'entityChildrenId',
  ENTITY_PARENT_ID = 'entityParentId',
  ENTITY_SHARE_CONTENT_ID = 'entityShareContentId',
  ID = 'id',
  PUBLISH_AT = 'publishAt',
  SLUG_ID = 'slugId',
  TITLE = 'title',
  UPDATED_AT = 'updatedAt',
  VALID_UNTIL = 'validUntil'
}

export type SearchableFloatFilterInput = {
  eq?: InputMaybe<Scalars['Float']['input']>;
  gt?: InputMaybe<Scalars['Float']['input']>;
  gte?: InputMaybe<Scalars['Float']['input']>;
  lt?: InputMaybe<Scalars['Float']['input']>;
  lte?: InputMaybe<Scalars['Float']['input']>;
  ne?: InputMaybe<Scalars['Float']['input']>;
  range?: InputMaybe<Array<InputMaybe<Scalars['Float']['input']>>>;
};

export type SearchableIdFilterInput = {
  eq?: InputMaybe<Scalars['ID']['input']>;
  exists?: InputMaybe<Scalars['Boolean']['input']>;
  gt?: InputMaybe<Scalars['ID']['input']>;
  gte?: InputMaybe<Scalars['ID']['input']>;
  lt?: InputMaybe<Scalars['ID']['input']>;
  lte?: InputMaybe<Scalars['ID']['input']>;
  match?: InputMaybe<Scalars['ID']['input']>;
  matchPhrase?: InputMaybe<Scalars['ID']['input']>;
  matchPhrasePrefix?: InputMaybe<Scalars['ID']['input']>;
  multiMatch?: InputMaybe<Scalars['ID']['input']>;
  ne?: InputMaybe<Scalars['ID']['input']>;
  range?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  regexp?: InputMaybe<Scalars['ID']['input']>;
  wildcard?: InputMaybe<Scalars['ID']['input']>;
};

export type SearchableIntFilterInput = {
  eq?: InputMaybe<Scalars['Int']['input']>;
  gt?: InputMaybe<Scalars['Int']['input']>;
  gte?: InputMaybe<Scalars['Int']['input']>;
  lt?: InputMaybe<Scalars['Int']['input']>;
  lte?: InputMaybe<Scalars['Int']['input']>;
  ne?: InputMaybe<Scalars['Int']['input']>;
  range?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export enum SearchableNoteAggregateField {
  DELETED = '_deleted',
  LAST_CHANGED_AT = '_lastChangedAt',
  VERSION = '_version',
  CONTENT = 'content',
  CREATED_AT = 'createdAt',
  ENTITY_ID = 'entityId',
  ENTITY_POSITION = 'entityPosition',
  ID = 'id',
  OWNER = 'owner',
  PARENT_REFERENCE_ID = 'parentReferenceId',
  PINNED = 'pinned',
  UPDATED_AT = 'updatedAt'
}

export type SearchableNoteAggregationInput = {
  field: SearchableNoteAggregateField;
  name: Scalars['String']['input'];
  type: SearchableAggregateType;
};

export type SearchableNoteConnection = {
  __typename?: 'SearchableNoteConnection';
  aggregateItems: Array<Maybe<SearchableAggregateResult>>;
  items: Array<Maybe<Note>>;
  nextToken?: Maybe<Scalars['String']['output']>;
  total?: Maybe<Scalars['Int']['output']>;
};

export type SearchableNoteFilterInput = {
  _deleted?: InputMaybe<SearchableBooleanFilterInput>;
  _lastChangedAt?: InputMaybe<SearchableIntFilterInput>;
  _version?: InputMaybe<SearchableIntFilterInput>;
  and?: InputMaybe<Array<InputMaybe<SearchableNoteFilterInput>>>;
  content?: InputMaybe<SearchableStringFilterInput>;
  createdAt?: InputMaybe<SearchableStringFilterInput>;
  entityId?: InputMaybe<SearchableIdFilterInput>;
  entityPosition?: InputMaybe<SearchableIntFilterInput>;
  id?: InputMaybe<SearchableIdFilterInput>;
  not?: InputMaybe<SearchableNoteFilterInput>;
  or?: InputMaybe<Array<InputMaybe<SearchableNoteFilterInput>>>;
  owner?: InputMaybe<SearchableStringFilterInput>;
  parentReferenceId?: InputMaybe<SearchableIdFilterInput>;
  pinned?: InputMaybe<SearchableBooleanFilterInput>;
  updatedAt?: InputMaybe<SearchableStringFilterInput>;
};

export type SearchableNoteSortInput = {
  direction?: InputMaybe<SearchableSortDirection>;
  field?: InputMaybe<SearchableNoteSortableFields>;
};

export enum SearchableNoteSortableFields {
  DELETED = '_deleted',
  LAST_CHANGED_AT = '_lastChangedAt',
  VERSION = '_version',
  CONTENT = 'content',
  CREATED_AT = 'createdAt',
  ENTITY_ID = 'entityId',
  ENTITY_POSITION = 'entityPosition',
  ID = 'id',
  OWNER = 'owner',
  PARENT_REFERENCE_ID = 'parentReferenceId',
  PINNED = 'pinned',
  UPDATED_AT = 'updatedAt'
}

export enum SearchableSortDirection {
  ASC = 'asc',
  DESC = 'desc'
}

export type SearchableStringFilterInput = {
  eq?: InputMaybe<Scalars['String']['input']>;
  exists?: InputMaybe<Scalars['Boolean']['input']>;
  gt?: InputMaybe<Scalars['String']['input']>;
  gte?: InputMaybe<Scalars['String']['input']>;
  lt?: InputMaybe<Scalars['String']['input']>;
  lte?: InputMaybe<Scalars['String']['input']>;
  match?: InputMaybe<Scalars['String']['input']>;
  matchPhrase?: InputMaybe<Scalars['String']['input']>;
  matchPhrasePrefix?: InputMaybe<Scalars['String']['input']>;
  multiMatch?: InputMaybe<Scalars['String']['input']>;
  ne?: InputMaybe<Scalars['String']['input']>;
  range?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  regexp?: InputMaybe<Scalars['String']['input']>;
  wildcard?: InputMaybe<Scalars['String']['input']>;
};

export type Share = {
  __typename?: 'Share';
  _deleted?: Maybe<Scalars['Boolean']['output']>;
  _lastChangedAt: Scalars['AWSTimestamp']['output'];
  _version: Scalars['Int']['output'];
  createdAt: Scalars['AWSDateTime']['output'];
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  images?: Maybe<ModelImageConnection>;
  title: Scalars['String']['output'];
  updatedAt: Scalars['AWSDateTime']['output'];
};


export type ShareImagesArgs = {
  filter?: InputMaybe<ModelImageFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  nextToken?: InputMaybe<Scalars['String']['input']>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type SocialMediaLinks = {
  __typename?: 'SocialMediaLinks';
  facebook?: Maybe<Scalars['AWSURL']['output']>;
  linkedin?: Maybe<Scalars['AWSURL']['output']>;
  twitter?: Maybe<Scalars['AWSURL']['output']>;
};

export type SocialMediaLinksInput = {
  facebook?: InputMaybe<Scalars['AWSURL']['input']>;
  linkedin?: InputMaybe<Scalars['AWSURL']['input']>;
  twitter?: InputMaybe<Scalars['AWSURL']['input']>;
};

export type Subscription = {
  __typename?: 'Subscription';
  onCreateAsset?: Maybe<Asset>;
  onCreateComment?: Maybe<Comment>;
  onCreateContentTag?: Maybe<ContentTag>;
  onCreateEntity?: Maybe<Entity>;
  onCreateEntityContentTag?: Maybe<EntityContentTag>;
  onCreateImage?: Maybe<Image>;
  onCreateNote?: Maybe<Note>;
  onCreateRecentPlayed?: Maybe<RecentPlayed>;
  onCreateShare?: Maybe<Share>;
  onCreateUserProfile?: Maybe<UserProfile>;
  onDeleteAsset?: Maybe<Asset>;
  onDeleteComment?: Maybe<Comment>;
  onDeleteContentTag?: Maybe<ContentTag>;
  onDeleteEntity?: Maybe<Entity>;
  onDeleteEntityContentTag?: Maybe<EntityContentTag>;
  onDeleteImage?: Maybe<Image>;
  onDeleteNote?: Maybe<Note>;
  onDeleteRecentPlayed?: Maybe<RecentPlayed>;
  onDeleteShare?: Maybe<Share>;
  onDeleteUserProfile?: Maybe<UserProfile>;
  onUpdateAsset?: Maybe<Asset>;
  onUpdateComment?: Maybe<Comment>;
  onUpdateContentTag?: Maybe<ContentTag>;
  onUpdateEntity?: Maybe<Entity>;
  onUpdateEntityContentTag?: Maybe<EntityContentTag>;
  onUpdateImage?: Maybe<Image>;
  onUpdateNote?: Maybe<Note>;
  onUpdateRecentPlayed?: Maybe<RecentPlayed>;
  onUpdateShare?: Maybe<Share>;
  onUpdateUserProfile?: Maybe<UserProfile>;
};


export type SubscriptionOnCreateAssetArgs = {
  filter?: InputMaybe<ModelSubscriptionAssetFilterInput>;
};


export type SubscriptionOnCreateCommentArgs = {
  filter?: InputMaybe<ModelSubscriptionCommentFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};


export type SubscriptionOnCreateContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionContentTagFilterInput>;
};


export type SubscriptionOnCreateEntityArgs = {
  filter?: InputMaybe<ModelSubscriptionEntityFilterInput>;
};


export type SubscriptionOnCreateEntityContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionEntityContentTagFilterInput>;
};


export type SubscriptionOnCreateImageArgs = {
  filter?: InputMaybe<ModelSubscriptionImageFilterInput>;
};


export type SubscriptionOnCreateNoteArgs = {
  filter?: InputMaybe<ModelSubscriptionNoteFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};


export type SubscriptionOnCreateRecentPlayedArgs = {
  filter?: InputMaybe<ModelSubscriptionRecentPlayedFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};


export type SubscriptionOnCreateShareArgs = {
  filter?: InputMaybe<ModelSubscriptionShareFilterInput>;
};


export type SubscriptionOnCreateUserProfileArgs = {
  filter?: InputMaybe<ModelSubscriptionUserProfileFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};


export type SubscriptionOnDeleteAssetArgs = {
  filter?: InputMaybe<ModelSubscriptionAssetFilterInput>;
};


export type SubscriptionOnDeleteCommentArgs = {
  filter?: InputMaybe<ModelSubscriptionCommentFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};


export type SubscriptionOnDeleteContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionContentTagFilterInput>;
};


export type SubscriptionOnDeleteEntityArgs = {
  filter?: InputMaybe<ModelSubscriptionEntityFilterInput>;
};


export type SubscriptionOnDeleteEntityContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionEntityContentTagFilterInput>;
};


export type SubscriptionOnDeleteImageArgs = {
  filter?: InputMaybe<ModelSubscriptionImageFilterInput>;
};


export type SubscriptionOnDeleteNoteArgs = {
  filter?: InputMaybe<ModelSubscriptionNoteFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};


export type SubscriptionOnDeleteRecentPlayedArgs = {
  filter?: InputMaybe<ModelSubscriptionRecentPlayedFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};


export type SubscriptionOnDeleteShareArgs = {
  filter?: InputMaybe<ModelSubscriptionShareFilterInput>;
};


export type SubscriptionOnDeleteUserProfileArgs = {
  filter?: InputMaybe<ModelSubscriptionUserProfileFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};


export type SubscriptionOnUpdateAssetArgs = {
  filter?: InputMaybe<ModelSubscriptionAssetFilterInput>;
};


export type SubscriptionOnUpdateCommentArgs = {
  filter?: InputMaybe<ModelSubscriptionCommentFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};


export type SubscriptionOnUpdateContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionContentTagFilterInput>;
};


export type SubscriptionOnUpdateEntityArgs = {
  filter?: InputMaybe<ModelSubscriptionEntityFilterInput>;
};


export type SubscriptionOnUpdateEntityContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionEntityContentTagFilterInput>;
};


export type SubscriptionOnUpdateImageArgs = {
  filter?: InputMaybe<ModelSubscriptionImageFilterInput>;
};


export type SubscriptionOnUpdateNoteArgs = {
  filter?: InputMaybe<ModelSubscriptionNoteFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};


export type SubscriptionOnUpdateRecentPlayedArgs = {
  filter?: InputMaybe<ModelSubscriptionRecentPlayedFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};


export type SubscriptionOnUpdateShareArgs = {
  filter?: InputMaybe<ModelSubscriptionShareFilterInput>;
};


export type SubscriptionOnUpdateUserProfileArgs = {
  filter?: InputMaybe<ModelSubscriptionUserProfileFilterInput>;
  owner?: InputMaybe<Scalars['String']['input']>;
};

export type ThumbPreview = {
  __typename?: 'ThumbPreview';
  duration: Scalars['Float']['output'];
  frameCount: Scalars['Int']['output'];
  frameHeight: Scalars['Int']['output'];
  frameWidth: Scalars['Int']['output'];
  height: Scalars['Float']['output'];
  url: Scalars['String']['output'];
  width: Scalars['Float']['output'];
};

export type Track = {
  __typename?: 'Track';
  content?: Maybe<Scalars['String']['output']>;
  default?: Maybe<Scalars['Boolean']['output']>;
  kind?: Maybe<Scalars['String']['output']>;
  label: Scalars['String']['output'];
  lang: Scalars['String']['output'];
  src?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type UpdateAssetInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  assetType?: InputMaybe<AssetType>;
  entityId?: InputMaybe<Scalars['ID']['input']>;
  id: Scalars['ID']['input'];
  locator?: InputMaybe<Scalars['String']['input']>;
  title?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateCognitoUserInput = {
  name: Scalars['String']['input'];
  password: Scalars['String']['input'];
  phone_number: Scalars['String']['input'];
};

export type UpdateCommentInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  commentRepliesId?: InputMaybe<Scalars['ID']['input']>;
  commentVisibility?: InputMaybe<CommentVisibility>;
  content?: InputMaybe<Scalars['String']['input']>;
  entityId?: InputMaybe<Scalars['ID']['input']>;
  id: Scalars['ID']['input'];
  owner?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateContentTagInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  id: Scalars['ID']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateEntityContentTagInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  contentTagId?: InputMaybe<Scalars['ID']['input']>;
  entityId?: InputMaybe<Scalars['ID']['input']>;
  id: Scalars['ID']['input'];
};

export type UpdateEntityInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  entityChildrenId?: InputMaybe<Scalars['ID']['input']>;
  entityParentId?: InputMaybe<Scalars['ID']['input']>;
  entityShareContentId?: InputMaybe<Scalars['ID']['input']>;
  entityType?: InputMaybe<EntityType>;
  entityVisibility?: InputMaybe<EntityVisibility>;
  id: Scalars['ID']['input'];
  publishAt?: InputMaybe<Scalars['AWSDate']['input']>;
  slugId?: InputMaybe<Scalars['String']['input']>;
  title?: InputMaybe<Scalars['String']['input']>;
  validUntil?: InputMaybe<Scalars['AWSDate']['input']>;
};

export type UpdateImageInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  entityImagesId?: InputMaybe<Scalars['ID']['input']>;
  height?: InputMaybe<Scalars['Int']['input']>;
  id: Scalars['ID']['input'];
  imageType?: InputMaybe<ImageType>;
  shareImagesId?: InputMaybe<Scalars['ID']['input']>;
  url?: InputMaybe<Scalars['AWSURL']['input']>;
  width?: InputMaybe<Scalars['Int']['input']>;
};

export type UpdateNoteInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  content?: InputMaybe<Scalars['String']['input']>;
  entityId?: InputMaybe<Scalars['ID']['input']>;
  entityPosition?: InputMaybe<Scalars['Int']['input']>;
  id: Scalars['ID']['input'];
  owner?: InputMaybe<Scalars['String']['input']>;
  parentReferenceId?: InputMaybe<Scalars['ID']['input']>;
  pinned?: InputMaybe<Scalars['Boolean']['input']>;
};

export type UpdateRecentPlayedInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  entityId: Scalars['ID']['input'];
  lastPlayedAt?: InputMaybe<Scalars['AWSDateTime']['input']>;
  owner: Scalars['String']['input'];
  playbackPercentage?: InputMaybe<Scalars['Float']['input']>;
  recentPlayedChildrenRecentPlayedEntityId?: InputMaybe<Scalars['ID']['input']>;
  recentPlayedChildrenRecentPlayedOwner?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateShareInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  title?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateUserProfileInput = {
  _version?: InputMaybe<Scalars['Int']['input']>;
  displayName?: InputMaybe<Scalars['String']['input']>;
  owner: Scalars['String']['input'];
  profilePic?: InputMaybe<Scalars['AWSURL']['input']>;
  socialMediaLinks?: InputMaybe<SocialMediaLinksInput>;
};

export type UserProfile = {
  __typename?: 'UserProfile';
  _deleted?: Maybe<Scalars['Boolean']['output']>;
  _lastChangedAt: Scalars['AWSTimestamp']['output'];
  _version: Scalars['Int']['output'];
  createdAt: Scalars['AWSDateTime']['output'];
  displayName: Scalars['String']['output'];
  owner: Scalars['String']['output'];
  profilePic?: Maybe<Scalars['AWSURL']['output']>;
  socialMediaLinks?: Maybe<SocialMediaLinks>;
  updatedAt: Scalars['AWSDateTime']['output'];
};
