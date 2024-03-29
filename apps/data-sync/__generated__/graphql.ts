export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  AWSDate: { input: any; output: any };
  AWSDateTime: { input: any; output: any };
  AWSEmail: { input: any; output: any };
  AWSIPAddress: { input: any; output: any };
  AWSJSON: { input: any; output: any };
  AWSPhone: { input: any; output: any };
  AWSTime: { input: any; output: any };
  AWSTimestamp: { input: any; output: any };
  AWSURL: { input: any; output: any };
  BigInt: { input: any; output: any };
  Double: { input: any; output: any };
};

export type Asset = {
  __typename?: "Asset";
  assetType?: Maybe<AssetType>;
  createdAt: Scalars["AWSDateTime"]["output"];
  id: Scalars["ID"]["output"];
  locator: Scalars["String"]["output"];
  mediaId: Scalars["ID"]["output"];
  title?: Maybe<Scalars["String"]["output"]>;
  updatedAt: Scalars["AWSDateTime"]["output"];
};

export enum AssetType {
  AUDIO_URL = "AUDIO_URL",
  PDF_URL = "PDF_URL",
  VIDEO_URL = "VIDEO_URL",
  VIMEO_ID = "VIMEO_ID",
  WISTIA_ID = "WISTIA_ID",
  YOUTUBE_ID = "YOUTUBE_ID",
}

export type CarouselCard = {
  __typename?: "CarouselCard";
  carouselCardImageId?: Maybe<Scalars["ID"]["output"]>;
  createdAt: Scalars["AWSDateTime"]["output"];
  description?: Maybe<Scalars["String"]["output"]>;
  id: Scalars["ID"]["output"];
  image?: Maybe<Image>;
  order: Scalars["Int"]["output"];
  title?: Maybe<Scalars["String"]["output"]>;
  type: CarouselCardType;
  updatedAt: Scalars["AWSDateTime"]["output"];
};

export enum CarouselCardType {
  SIGNIN = "SIGNIN",
  WELCOME = "WELCOME",
}

export type Comment = {
  __typename?: "Comment";
  author?: Maybe<UserProfile>;
  authorID?: Maybe<Scalars["ID"]["output"]>;
  commentAuthorId?: Maybe<Scalars["ID"]["output"]>;
  commentRepliesId?: Maybe<Scalars["ID"]["output"]>;
  commentVisibility?: Maybe<CommentVisibility>;
  content?: Maybe<Scalars["String"]["output"]>;
  createdAt: Scalars["AWSDateTime"]["output"];
  id: Scalars["ID"]["output"];
  likes?: Maybe<ModelUserProfileConnection>;
  mediaId: Scalars["ID"]["output"];
  owner?: Maybe<Scalars["String"]["output"]>;
  replies?: Maybe<ModelCommentConnection>;
  updatedAt: Scalars["AWSDateTime"]["output"];
};

export type CommentLikesArgs = {
  filter?: InputMaybe<ModelUserProfileFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type CommentRepliesArgs = {
  filter?: InputMaybe<ModelCommentFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export enum CommentVisibility {
  HIDDEN = "HIDDEN",
  VISIBLE = "VISIBLE",
}

export type ContentTag = {
  __typename?: "ContentTag";
  createdAt: Scalars["AWSDateTime"]["output"];
  id: Scalars["ID"]["output"];
  medias?: Maybe<ModelMediaContentTagConnection>;
  name: Scalars["String"]["output"];
  updatedAt: Scalars["AWSDateTime"]["output"];
};

export type ContentTagMediasArgs = {
  filter?: InputMaybe<ModelMediaContentTagFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type CreateAssetInput = {
  assetType?: InputMaybe<AssetType>;
  id?: InputMaybe<Scalars["ID"]["input"]>;
  locator: Scalars["String"]["input"];
  mediaId: Scalars["ID"]["input"];
  title?: InputMaybe<Scalars["String"]["input"]>;
};

export type CreateCarouselCardInput = {
  carouselCardImageId?: InputMaybe<Scalars["ID"]["input"]>;
  description?: InputMaybe<Scalars["String"]["input"]>;
  id?: InputMaybe<Scalars["ID"]["input"]>;
  order: Scalars["Int"]["input"];
  title?: InputMaybe<Scalars["String"]["input"]>;
  type: CarouselCardType;
};

export type CreateCommentInput = {
  authorID?: InputMaybe<Scalars["ID"]["input"]>;
  commentAuthorId?: InputMaybe<Scalars["ID"]["input"]>;
  commentRepliesId?: InputMaybe<Scalars["ID"]["input"]>;
  commentVisibility?: InputMaybe<CommentVisibility>;
  content?: InputMaybe<Scalars["String"]["input"]>;
  id?: InputMaybe<Scalars["ID"]["input"]>;
  mediaId: Scalars["ID"]["input"];
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type CreateContentTagInput = {
  id?: InputMaybe<Scalars["ID"]["input"]>;
  name: Scalars["String"]["input"];
};

export type CreateImageInput = {
  height?: InputMaybe<Scalars["Int"]["input"]>;
  id?: InputMaybe<Scalars["ID"]["input"]>;
  imageType: ImageType;
  mediaImagesId?: InputMaybe<Scalars["ID"]["input"]>;
  shareImagesId?: InputMaybe<Scalars["ID"]["input"]>;
  url: Scalars["AWSURL"]["input"];
  width?: InputMaybe<Scalars["Int"]["input"]>;
};

export type CreateMediaContentTagInput = {
  contentTagId: Scalars["ID"]["input"];
  id?: InputMaybe<Scalars["ID"]["input"]>;
  mediaId: Scalars["ID"]["input"];
};

export type CreateMediaInput = {
  category?: InputMaybe<Scalars["String"]["input"]>;
  description?: InputMaybe<Scalars["String"]["input"]>;
  duration?: InputMaybe<Scalars["Int"]["input"]>;
  id?: InputMaybe<Scalars["ID"]["input"]>;
  mediaChildRelationshipsId?: InputMaybe<Scalars["ID"]["input"]>;
  mediaParentRelationshipsId?: InputMaybe<Scalars["ID"]["input"]>;
  mediaRelationshipsMediasId?: InputMaybe<Scalars["ID"]["input"]>;
  mediaShareContentId?: InputMaybe<Scalars["ID"]["input"]>;
  mediaType: MediaType;
  mediaVisibility?: InputMaybe<MediaVisibility>;
  publishAt?: InputMaybe<Scalars["AWSDate"]["input"]>;
  slugId: Scalars["String"]["input"];
  subtitle?: InputMaybe<Scalars["String"]["input"]>;
  title: Scalars["String"]["input"];
  validUntil?: InputMaybe<Scalars["AWSDate"]["input"]>;
};

export type CreateMediaLikesInput = {
  id?: InputMaybe<Scalars["ID"]["input"]>;
  mediaId: Scalars["ID"]["input"];
  userProfileId: Scalars["ID"]["input"];
};

export type CreateMediaRelationshipsInput = {
  id?: InputMaybe<Scalars["ID"]["input"]>;
};

export type CreateNoteInput = {
  content: Scalars["String"]["input"];
  id?: InputMaybe<Scalars["ID"]["input"]>;
  mediaTime?: InputMaybe<Scalars["Int"]["input"]>;
  noteMediaId?: InputMaybe<Scalars["ID"]["input"]>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type CreateShareInput = {
  description: Scalars["String"]["input"];
  id?: InputMaybe<Scalars["ID"]["input"]>;
  title: Scalars["String"]["input"];
};

export type CreateUserProfileInput = {
  commentLikesId?: InputMaybe<Scalars["ID"]["input"]>;
  displayName: Scalars["String"]["input"];
  id?: InputMaybe<Scalars["ID"]["input"]>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
  profilePic?: InputMaybe<Scalars["AWSURL"]["input"]>;
  socialMediaLinks?: InputMaybe<SocialMediaLinksInput>;
};

export type DeleteAssetInput = {
  id: Scalars["ID"]["input"];
};

export type DeleteCarouselCardInput = {
  order: Scalars["Int"]["input"];
  type: CarouselCardType;
};

export type DeleteCommentInput = {
  id: Scalars["ID"]["input"];
};

export type DeleteContentTagInput = {
  id: Scalars["ID"]["input"];
};

export type DeleteImageInput = {
  id: Scalars["ID"]["input"];
};

export type DeleteMediaContentTagInput = {
  id: Scalars["ID"]["input"];
};

export type DeleteMediaInput = {
  id: Scalars["ID"]["input"];
};

export type DeleteMediaLikesInput = {
  id: Scalars["ID"]["input"];
};

export type DeleteMediaRelationshipsInput = {
  id: Scalars["ID"]["input"];
};

export type DeleteNoteInput = {
  id: Scalars["ID"]["input"];
};

export type DeleteShareInput = {
  id: Scalars["ID"]["input"];
};

export type DeleteUserProfileInput = {
  id: Scalars["ID"]["input"];
};

export type Image = {
  __typename?: "Image";
  createdAt: Scalars["AWSDateTime"]["output"];
  height?: Maybe<Scalars["Int"]["output"]>;
  id: Scalars["ID"]["output"];
  imageType: ImageType;
  mediaImagesId?: Maybe<Scalars["ID"]["output"]>;
  shareImagesId?: Maybe<Scalars["ID"]["output"]>;
  updatedAt: Scalars["AWSDateTime"]["output"];
  url: Scalars["AWSURL"]["output"];
  width?: Maybe<Scalars["Int"]["output"]>;
};

export enum ImageType {
  BACKGROUND = "BACKGROUND",
  BANNER = "BANNER",
  LANDSCAPE = "LANDSCAPE",
  PORTRAIT = "PORTRAIT",
  THUMBNAIL = "THUMBNAIL",
  TITLE = "TITLE",
}

export type Media = {
  __typename?: "Media";
  category?: Maybe<Scalars["String"]["output"]>;
  childRelationships?: Maybe<MediaRelationships>;
  comments?: Maybe<ModelCommentConnection>;
  createdAt: Scalars["AWSDateTime"]["output"];
  description?: Maybe<Scalars["String"]["output"]>;
  duration?: Maybe<Scalars["Int"]["output"]>;
  id: Scalars["ID"]["output"];
  images?: Maybe<ModelImageConnection>;
  likes?: Maybe<ModelMediaLikesConnection>;
  mediaChildRelationshipsId?: Maybe<Scalars["ID"]["output"]>;
  mediaParentRelationshipsId?: Maybe<Scalars["ID"]["output"]>;
  mediaRelationshipsMediasId?: Maybe<Scalars["ID"]["output"]>;
  mediaShareContentId?: Maybe<Scalars["ID"]["output"]>;
  mediaType: MediaType;
  mediaVisibility?: Maybe<MediaVisibility>;
  parentRelationships?: Maybe<MediaRelationships>;
  playbackContents?: Maybe<ModelAssetConnection>;
  publishAt?: Maybe<Scalars["AWSDate"]["output"]>;
  shareContent?: Maybe<Share>;
  slugId: Scalars["String"]["output"];
  subtitle?: Maybe<Scalars["String"]["output"]>;
  tags?: Maybe<ModelMediaContentTagConnection>;
  title: Scalars["String"]["output"];
  updatedAt: Scalars["AWSDateTime"]["output"];
  validUntil?: Maybe<Scalars["AWSDate"]["output"]>;
};

export type MediaCommentsArgs = {
  filter?: InputMaybe<ModelCommentFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type MediaImagesArgs = {
  filter?: InputMaybe<ModelImageFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type MediaLikesArgs = {
  filter?: InputMaybe<ModelMediaLikesFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type MediaPlaybackContentsArgs = {
  filter?: InputMaybe<ModelAssetFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type MediaTagsArgs = {
  filter?: InputMaybe<ModelMediaContentTagFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type MediaContentTag = {
  __typename?: "MediaContentTag";
  contentTag: ContentTag;
  contentTagId: Scalars["ID"]["output"];
  createdAt: Scalars["AWSDateTime"]["output"];
  id: Scalars["ID"]["output"];
  media: Media;
  mediaId: Scalars["ID"]["output"];
  updatedAt: Scalars["AWSDateTime"]["output"];
};

export type MediaLikes = {
  __typename?: "MediaLikes";
  createdAt: Scalars["AWSDateTime"]["output"];
  id: Scalars["ID"]["output"];
  media: Media;
  mediaId: Scalars["ID"]["output"];
  owner?: Maybe<Scalars["String"]["output"]>;
  updatedAt: Scalars["AWSDateTime"]["output"];
  userProfile: UserProfile;
  userProfileId: Scalars["ID"]["output"];
};

export type MediaRelationships = {
  __typename?: "MediaRelationships";
  createdAt: Scalars["AWSDateTime"]["output"];
  id: Scalars["ID"]["output"];
  medias?: Maybe<ModelMediaConnection>;
  updatedAt: Scalars["AWSDateTime"]["output"];
};

export type MediaRelationshipsMediasArgs = {
  filter?: InputMaybe<ModelMediaFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export enum MediaType {
  COURSE = "COURSE",
  COURSE_CHAPTER = "COURSE_CHAPTER",
  COURSE_LESSON = "COURSE_LESSON",
  DAILYFIRE = "DAILYFIRE",
  FEATURED_VIDEO = "FEATURED_VIDEO",
  REPLAY = "REPLAY",
}

export enum MediaVisibility {
  PRIVATE = "PRIVATE",
  PUBLIC = "PUBLIC",
  UNLISTED = "UNLISTED",
}

export type ModelAssetConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelAssetConditionInput>>>;
  assetType?: InputMaybe<ModelAssetTypeInput>;
  locator?: InputMaybe<ModelStringInput>;
  mediaId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelAssetConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelAssetConditionInput>>>;
  title?: InputMaybe<ModelStringInput>;
};

export type ModelAssetConnection = {
  __typename?: "ModelAssetConnection";
  items: Array<Maybe<Asset>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelAssetFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelAssetFilterInput>>>;
  assetType?: InputMaybe<ModelAssetTypeInput>;
  locator?: InputMaybe<ModelStringInput>;
  mediaId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelAssetFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelAssetFilterInput>>>;
  title?: InputMaybe<ModelStringInput>;
};

export type ModelAssetTypeInput = {
  eq?: InputMaybe<AssetType>;
  ne?: InputMaybe<AssetType>;
};

export enum ModelAttributeTypes {
  NULL = "_null",
  BINARY = "binary",
  BINARY_SET = "binarySet",
  BOOL = "bool",
  LIST = "list",
  MAP = "map",
  NUMBER = "number",
  NUMBER_SET = "numberSet",
  STRING = "string",
  STRING_SET = "stringSet",
}

export type ModelBooleanInput = {
  attributeExists?: InputMaybe<Scalars["Boolean"]["input"]>;
  attributeType?: InputMaybe<ModelAttributeTypes>;
  eq?: InputMaybe<Scalars["Boolean"]["input"]>;
  ne?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type ModelCarouselCardConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelCarouselCardConditionInput>>>;
  carouselCardImageId?: InputMaybe<ModelIdInput>;
  description?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelCarouselCardConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelCarouselCardConditionInput>>>;
  title?: InputMaybe<ModelStringInput>;
};

export type ModelCarouselCardConnection = {
  __typename?: "ModelCarouselCardConnection";
  items: Array<Maybe<CarouselCard>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelCarouselCardFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelCarouselCardFilterInput>>>;
  carouselCardImageId?: InputMaybe<ModelIdInput>;
  description?: InputMaybe<ModelStringInput>;
  id?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelCarouselCardFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelCarouselCardFilterInput>>>;
  order?: InputMaybe<ModelIntInput>;
  title?: InputMaybe<ModelStringInput>;
  type?: InputMaybe<ModelCarouselCardTypeInput>;
};

export type ModelCarouselCardTypeInput = {
  eq?: InputMaybe<CarouselCardType>;
  ne?: InputMaybe<CarouselCardType>;
};

export type ModelCommentConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelCommentConditionInput>>>;
  authorID?: InputMaybe<ModelIdInput>;
  commentAuthorId?: InputMaybe<ModelIdInput>;
  commentRepliesId?: InputMaybe<ModelIdInput>;
  commentVisibility?: InputMaybe<ModelCommentVisibilityInput>;
  content?: InputMaybe<ModelStringInput>;
  mediaId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelCommentConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelCommentConditionInput>>>;
  owner?: InputMaybe<ModelStringInput>;
};

export type ModelCommentConnection = {
  __typename?: "ModelCommentConnection";
  items: Array<Maybe<Comment>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelCommentFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelCommentFilterInput>>>;
  authorID?: InputMaybe<ModelIdInput>;
  commentAuthorId?: InputMaybe<ModelIdInput>;
  commentRepliesId?: InputMaybe<ModelIdInput>;
  commentVisibility?: InputMaybe<ModelCommentVisibilityInput>;
  content?: InputMaybe<ModelStringInput>;
  id?: InputMaybe<ModelIdInput>;
  mediaId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelCommentFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelCommentFilterInput>>>;
  owner?: InputMaybe<ModelStringInput>;
};

export type ModelCommentVisibilityInput = {
  eq?: InputMaybe<CommentVisibility>;
  ne?: InputMaybe<CommentVisibility>;
};

export type ModelContentTagConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelContentTagConditionInput>>>;
  name?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelContentTagConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelContentTagConditionInput>>>;
};

export type ModelContentTagConnection = {
  __typename?: "ModelContentTagConnection";
  items: Array<Maybe<ContentTag>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelContentTagFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelContentTagFilterInput>>>;
  id?: InputMaybe<ModelIdInput>;
  name?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelContentTagFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelContentTagFilterInput>>>;
};

export type ModelFloatInput = {
  attributeExists?: InputMaybe<Scalars["Boolean"]["input"]>;
  attributeType?: InputMaybe<ModelAttributeTypes>;
  between?: InputMaybe<Array<InputMaybe<Scalars["Float"]["input"]>>>;
  eq?: InputMaybe<Scalars["Float"]["input"]>;
  ge?: InputMaybe<Scalars["Float"]["input"]>;
  gt?: InputMaybe<Scalars["Float"]["input"]>;
  le?: InputMaybe<Scalars["Float"]["input"]>;
  lt?: InputMaybe<Scalars["Float"]["input"]>;
  ne?: InputMaybe<Scalars["Float"]["input"]>;
};

export type ModelIdInput = {
  attributeExists?: InputMaybe<Scalars["Boolean"]["input"]>;
  attributeType?: InputMaybe<ModelAttributeTypes>;
  beginsWith?: InputMaybe<Scalars["ID"]["input"]>;
  between?: InputMaybe<Array<InputMaybe<Scalars["ID"]["input"]>>>;
  contains?: InputMaybe<Scalars["ID"]["input"]>;
  eq?: InputMaybe<Scalars["ID"]["input"]>;
  ge?: InputMaybe<Scalars["ID"]["input"]>;
  gt?: InputMaybe<Scalars["ID"]["input"]>;
  le?: InputMaybe<Scalars["ID"]["input"]>;
  lt?: InputMaybe<Scalars["ID"]["input"]>;
  ne?: InputMaybe<Scalars["ID"]["input"]>;
  notContains?: InputMaybe<Scalars["ID"]["input"]>;
  size?: InputMaybe<ModelSizeInput>;
};

export type ModelImageConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelImageConditionInput>>>;
  height?: InputMaybe<ModelIntInput>;
  imageType?: InputMaybe<ModelImageTypeInput>;
  mediaImagesId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelImageConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelImageConditionInput>>>;
  shareImagesId?: InputMaybe<ModelIdInput>;
  url?: InputMaybe<ModelStringInput>;
  width?: InputMaybe<ModelIntInput>;
};

export type ModelImageConnection = {
  __typename?: "ModelImageConnection";
  items: Array<Maybe<Image>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelImageFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelImageFilterInput>>>;
  height?: InputMaybe<ModelIntInput>;
  id?: InputMaybe<ModelIdInput>;
  imageType?: InputMaybe<ModelImageTypeInput>;
  mediaImagesId?: InputMaybe<ModelIdInput>;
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
  attributeExists?: InputMaybe<Scalars["Boolean"]["input"]>;
  attributeType?: InputMaybe<ModelAttributeTypes>;
  between?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  eq?: InputMaybe<Scalars["Int"]["input"]>;
  ge?: InputMaybe<Scalars["Int"]["input"]>;
  gt?: InputMaybe<Scalars["Int"]["input"]>;
  le?: InputMaybe<Scalars["Int"]["input"]>;
  lt?: InputMaybe<Scalars["Int"]["input"]>;
  ne?: InputMaybe<Scalars["Int"]["input"]>;
};

export type ModelIntKeyConditionInput = {
  between?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  eq?: InputMaybe<Scalars["Int"]["input"]>;
  ge?: InputMaybe<Scalars["Int"]["input"]>;
  gt?: InputMaybe<Scalars["Int"]["input"]>;
  le?: InputMaybe<Scalars["Int"]["input"]>;
  lt?: InputMaybe<Scalars["Int"]["input"]>;
};

export type ModelMediaConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelMediaConditionInput>>>;
  category?: InputMaybe<ModelStringInput>;
  description?: InputMaybe<ModelStringInput>;
  duration?: InputMaybe<ModelIntInput>;
  mediaChildRelationshipsId?: InputMaybe<ModelIdInput>;
  mediaParentRelationshipsId?: InputMaybe<ModelIdInput>;
  mediaRelationshipsMediasId?: InputMaybe<ModelIdInput>;
  mediaShareContentId?: InputMaybe<ModelIdInput>;
  mediaType?: InputMaybe<ModelMediaTypeInput>;
  mediaVisibility?: InputMaybe<ModelMediaVisibilityInput>;
  not?: InputMaybe<ModelMediaConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelMediaConditionInput>>>;
  publishAt?: InputMaybe<ModelStringInput>;
  slugId?: InputMaybe<ModelStringInput>;
  subtitle?: InputMaybe<ModelStringInput>;
  title?: InputMaybe<ModelStringInput>;
  validUntil?: InputMaybe<ModelStringInput>;
};

export type ModelMediaConnection = {
  __typename?: "ModelMediaConnection";
  items: Array<Maybe<Media>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelMediaContentTagConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelMediaContentTagConditionInput>>>;
  contentTagId?: InputMaybe<ModelIdInput>;
  mediaId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelMediaContentTagConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelMediaContentTagConditionInput>>>;
};

export type ModelMediaContentTagConnection = {
  __typename?: "ModelMediaContentTagConnection";
  items: Array<Maybe<MediaContentTag>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelMediaContentTagFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelMediaContentTagFilterInput>>>;
  contentTagId?: InputMaybe<ModelIdInput>;
  id?: InputMaybe<ModelIdInput>;
  mediaId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelMediaContentTagFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelMediaContentTagFilterInput>>>;
};

export type ModelMediaFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelMediaFilterInput>>>;
  category?: InputMaybe<ModelStringInput>;
  description?: InputMaybe<ModelStringInput>;
  duration?: InputMaybe<ModelIntInput>;
  id?: InputMaybe<ModelIdInput>;
  mediaChildRelationshipsId?: InputMaybe<ModelIdInput>;
  mediaParentRelationshipsId?: InputMaybe<ModelIdInput>;
  mediaRelationshipsMediasId?: InputMaybe<ModelIdInput>;
  mediaShareContentId?: InputMaybe<ModelIdInput>;
  mediaType?: InputMaybe<ModelMediaTypeInput>;
  mediaVisibility?: InputMaybe<ModelMediaVisibilityInput>;
  not?: InputMaybe<ModelMediaFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelMediaFilterInput>>>;
  publishAt?: InputMaybe<ModelStringInput>;
  slugId?: InputMaybe<ModelStringInput>;
  subtitle?: InputMaybe<ModelStringInput>;
  title?: InputMaybe<ModelStringInput>;
  validUntil?: InputMaybe<ModelStringInput>;
};

export type ModelMediaLikesConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelMediaLikesConditionInput>>>;
  mediaId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelMediaLikesConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelMediaLikesConditionInput>>>;
  userProfileId?: InputMaybe<ModelIdInput>;
};

export type ModelMediaLikesConnection = {
  __typename?: "ModelMediaLikesConnection";
  items: Array<Maybe<MediaLikes>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelMediaLikesFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelMediaLikesFilterInput>>>;
  id?: InputMaybe<ModelIdInput>;
  mediaId?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelMediaLikesFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelMediaLikesFilterInput>>>;
  userProfileId?: InputMaybe<ModelIdInput>;
};

export type ModelMediaRelationshipsConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelMediaRelationshipsConditionInput>>>;
  not?: InputMaybe<ModelMediaRelationshipsConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelMediaRelationshipsConditionInput>>>;
};

export type ModelMediaRelationshipsConnection = {
  __typename?: "ModelMediaRelationshipsConnection";
  items: Array<Maybe<MediaRelationships>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelMediaRelationshipsFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelMediaRelationshipsFilterInput>>>;
  not?: InputMaybe<ModelMediaRelationshipsFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelMediaRelationshipsFilterInput>>>;
};

export type ModelMediaTypeInput = {
  eq?: InputMaybe<MediaType>;
  ne?: InputMaybe<MediaType>;
};

export type ModelMediaVisibilityInput = {
  eq?: InputMaybe<MediaVisibility>;
  ne?: InputMaybe<MediaVisibility>;
};

export type ModelNoteConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelNoteConditionInput>>>;
  content?: InputMaybe<ModelStringInput>;
  mediaTime?: InputMaybe<ModelIntInput>;
  not?: InputMaybe<ModelNoteConditionInput>;
  noteMediaId?: InputMaybe<ModelIdInput>;
  or?: InputMaybe<Array<InputMaybe<ModelNoteConditionInput>>>;
  owner?: InputMaybe<ModelStringInput>;
};

export type ModelNoteConnection = {
  __typename?: "ModelNoteConnection";
  items: Array<Maybe<Note>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelNoteFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelNoteFilterInput>>>;
  content?: InputMaybe<ModelStringInput>;
  id?: InputMaybe<ModelIdInput>;
  mediaTime?: InputMaybe<ModelIntInput>;
  not?: InputMaybe<ModelNoteFilterInput>;
  noteMediaId?: InputMaybe<ModelIdInput>;
  or?: InputMaybe<Array<InputMaybe<ModelNoteFilterInput>>>;
  owner?: InputMaybe<ModelStringInput>;
};

export type ModelShareConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelShareConditionInput>>>;
  description?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelShareConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelShareConditionInput>>>;
  title?: InputMaybe<ModelStringInput>;
};

export type ModelShareConnection = {
  __typename?: "ModelShareConnection";
  items: Array<Maybe<Share>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelShareFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelShareFilterInput>>>;
  description?: InputMaybe<ModelStringInput>;
  id?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelShareFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelShareFilterInput>>>;
  title?: InputMaybe<ModelStringInput>;
};

export type ModelSizeInput = {
  between?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  eq?: InputMaybe<Scalars["Int"]["input"]>;
  ge?: InputMaybe<Scalars["Int"]["input"]>;
  gt?: InputMaybe<Scalars["Int"]["input"]>;
  le?: InputMaybe<Scalars["Int"]["input"]>;
  lt?: InputMaybe<Scalars["Int"]["input"]>;
  ne?: InputMaybe<Scalars["Int"]["input"]>;
};

export enum ModelSortDirection {
  ASC = "ASC",
  DESC = "DESC",
}

export type ModelStringInput = {
  attributeExists?: InputMaybe<Scalars["Boolean"]["input"]>;
  attributeType?: InputMaybe<ModelAttributeTypes>;
  beginsWith?: InputMaybe<Scalars["String"]["input"]>;
  between?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  contains?: InputMaybe<Scalars["String"]["input"]>;
  eq?: InputMaybe<Scalars["String"]["input"]>;
  ge?: InputMaybe<Scalars["String"]["input"]>;
  gt?: InputMaybe<Scalars["String"]["input"]>;
  le?: InputMaybe<Scalars["String"]["input"]>;
  lt?: InputMaybe<Scalars["String"]["input"]>;
  ne?: InputMaybe<Scalars["String"]["input"]>;
  notContains?: InputMaybe<Scalars["String"]["input"]>;
  size?: InputMaybe<ModelSizeInput>;
};

export type ModelSubscriptionAssetFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionAssetFilterInput>>>;
  assetType?: InputMaybe<ModelSubscriptionStringInput>;
  locator?: InputMaybe<ModelSubscriptionStringInput>;
  mediaId?: InputMaybe<ModelSubscriptionIdInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionAssetFilterInput>>>;
  title?: InputMaybe<ModelSubscriptionStringInput>;
};

export type ModelSubscriptionBooleanInput = {
  eq?: InputMaybe<Scalars["Boolean"]["input"]>;
  ne?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type ModelSubscriptionCarouselCardFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionCarouselCardFilterInput>>>;
  description?: InputMaybe<ModelSubscriptionStringInput>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionCarouselCardFilterInput>>>;
  order?: InputMaybe<ModelSubscriptionIntInput>;
  title?: InputMaybe<ModelSubscriptionStringInput>;
  type?: InputMaybe<ModelSubscriptionStringInput>;
};

export type ModelSubscriptionCommentFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionCommentFilterInput>>>;
  authorID?: InputMaybe<ModelSubscriptionIdInput>;
  commentVisibility?: InputMaybe<ModelSubscriptionStringInput>;
  content?: InputMaybe<ModelSubscriptionStringInput>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  mediaId?: InputMaybe<ModelSubscriptionIdInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionCommentFilterInput>>>;
};

export type ModelSubscriptionContentTagFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionContentTagFilterInput>>>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  name?: InputMaybe<ModelSubscriptionStringInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionContentTagFilterInput>>>;
};

export type ModelSubscriptionFloatInput = {
  between?: InputMaybe<Array<InputMaybe<Scalars["Float"]["input"]>>>;
  eq?: InputMaybe<Scalars["Float"]["input"]>;
  ge?: InputMaybe<Scalars["Float"]["input"]>;
  gt?: InputMaybe<Scalars["Float"]["input"]>;
  in?: InputMaybe<Array<InputMaybe<Scalars["Float"]["input"]>>>;
  le?: InputMaybe<Scalars["Float"]["input"]>;
  lt?: InputMaybe<Scalars["Float"]["input"]>;
  ne?: InputMaybe<Scalars["Float"]["input"]>;
  notIn?: InputMaybe<Array<InputMaybe<Scalars["Float"]["input"]>>>;
};

export type ModelSubscriptionIdInput = {
  beginsWith?: InputMaybe<Scalars["ID"]["input"]>;
  between?: InputMaybe<Array<InputMaybe<Scalars["ID"]["input"]>>>;
  contains?: InputMaybe<Scalars["ID"]["input"]>;
  eq?: InputMaybe<Scalars["ID"]["input"]>;
  ge?: InputMaybe<Scalars["ID"]["input"]>;
  gt?: InputMaybe<Scalars["ID"]["input"]>;
  in?: InputMaybe<Array<InputMaybe<Scalars["ID"]["input"]>>>;
  le?: InputMaybe<Scalars["ID"]["input"]>;
  lt?: InputMaybe<Scalars["ID"]["input"]>;
  ne?: InputMaybe<Scalars["ID"]["input"]>;
  notContains?: InputMaybe<Scalars["ID"]["input"]>;
  notIn?: InputMaybe<Array<InputMaybe<Scalars["ID"]["input"]>>>;
};

export type ModelSubscriptionImageFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionImageFilterInput>>>;
  height?: InputMaybe<ModelSubscriptionIntInput>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  imageType?: InputMaybe<ModelSubscriptionStringInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionImageFilterInput>>>;
  url?: InputMaybe<ModelSubscriptionStringInput>;
  width?: InputMaybe<ModelSubscriptionIntInput>;
};

export type ModelSubscriptionIntInput = {
  between?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  eq?: InputMaybe<Scalars["Int"]["input"]>;
  ge?: InputMaybe<Scalars["Int"]["input"]>;
  gt?: InputMaybe<Scalars["Int"]["input"]>;
  in?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  le?: InputMaybe<Scalars["Int"]["input"]>;
  lt?: InputMaybe<Scalars["Int"]["input"]>;
  ne?: InputMaybe<Scalars["Int"]["input"]>;
  notIn?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
};

export type ModelSubscriptionMediaContentTagFilterInput = {
  and?: InputMaybe<
    Array<InputMaybe<ModelSubscriptionMediaContentTagFilterInput>>
  >;
  contentTagId?: InputMaybe<ModelSubscriptionIdInput>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  mediaId?: InputMaybe<ModelSubscriptionIdInput>;
  or?: InputMaybe<
    Array<InputMaybe<ModelSubscriptionMediaContentTagFilterInput>>
  >;
};

export type ModelSubscriptionMediaFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionMediaFilterInput>>>;
  category?: InputMaybe<ModelSubscriptionStringInput>;
  description?: InputMaybe<ModelSubscriptionStringInput>;
  duration?: InputMaybe<ModelSubscriptionIntInput>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  mediaType?: InputMaybe<ModelSubscriptionStringInput>;
  mediaVisibility?: InputMaybe<ModelSubscriptionStringInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionMediaFilterInput>>>;
  publishAt?: InputMaybe<ModelSubscriptionStringInput>;
  slugId?: InputMaybe<ModelSubscriptionStringInput>;
  subtitle?: InputMaybe<ModelSubscriptionStringInput>;
  title?: InputMaybe<ModelSubscriptionStringInput>;
  validUntil?: InputMaybe<ModelSubscriptionStringInput>;
};

export type ModelSubscriptionMediaLikesFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionMediaLikesFilterInput>>>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  mediaId?: InputMaybe<ModelSubscriptionIdInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionMediaLikesFilterInput>>>;
  userProfileId?: InputMaybe<ModelSubscriptionIdInput>;
};

export type ModelSubscriptionMediaRelationshipsFilterInput = {
  and?: InputMaybe<
    Array<InputMaybe<ModelSubscriptionMediaRelationshipsFilterInput>>
  >;
  or?: InputMaybe<
    Array<InputMaybe<ModelSubscriptionMediaRelationshipsFilterInput>>
  >;
};

export type ModelSubscriptionNoteFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionNoteFilterInput>>>;
  content?: InputMaybe<ModelSubscriptionStringInput>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  mediaTime?: InputMaybe<ModelSubscriptionIntInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionNoteFilterInput>>>;
};

export type ModelSubscriptionShareFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionShareFilterInput>>>;
  description?: InputMaybe<ModelSubscriptionStringInput>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionShareFilterInput>>>;
  title?: InputMaybe<ModelSubscriptionStringInput>;
};

export type ModelSubscriptionStringInput = {
  beginsWith?: InputMaybe<Scalars["String"]["input"]>;
  between?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  contains?: InputMaybe<Scalars["String"]["input"]>;
  eq?: InputMaybe<Scalars["String"]["input"]>;
  ge?: InputMaybe<Scalars["String"]["input"]>;
  gt?: InputMaybe<Scalars["String"]["input"]>;
  in?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  le?: InputMaybe<Scalars["String"]["input"]>;
  lt?: InputMaybe<Scalars["String"]["input"]>;
  ne?: InputMaybe<Scalars["String"]["input"]>;
  notContains?: InputMaybe<Scalars["String"]["input"]>;
  notIn?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
};

export type ModelSubscriptionUserProfileFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelSubscriptionUserProfileFilterInput>>>;
  displayName?: InputMaybe<ModelSubscriptionStringInput>;
  id?: InputMaybe<ModelSubscriptionIdInput>;
  or?: InputMaybe<Array<InputMaybe<ModelSubscriptionUserProfileFilterInput>>>;
  profilePic?: InputMaybe<ModelSubscriptionStringInput>;
};

export type ModelUserProfileConditionInput = {
  and?: InputMaybe<Array<InputMaybe<ModelUserProfileConditionInput>>>;
  commentLikesId?: InputMaybe<ModelIdInput>;
  displayName?: InputMaybe<ModelStringInput>;
  not?: InputMaybe<ModelUserProfileConditionInput>;
  or?: InputMaybe<Array<InputMaybe<ModelUserProfileConditionInput>>>;
  owner?: InputMaybe<ModelStringInput>;
  profilePic?: InputMaybe<ModelStringInput>;
};

export type ModelUserProfileConnection = {
  __typename?: "ModelUserProfileConnection";
  items: Array<Maybe<UserProfile>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
};

export type ModelUserProfileFilterInput = {
  and?: InputMaybe<Array<InputMaybe<ModelUserProfileFilterInput>>>;
  commentLikesId?: InputMaybe<ModelIdInput>;
  displayName?: InputMaybe<ModelStringInput>;
  id?: InputMaybe<ModelIdInput>;
  not?: InputMaybe<ModelUserProfileFilterInput>;
  or?: InputMaybe<Array<InputMaybe<ModelUserProfileFilterInput>>>;
  owner?: InputMaybe<ModelStringInput>;
  profilePic?: InputMaybe<ModelStringInput>;
};

export type Mutation = {
  __typename?: "Mutation";
  createAsset?: Maybe<Asset>;
  createCarouselCard?: Maybe<CarouselCard>;
  createComment?: Maybe<Comment>;
  createContentTag?: Maybe<ContentTag>;
  createImage?: Maybe<Image>;
  createMedia?: Maybe<Media>;
  createMediaContentTag?: Maybe<MediaContentTag>;
  createMediaLikes?: Maybe<MediaLikes>;
  createMediaRelationships?: Maybe<MediaRelationships>;
  createNote?: Maybe<Note>;
  createShare?: Maybe<Share>;
  createUserProfile?: Maybe<UserProfile>;
  deleteAsset?: Maybe<Asset>;
  deleteCarouselCard?: Maybe<CarouselCard>;
  deleteComment?: Maybe<Comment>;
  deleteContentTag?: Maybe<ContentTag>;
  deleteImage?: Maybe<Image>;
  deleteMedia?: Maybe<Media>;
  deleteMediaContentTag?: Maybe<MediaContentTag>;
  deleteMediaLikes?: Maybe<MediaLikes>;
  deleteMediaRelationships?: Maybe<MediaRelationships>;
  deleteNote?: Maybe<Note>;
  deleteShare?: Maybe<Share>;
  deleteUserProfile?: Maybe<UserProfile>;
  updateAsset?: Maybe<Asset>;
  updateCarouselCard?: Maybe<CarouselCard>;
  updateComment?: Maybe<Comment>;
  updateContentTag?: Maybe<ContentTag>;
  updateImage?: Maybe<Image>;
  updateMedia?: Maybe<Media>;
  updateMediaContentTag?: Maybe<MediaContentTag>;
  updateMediaLikes?: Maybe<MediaLikes>;
  updateMediaRelationships?: Maybe<MediaRelationships>;
  updateNote?: Maybe<Note>;
  updateShare?: Maybe<Share>;
  updateUserProfile?: Maybe<UserProfile>;
};

export type MutationCreateAssetArgs = {
  condition?: InputMaybe<ModelAssetConditionInput>;
  input: CreateAssetInput;
};

export type MutationCreateCarouselCardArgs = {
  condition?: InputMaybe<ModelCarouselCardConditionInput>;
  input: CreateCarouselCardInput;
};

export type MutationCreateCommentArgs = {
  condition?: InputMaybe<ModelCommentConditionInput>;
  input: CreateCommentInput;
};

export type MutationCreateContentTagArgs = {
  condition?: InputMaybe<ModelContentTagConditionInput>;
  input: CreateContentTagInput;
};

export type MutationCreateImageArgs = {
  condition?: InputMaybe<ModelImageConditionInput>;
  input: CreateImageInput;
};

export type MutationCreateMediaArgs = {
  condition?: InputMaybe<ModelMediaConditionInput>;
  input: CreateMediaInput;
};

export type MutationCreateMediaContentTagArgs = {
  condition?: InputMaybe<ModelMediaContentTagConditionInput>;
  input: CreateMediaContentTagInput;
};

export type MutationCreateMediaLikesArgs = {
  condition?: InputMaybe<ModelMediaLikesConditionInput>;
  input: CreateMediaLikesInput;
};

export type MutationCreateMediaRelationshipsArgs = {
  condition?: InputMaybe<ModelMediaRelationshipsConditionInput>;
  input: CreateMediaRelationshipsInput;
};

export type MutationCreateNoteArgs = {
  condition?: InputMaybe<ModelNoteConditionInput>;
  input: CreateNoteInput;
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

export type MutationDeleteCarouselCardArgs = {
  condition?: InputMaybe<ModelCarouselCardConditionInput>;
  input: DeleteCarouselCardInput;
};

export type MutationDeleteCommentArgs = {
  condition?: InputMaybe<ModelCommentConditionInput>;
  input: DeleteCommentInput;
};

export type MutationDeleteContentTagArgs = {
  condition?: InputMaybe<ModelContentTagConditionInput>;
  input: DeleteContentTagInput;
};

export type MutationDeleteImageArgs = {
  condition?: InputMaybe<ModelImageConditionInput>;
  input: DeleteImageInput;
};

export type MutationDeleteMediaArgs = {
  condition?: InputMaybe<ModelMediaConditionInput>;
  input: DeleteMediaInput;
};

export type MutationDeleteMediaContentTagArgs = {
  condition?: InputMaybe<ModelMediaContentTagConditionInput>;
  input: DeleteMediaContentTagInput;
};

export type MutationDeleteMediaLikesArgs = {
  condition?: InputMaybe<ModelMediaLikesConditionInput>;
  input: DeleteMediaLikesInput;
};

export type MutationDeleteMediaRelationshipsArgs = {
  condition?: InputMaybe<ModelMediaRelationshipsConditionInput>;
  input: DeleteMediaRelationshipsInput;
};

export type MutationDeleteNoteArgs = {
  condition?: InputMaybe<ModelNoteConditionInput>;
  input: DeleteNoteInput;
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

export type MutationUpdateCarouselCardArgs = {
  condition?: InputMaybe<ModelCarouselCardConditionInput>;
  input: UpdateCarouselCardInput;
};

export type MutationUpdateCommentArgs = {
  condition?: InputMaybe<ModelCommentConditionInput>;
  input: UpdateCommentInput;
};

export type MutationUpdateContentTagArgs = {
  condition?: InputMaybe<ModelContentTagConditionInput>;
  input: UpdateContentTagInput;
};

export type MutationUpdateImageArgs = {
  condition?: InputMaybe<ModelImageConditionInput>;
  input: UpdateImageInput;
};

export type MutationUpdateMediaArgs = {
  condition?: InputMaybe<ModelMediaConditionInput>;
  input: UpdateMediaInput;
};

export type MutationUpdateMediaContentTagArgs = {
  condition?: InputMaybe<ModelMediaContentTagConditionInput>;
  input: UpdateMediaContentTagInput;
};

export type MutationUpdateMediaLikesArgs = {
  condition?: InputMaybe<ModelMediaLikesConditionInput>;
  input: UpdateMediaLikesInput;
};

export type MutationUpdateMediaRelationshipsArgs = {
  condition?: InputMaybe<ModelMediaRelationshipsConditionInput>;
  input: UpdateMediaRelationshipsInput;
};

export type MutationUpdateNoteArgs = {
  condition?: InputMaybe<ModelNoteConditionInput>;
  input: UpdateNoteInput;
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
  __typename?: "Note";
  Media?: Maybe<Media>;
  content: Scalars["String"]["output"];
  createdAt: Scalars["AWSDateTime"]["output"];
  id: Scalars["ID"]["output"];
  mediaTime?: Maybe<Scalars["Int"]["output"]>;
  noteMediaId?: Maybe<Scalars["ID"]["output"]>;
  owner?: Maybe<Scalars["String"]["output"]>;
  updatedAt: Scalars["AWSDateTime"]["output"];
};

export type Query = {
  __typename?: "Query";
  assetsByMediaId?: Maybe<ModelAssetConnection>;
  commentsByMediaId?: Maybe<ModelCommentConnection>;
  getAsset?: Maybe<Asset>;
  getCarouselCard?: Maybe<CarouselCard>;
  getComment?: Maybe<Comment>;
  getContentTag?: Maybe<ContentTag>;
  getImage?: Maybe<Image>;
  getMedia?: Maybe<Media>;
  getMediaContentTag?: Maybe<MediaContentTag>;
  getMediaLikes?: Maybe<MediaLikes>;
  getMediaRelationships?: Maybe<MediaRelationships>;
  getNote?: Maybe<Note>;
  getShare?: Maybe<Share>;
  getUserProfile?: Maybe<UserProfile>;
  listAssets?: Maybe<ModelAssetConnection>;
  listCarouselCards?: Maybe<ModelCarouselCardConnection>;
  listComments?: Maybe<ModelCommentConnection>;
  listContentTags?: Maybe<ModelContentTagConnection>;
  listImages?: Maybe<ModelImageConnection>;
  listMedia?: Maybe<ModelMediaConnection>;
  listMediaContentTags?: Maybe<ModelMediaContentTagConnection>;
  listMediaLikes?: Maybe<ModelMediaLikesConnection>;
  listMediaRelationships?: Maybe<ModelMediaRelationshipsConnection>;
  listNotes?: Maybe<ModelNoteConnection>;
  listShares?: Maybe<ModelShareConnection>;
  listUserProfiles?: Maybe<ModelUserProfileConnection>;
  mediaContentTagsByContentTagId?: Maybe<ModelMediaContentTagConnection>;
  mediaContentTagsByMediaId?: Maybe<ModelMediaContentTagConnection>;
  mediaLikesByMediaId?: Maybe<ModelMediaLikesConnection>;
  mediaLikesByUserProfileId?: Maybe<ModelMediaLikesConnection>;
  searchMedia?: Maybe<SearchableMediaConnection>;
};

export type QueryAssetsByMediaIdArgs = {
  filter?: InputMaybe<ModelAssetFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  mediaId: Scalars["ID"]["input"];
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type QueryCommentsByMediaIdArgs = {
  filter?: InputMaybe<ModelCommentFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  mediaId: Scalars["ID"]["input"];
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type QueryGetAssetArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetCarouselCardArgs = {
  order: Scalars["Int"]["input"];
  type: CarouselCardType;
};

export type QueryGetCommentArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetContentTagArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetImageArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetMediaArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetMediaContentTagArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetMediaLikesArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetMediaRelationshipsArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetNoteArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetShareArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetUserProfileArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryListAssetsArgs = {
  filter?: InputMaybe<ModelAssetFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryListCarouselCardsArgs = {
  filter?: InputMaybe<ModelCarouselCardFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  order?: InputMaybe<ModelIntKeyConditionInput>;
  sortDirection?: InputMaybe<ModelSortDirection>;
  type?: InputMaybe<CarouselCardType>;
};

export type QueryListCommentsArgs = {
  filter?: InputMaybe<ModelCommentFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryListContentTagsArgs = {
  filter?: InputMaybe<ModelContentTagFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryListImagesArgs = {
  filter?: InputMaybe<ModelImageFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryListMediaArgs = {
  filter?: InputMaybe<ModelMediaFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryListMediaContentTagsArgs = {
  filter?: InputMaybe<ModelMediaContentTagFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryListMediaLikesArgs = {
  filter?: InputMaybe<ModelMediaLikesFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryListMediaRelationshipsArgs = {
  filter?: InputMaybe<ModelMediaRelationshipsFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryListNotesArgs = {
  filter?: InputMaybe<ModelNoteFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryListSharesArgs = {
  filter?: InputMaybe<ModelShareFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryListUserProfilesArgs = {
  filter?: InputMaybe<ModelUserProfileFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
};

export type QueryMediaContentTagsByContentTagIdArgs = {
  contentTagId: Scalars["ID"]["input"];
  filter?: InputMaybe<ModelMediaContentTagFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type QueryMediaContentTagsByMediaIdArgs = {
  filter?: InputMaybe<ModelMediaContentTagFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  mediaId: Scalars["ID"]["input"];
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type QueryMediaLikesByMediaIdArgs = {
  filter?: InputMaybe<ModelMediaLikesFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  mediaId: Scalars["ID"]["input"];
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type QueryMediaLikesByUserProfileIdArgs = {
  filter?: InputMaybe<ModelMediaLikesFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
  userProfileId: Scalars["ID"]["input"];
};

export type QuerySearchMediaArgs = {
  aggregates?: InputMaybe<Array<InputMaybe<SearchableMediaAggregationInput>>>;
  filter?: InputMaybe<SearchableMediaFilterInput>;
  from?: InputMaybe<Scalars["Int"]["input"]>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sort?: InputMaybe<Array<InputMaybe<SearchableMediaSortInput>>>;
};

export type SearchableAggregateBucketResult = {
  __typename?: "SearchableAggregateBucketResult";
  buckets?: Maybe<Array<Maybe<SearchableAggregateBucketResultItem>>>;
};

export type SearchableAggregateBucketResultItem = {
  __typename?: "SearchableAggregateBucketResultItem";
  doc_count: Scalars["Int"]["output"];
  key: Scalars["String"]["output"];
};

export type SearchableAggregateGenericResult =
  | SearchableAggregateBucketResult
  | SearchableAggregateScalarResult;

export type SearchableAggregateResult = {
  __typename?: "SearchableAggregateResult";
  name: Scalars["String"]["output"];
  result?: Maybe<SearchableAggregateGenericResult>;
};

export type SearchableAggregateScalarResult = {
  __typename?: "SearchableAggregateScalarResult";
  value: Scalars["Float"]["output"];
};

export enum SearchableAggregateType {
  AVG = "avg",
  MAX = "max",
  MIN = "min",
  SUM = "sum",
  TERMS = "terms",
}

export type SearchableBooleanFilterInput = {
  eq?: InputMaybe<Scalars["Boolean"]["input"]>;
  ne?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type SearchableFloatFilterInput = {
  eq?: InputMaybe<Scalars["Float"]["input"]>;
  gt?: InputMaybe<Scalars["Float"]["input"]>;
  gte?: InputMaybe<Scalars["Float"]["input"]>;
  lt?: InputMaybe<Scalars["Float"]["input"]>;
  lte?: InputMaybe<Scalars["Float"]["input"]>;
  ne?: InputMaybe<Scalars["Float"]["input"]>;
  range?: InputMaybe<Array<InputMaybe<Scalars["Float"]["input"]>>>;
};

export type SearchableIdFilterInput = {
  eq?: InputMaybe<Scalars["ID"]["input"]>;
  exists?: InputMaybe<Scalars["Boolean"]["input"]>;
  gt?: InputMaybe<Scalars["ID"]["input"]>;
  gte?: InputMaybe<Scalars["ID"]["input"]>;
  lt?: InputMaybe<Scalars["ID"]["input"]>;
  lte?: InputMaybe<Scalars["ID"]["input"]>;
  match?: InputMaybe<Scalars["ID"]["input"]>;
  matchPhrase?: InputMaybe<Scalars["ID"]["input"]>;
  matchPhrasePrefix?: InputMaybe<Scalars["ID"]["input"]>;
  multiMatch?: InputMaybe<Scalars["ID"]["input"]>;
  ne?: InputMaybe<Scalars["ID"]["input"]>;
  range?: InputMaybe<Array<InputMaybe<Scalars["ID"]["input"]>>>;
  regexp?: InputMaybe<Scalars["ID"]["input"]>;
  wildcard?: InputMaybe<Scalars["ID"]["input"]>;
};

export type SearchableIntFilterInput = {
  eq?: InputMaybe<Scalars["Int"]["input"]>;
  gt?: InputMaybe<Scalars["Int"]["input"]>;
  gte?: InputMaybe<Scalars["Int"]["input"]>;
  lt?: InputMaybe<Scalars["Int"]["input"]>;
  lte?: InputMaybe<Scalars["Int"]["input"]>;
  ne?: InputMaybe<Scalars["Int"]["input"]>;
  range?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
};

export enum SearchableMediaAggregateField {
  CATEGORY = "category",
  CREATED_AT = "createdAt",
  DESCRIPTION = "description",
  DURATION = "duration",
  ID = "id",
  MEDIA_CHILD_RELATIONSHIPS_ID = "mediaChildRelationshipsId",
  MEDIA_PARENT_RELATIONSHIPS_ID = "mediaParentRelationshipsId",
  MEDIA_RELATIONSHIPS_MEDIAS_ID = "mediaRelationshipsMediasId",
  MEDIA_SHARE_CONTENT_ID = "mediaShareContentId",
  MEDIA_TYPE = "mediaType",
  MEDIA_VISIBILITY = "mediaVisibility",
  PUBLISH_AT = "publishAt",
  SLUG_ID = "slugId",
  SUBTITLE = "subtitle",
  TITLE = "title",
  UPDATED_AT = "updatedAt",
  VALID_UNTIL = "validUntil",
}

export type SearchableMediaAggregationInput = {
  field: SearchableMediaAggregateField;
  name: Scalars["String"]["input"];
  type: SearchableAggregateType;
};

export type SearchableMediaConnection = {
  __typename?: "SearchableMediaConnection";
  aggregateItems: Array<Maybe<SearchableAggregateResult>>;
  items: Array<Maybe<Media>>;
  nextToken?: Maybe<Scalars["String"]["output"]>;
  total?: Maybe<Scalars["Int"]["output"]>;
};

export type SearchableMediaFilterInput = {
  and?: InputMaybe<Array<InputMaybe<SearchableMediaFilterInput>>>;
  category?: InputMaybe<SearchableStringFilterInput>;
  createdAt?: InputMaybe<SearchableStringFilterInput>;
  description?: InputMaybe<SearchableStringFilterInput>;
  duration?: InputMaybe<SearchableIntFilterInput>;
  id?: InputMaybe<SearchableIdFilterInput>;
  mediaChildRelationshipsId?: InputMaybe<SearchableIdFilterInput>;
  mediaParentRelationshipsId?: InputMaybe<SearchableIdFilterInput>;
  mediaRelationshipsMediasId?: InputMaybe<SearchableIdFilterInput>;
  mediaShareContentId?: InputMaybe<SearchableIdFilterInput>;
  mediaType?: InputMaybe<SearchableStringFilterInput>;
  mediaVisibility?: InputMaybe<SearchableStringFilterInput>;
  not?: InputMaybe<SearchableMediaFilterInput>;
  or?: InputMaybe<Array<InputMaybe<SearchableMediaFilterInput>>>;
  publishAt?: InputMaybe<SearchableStringFilterInput>;
  slugId?: InputMaybe<SearchableStringFilterInput>;
  subtitle?: InputMaybe<SearchableStringFilterInput>;
  title?: InputMaybe<SearchableStringFilterInput>;
  updatedAt?: InputMaybe<SearchableStringFilterInput>;
  validUntil?: InputMaybe<SearchableStringFilterInput>;
};

export type SearchableMediaSortInput = {
  direction?: InputMaybe<SearchableSortDirection>;
  field?: InputMaybe<SearchableMediaSortableFields>;
};

export enum SearchableMediaSortableFields {
  CATEGORY = "category",
  CREATED_AT = "createdAt",
  DESCRIPTION = "description",
  DURATION = "duration",
  ID = "id",
  MEDIA_CHILD_RELATIONSHIPS_ID = "mediaChildRelationshipsId",
  MEDIA_PARENT_RELATIONSHIPS_ID = "mediaParentRelationshipsId",
  MEDIA_RELATIONSHIPS_MEDIAS_ID = "mediaRelationshipsMediasId",
  MEDIA_SHARE_CONTENT_ID = "mediaShareContentId",
  PUBLISH_AT = "publishAt",
  SLUG_ID = "slugId",
  SUBTITLE = "subtitle",
  TITLE = "title",
  UPDATED_AT = "updatedAt",
  VALID_UNTIL = "validUntil",
}

export enum SearchableSortDirection {
  ASC = "asc",
  DESC = "desc",
}

export type SearchableStringFilterInput = {
  eq?: InputMaybe<Scalars["String"]["input"]>;
  exists?: InputMaybe<Scalars["Boolean"]["input"]>;
  gt?: InputMaybe<Scalars["String"]["input"]>;
  gte?: InputMaybe<Scalars["String"]["input"]>;
  lt?: InputMaybe<Scalars["String"]["input"]>;
  lte?: InputMaybe<Scalars["String"]["input"]>;
  match?: InputMaybe<Scalars["String"]["input"]>;
  matchPhrase?: InputMaybe<Scalars["String"]["input"]>;
  matchPhrasePrefix?: InputMaybe<Scalars["String"]["input"]>;
  multiMatch?: InputMaybe<Scalars["String"]["input"]>;
  ne?: InputMaybe<Scalars["String"]["input"]>;
  range?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  regexp?: InputMaybe<Scalars["String"]["input"]>;
  wildcard?: InputMaybe<Scalars["String"]["input"]>;
};

export type Share = {
  __typename?: "Share";
  createdAt: Scalars["AWSDateTime"]["output"];
  description: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  images?: Maybe<ModelImageConnection>;
  title: Scalars["String"]["output"];
  updatedAt: Scalars["AWSDateTime"]["output"];
};

export type ShareImagesArgs = {
  filter?: InputMaybe<ModelImageFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};

export type SocialMediaLinks = {
  __typename?: "SocialMediaLinks";
  facebook?: Maybe<Scalars["AWSURL"]["output"]>;
  linkedin?: Maybe<Scalars["AWSURL"]["output"]>;
  twitter?: Maybe<Scalars["AWSURL"]["output"]>;
};

export type SocialMediaLinksInput = {
  facebook?: InputMaybe<Scalars["AWSURL"]["input"]>;
  linkedin?: InputMaybe<Scalars["AWSURL"]["input"]>;
  twitter?: InputMaybe<Scalars["AWSURL"]["input"]>;
};

export type Subscription = {
  __typename?: "Subscription";
  onCreateAsset?: Maybe<Asset>;
  onCreateCarouselCard?: Maybe<CarouselCard>;
  onCreateComment?: Maybe<Comment>;
  onCreateContentTag?: Maybe<ContentTag>;
  onCreateImage?: Maybe<Image>;
  onCreateMedia?: Maybe<Media>;
  onCreateMediaContentTag?: Maybe<MediaContentTag>;
  onCreateMediaLikes?: Maybe<MediaLikes>;
  onCreateMediaRelationships?: Maybe<MediaRelationships>;
  onCreateNote?: Maybe<Note>;
  onCreateShare?: Maybe<Share>;
  onCreateUserProfile?: Maybe<UserProfile>;
  onDeleteAsset?: Maybe<Asset>;
  onDeleteCarouselCard?: Maybe<CarouselCard>;
  onDeleteComment?: Maybe<Comment>;
  onDeleteContentTag?: Maybe<ContentTag>;
  onDeleteImage?: Maybe<Image>;
  onDeleteMedia?: Maybe<Media>;
  onDeleteMediaContentTag?: Maybe<MediaContentTag>;
  onDeleteMediaLikes?: Maybe<MediaLikes>;
  onDeleteMediaRelationships?: Maybe<MediaRelationships>;
  onDeleteNote?: Maybe<Note>;
  onDeleteShare?: Maybe<Share>;
  onDeleteUserProfile?: Maybe<UserProfile>;
  onUpdateAsset?: Maybe<Asset>;
  onUpdateCarouselCard?: Maybe<CarouselCard>;
  onUpdateComment?: Maybe<Comment>;
  onUpdateContentTag?: Maybe<ContentTag>;
  onUpdateImage?: Maybe<Image>;
  onUpdateMedia?: Maybe<Media>;
  onUpdateMediaContentTag?: Maybe<MediaContentTag>;
  onUpdateMediaLikes?: Maybe<MediaLikes>;
  onUpdateMediaRelationships?: Maybe<MediaRelationships>;
  onUpdateNote?: Maybe<Note>;
  onUpdateShare?: Maybe<Share>;
  onUpdateUserProfile?: Maybe<UserProfile>;
};

export type SubscriptionOnCreateAssetArgs = {
  filter?: InputMaybe<ModelSubscriptionAssetFilterInput>;
};

export type SubscriptionOnCreateCarouselCardArgs = {
  filter?: InputMaybe<ModelSubscriptionCarouselCardFilterInput>;
};

export type SubscriptionOnCreateCommentArgs = {
  filter?: InputMaybe<ModelSubscriptionCommentFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type SubscriptionOnCreateContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionContentTagFilterInput>;
};

export type SubscriptionOnCreateImageArgs = {
  filter?: InputMaybe<ModelSubscriptionImageFilterInput>;
};

export type SubscriptionOnCreateMediaArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaFilterInput>;
};

export type SubscriptionOnCreateMediaContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaContentTagFilterInput>;
};

export type SubscriptionOnCreateMediaLikesArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaLikesFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type SubscriptionOnCreateMediaRelationshipsArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaRelationshipsFilterInput>;
};

export type SubscriptionOnCreateNoteArgs = {
  filter?: InputMaybe<ModelSubscriptionNoteFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type SubscriptionOnCreateShareArgs = {
  filter?: InputMaybe<ModelSubscriptionShareFilterInput>;
};

export type SubscriptionOnCreateUserProfileArgs = {
  filter?: InputMaybe<ModelSubscriptionUserProfileFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type SubscriptionOnDeleteAssetArgs = {
  filter?: InputMaybe<ModelSubscriptionAssetFilterInput>;
};

export type SubscriptionOnDeleteCarouselCardArgs = {
  filter?: InputMaybe<ModelSubscriptionCarouselCardFilterInput>;
};

export type SubscriptionOnDeleteCommentArgs = {
  filter?: InputMaybe<ModelSubscriptionCommentFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type SubscriptionOnDeleteContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionContentTagFilterInput>;
};

export type SubscriptionOnDeleteImageArgs = {
  filter?: InputMaybe<ModelSubscriptionImageFilterInput>;
};

export type SubscriptionOnDeleteMediaArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaFilterInput>;
};

export type SubscriptionOnDeleteMediaContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaContentTagFilterInput>;
};

export type SubscriptionOnDeleteMediaLikesArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaLikesFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type SubscriptionOnDeleteMediaRelationshipsArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaRelationshipsFilterInput>;
};

export type SubscriptionOnDeleteNoteArgs = {
  filter?: InputMaybe<ModelSubscriptionNoteFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type SubscriptionOnDeleteShareArgs = {
  filter?: InputMaybe<ModelSubscriptionShareFilterInput>;
};

export type SubscriptionOnDeleteUserProfileArgs = {
  filter?: InputMaybe<ModelSubscriptionUserProfileFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type SubscriptionOnUpdateAssetArgs = {
  filter?: InputMaybe<ModelSubscriptionAssetFilterInput>;
};

export type SubscriptionOnUpdateCarouselCardArgs = {
  filter?: InputMaybe<ModelSubscriptionCarouselCardFilterInput>;
};

export type SubscriptionOnUpdateCommentArgs = {
  filter?: InputMaybe<ModelSubscriptionCommentFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type SubscriptionOnUpdateContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionContentTagFilterInput>;
};

export type SubscriptionOnUpdateImageArgs = {
  filter?: InputMaybe<ModelSubscriptionImageFilterInput>;
};

export type SubscriptionOnUpdateMediaArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaFilterInput>;
};

export type SubscriptionOnUpdateMediaContentTagArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaContentTagFilterInput>;
};

export type SubscriptionOnUpdateMediaLikesArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaLikesFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type SubscriptionOnUpdateMediaRelationshipsArgs = {
  filter?: InputMaybe<ModelSubscriptionMediaRelationshipsFilterInput>;
};

export type SubscriptionOnUpdateNoteArgs = {
  filter?: InputMaybe<ModelSubscriptionNoteFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type SubscriptionOnUpdateShareArgs = {
  filter?: InputMaybe<ModelSubscriptionShareFilterInput>;
};

export type SubscriptionOnUpdateUserProfileArgs = {
  filter?: InputMaybe<ModelSubscriptionUserProfileFilterInput>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type UpdateAssetInput = {
  assetType?: InputMaybe<AssetType>;
  id: Scalars["ID"]["input"];
  locator?: InputMaybe<Scalars["String"]["input"]>;
  mediaId?: InputMaybe<Scalars["ID"]["input"]>;
  title?: InputMaybe<Scalars["String"]["input"]>;
};

export type UpdateCarouselCardInput = {
  carouselCardImageId?: InputMaybe<Scalars["ID"]["input"]>;
  description?: InputMaybe<Scalars["String"]["input"]>;
  id?: InputMaybe<Scalars["ID"]["input"]>;
  order: Scalars["Int"]["input"];
  title?: InputMaybe<Scalars["String"]["input"]>;
  type: CarouselCardType;
};

export type UpdateCommentInput = {
  authorID?: InputMaybe<Scalars["ID"]["input"]>;
  commentAuthorId?: InputMaybe<Scalars["ID"]["input"]>;
  commentRepliesId?: InputMaybe<Scalars["ID"]["input"]>;
  commentVisibility?: InputMaybe<CommentVisibility>;
  content?: InputMaybe<Scalars["String"]["input"]>;
  id: Scalars["ID"]["input"];
  mediaId?: InputMaybe<Scalars["ID"]["input"]>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type UpdateContentTagInput = {
  id: Scalars["ID"]["input"];
  name?: InputMaybe<Scalars["String"]["input"]>;
};

export type UpdateImageInput = {
  height?: InputMaybe<Scalars["Int"]["input"]>;
  id: Scalars["ID"]["input"];
  imageType?: InputMaybe<ImageType>;
  mediaImagesId?: InputMaybe<Scalars["ID"]["input"]>;
  shareImagesId?: InputMaybe<Scalars["ID"]["input"]>;
  url?: InputMaybe<Scalars["AWSURL"]["input"]>;
  width?: InputMaybe<Scalars["Int"]["input"]>;
};

export type UpdateMediaContentTagInput = {
  contentTagId?: InputMaybe<Scalars["ID"]["input"]>;
  id: Scalars["ID"]["input"];
  mediaId?: InputMaybe<Scalars["ID"]["input"]>;
};

export type UpdateMediaInput = {
  category?: InputMaybe<Scalars["String"]["input"]>;
  description?: InputMaybe<Scalars["String"]["input"]>;
  duration?: InputMaybe<Scalars["Int"]["input"]>;
  id: Scalars["ID"]["input"];
  mediaChildRelationshipsId?: InputMaybe<Scalars["ID"]["input"]>;
  mediaParentRelationshipsId?: InputMaybe<Scalars["ID"]["input"]>;
  mediaRelationshipsMediasId?: InputMaybe<Scalars["ID"]["input"]>;
  mediaShareContentId?: InputMaybe<Scalars["ID"]["input"]>;
  mediaType?: InputMaybe<MediaType>;
  mediaVisibility?: InputMaybe<MediaVisibility>;
  publishAt?: InputMaybe<Scalars["AWSDate"]["input"]>;
  slugId?: InputMaybe<Scalars["String"]["input"]>;
  subtitle?: InputMaybe<Scalars["String"]["input"]>;
  title?: InputMaybe<Scalars["String"]["input"]>;
  validUntil?: InputMaybe<Scalars["AWSDate"]["input"]>;
};

export type UpdateMediaLikesInput = {
  id: Scalars["ID"]["input"];
  mediaId?: InputMaybe<Scalars["ID"]["input"]>;
  userProfileId?: InputMaybe<Scalars["ID"]["input"]>;
};

export type UpdateMediaRelationshipsInput = {
  id: Scalars["ID"]["input"];
};

export type UpdateNoteInput = {
  content?: InputMaybe<Scalars["String"]["input"]>;
  id: Scalars["ID"]["input"];
  mediaTime?: InputMaybe<Scalars["Int"]["input"]>;
  noteMediaId?: InputMaybe<Scalars["ID"]["input"]>;
  owner?: InputMaybe<Scalars["String"]["input"]>;
};

export type UpdateShareInput = {
  description?: InputMaybe<Scalars["String"]["input"]>;
  id: Scalars["ID"]["input"];
  title?: InputMaybe<Scalars["String"]["input"]>;
};

export type UpdateUserProfileInput = {
  commentLikesId?: InputMaybe<Scalars["ID"]["input"]>;
  displayName?: InputMaybe<Scalars["String"]["input"]>;
  id: Scalars["ID"]["input"];
  owner?: InputMaybe<Scalars["String"]["input"]>;
  profilePic?: InputMaybe<Scalars["AWSURL"]["input"]>;
  socialMediaLinks?: InputMaybe<SocialMediaLinksInput>;
};

export type UserProfile = {
  __typename?: "UserProfile";
  commentLikesId?: Maybe<Scalars["ID"]["output"]>;
  createdAt: Scalars["AWSDateTime"]["output"];
  displayName: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  likes?: Maybe<ModelMediaLikesConnection>;
  owner?: Maybe<Scalars["String"]["output"]>;
  profilePic?: Maybe<Scalars["AWSURL"]["output"]>;
  socialMediaLinks?: Maybe<SocialMediaLinks>;
  updatedAt: Scalars["AWSDateTime"]["output"];
};

export type UserProfileLikesArgs = {
  filter?: InputMaybe<ModelMediaLikesFilterInput>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  nextToken?: InputMaybe<Scalars["String"]["input"]>;
  sortDirection?: InputMaybe<ModelSortDirection>;
};
