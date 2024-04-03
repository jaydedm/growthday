/* tslint:disable */
/* eslint-disable */
//  This file was automatically generated and should not be edited.

export type UpdateCognitoUserInput = {
  name: string,
  phone_number: string,
  password: string,
};

export type CreateCarouselCardInput = {
  id?: string | null,
  type: CarouselCardType,
  title?: string | null,
  order: number,
  description?: string | null,
  carouselCardImageId?: string | null,
};

export enum CarouselCardType {
  WELCOME = "WELCOME",
  SIGNIN = "SIGNIN",
}


export type ModelCarouselCardConditionInput = {
  title?: ModelStringInput | null,
  description?: ModelStringInput | null,
  and?: Array< ModelCarouselCardConditionInput | null > | null,
  or?: Array< ModelCarouselCardConditionInput | null > | null,
  not?: ModelCarouselCardConditionInput | null,
  carouselCardImageId?: ModelIDInput | null,
};

export type ModelStringInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  attributeExists?: boolean | null,
  attributeType?: ModelAttributeTypes | null,
  size?: ModelSizeInput | null,
};

export enum ModelAttributeTypes {
  binary = "binary",
  binarySet = "binarySet",
  bool = "bool",
  list = "list",
  map = "map",
  number = "number",
  numberSet = "numberSet",
  string = "string",
  stringSet = "stringSet",
  _null = "_null",
}


export type ModelSizeInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
};

export type ModelIDInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  attributeExists?: boolean | null,
  attributeType?: ModelAttributeTypes | null,
  size?: ModelSizeInput | null,
};

export type CarouselCard = {
  __typename: "CarouselCard",
  id: string,
  type: CarouselCardType,
  title?: string | null,
  order: number,
  description?: string | null,
  image?: Image | null,
  createdAt: string,
  updatedAt: string,
  carouselCardImageId?: string | null,
};

export type Image = {
  __typename: "Image",
  id: string,
  height?: number | null,
  imageType: ImageType,
  url: string,
  width?: number | null,
  createdAt: string,
  updatedAt: string,
  mediaImagesId?: string | null,
  shareImagesId?: string | null,
};

export enum ImageType {
  BACKGROUND = "BACKGROUND",
  BANNER = "BANNER",
  LANDSCAPE = "LANDSCAPE",
  PORTRAIT = "PORTRAIT",
  THUMBNAIL = "THUMBNAIL",
  TITLE = "TITLE",
}


export type UpdateCarouselCardInput = {
  id?: string | null,
  type: CarouselCardType,
  title?: string | null,
  order: number,
  description?: string | null,
  carouselCardImageId?: string | null,
};

export type DeleteCarouselCardInput = {
  type: CarouselCardType,
  order: number,
};

export type CreateCommentInput = {
  id?: string | null,
  content?: string | null,
  authorID?: string | null,
  commentVisibility?: CommentVisibility | null,
  mediaId: string,
  owner?: string | null,
  commentRepliesId?: string | null,
  commentAuthorId?: string | null,
};

export enum CommentVisibility {
  VISIBLE = "VISIBLE",
  HIDDEN = "HIDDEN",
}


export type ModelCommentConditionInput = {
  content?: ModelStringInput | null,
  authorID?: ModelIDInput | null,
  commentVisibility?: ModelCommentVisibilityInput | null,
  mediaId?: ModelIDInput | null,
  owner?: ModelStringInput | null,
  and?: Array< ModelCommentConditionInput | null > | null,
  or?: Array< ModelCommentConditionInput | null > | null,
  not?: ModelCommentConditionInput | null,
  commentRepliesId?: ModelIDInput | null,
  commentAuthorId?: ModelIDInput | null,
};

export type ModelCommentVisibilityInput = {
  eq?: CommentVisibility | null,
  ne?: CommentVisibility | null,
};

export type Comment = {
  __typename: "Comment",
  id: string,
  content?: string | null,
  authorID?: string | null,
  author?: UserProfile | null,
  likes?: ModelUserProfileConnection | null,
  replies?: ModelCommentConnection | null,
  commentVisibility?: CommentVisibility | null,
  mediaId: string,
  owner?: string | null,
  createdAt: string,
  updatedAt: string,
  commentRepliesId?: string | null,
  commentAuthorId?: string | null,
};

export type UserProfile = {
  __typename: "UserProfile",
  id: string,
  displayName: string,
  profilePic?: string | null,
  socialMediaLinks?: SocialMediaLinks | null,
  owner?: string | null,
  likes?: ModelMediaLikesConnection | null,
  createdAt: string,
  updatedAt: string,
  commentLikesId?: string | null,
};

export type SocialMediaLinks = {
  __typename: "SocialMediaLinks",
  twitter?: string | null,
  linkedin?: string | null,
  facebook?: string | null,
};

export type ModelMediaLikesConnection = {
  __typename: "ModelMediaLikesConnection",
  items:  Array<MediaLikes | null >,
  nextToken?: string | null,
};

export type MediaLikes = {
  __typename: "MediaLikes",
  id: string,
  mediaId: string,
  userProfileId: string,
  media: Media,
  userProfile: UserProfile,
  createdAt: string,
  updatedAt: string,
  owner?: string | null,
};

export type Media = {
  __typename: "Media",
  id: string,
  mediaType: MediaType,
  slugId: string,
  title: string,
  description?: string | null,
  category?: string | null,
  duration?: number | null,
  publishAt?: string | null,
  subtitle?: string | null,
  validUntil?: string | null,
  mediaVisibility?: MediaVisibility | null,
  shareContent?: Share | null,
  playbackContents?: ModelAssetConnection | null,
  images?: ModelImageConnection | null,
  tags?: ModelMediaContentTagConnection | null,
  comments?: ModelCommentConnection | null,
  childRelationships?: MediaRelationships | null,
  parentRelationships?: MediaRelationships | null,
  likes?: ModelMediaLikesConnection | null,
  createdAt: string,
  updatedAt: string,
  mediaRelationshipsMediasId?: string | null,
  mediaShareContentId?: string | null,
  mediaChildRelationshipsId?: string | null,
  mediaParentRelationshipsId?: string | null,
  owner?: string | null,
};

export enum MediaType {
  DAILYFIRE = "DAILYFIRE",
  REPLAY = "REPLAY",
  FEATURED_VIDEO = "FEATURED_VIDEO",
  COURSE_LESSON = "COURSE_LESSON",
  COURSE_CHAPTER = "COURSE_CHAPTER",
  COURSE = "COURSE",
}


export enum MediaVisibility {
  PUBLIC = "PUBLIC",
  PRIVATE = "PRIVATE",
  UNLISTED = "UNLISTED",
}


export type Share = {
  __typename: "Share",
  id: string,
  title: string,
  description: string,
  images?: ModelImageConnection | null,
  createdAt: string,
  updatedAt: string,
};

export type ModelImageConnection = {
  __typename: "ModelImageConnection",
  items:  Array<Image | null >,
  nextToken?: string | null,
};

export type ModelAssetConnection = {
  __typename: "ModelAssetConnection",
  items:  Array<Asset | null >,
  nextToken?: string | null,
};

export type Asset = {
  __typename: "Asset",
  locator: string,
  title?: string | null,
  assetType?: AssetType | null,
  mediaId: string,
  id: string,
  createdAt: string,
  updatedAt: string,
};

export enum AssetType {
  AUDIO_URL = "AUDIO_URL",
  PDF_URL = "PDF_URL",
  VIDEO_URL = "VIDEO_URL",
  VIMEO_ID = "VIMEO_ID",
  WISTIA_ID = "WISTIA_ID",
  YOUTUBE_ID = "YOUTUBE_ID",
}


export type ModelMediaContentTagConnection = {
  __typename: "ModelMediaContentTagConnection",
  items:  Array<MediaContentTag | null >,
  nextToken?: string | null,
};

export type MediaContentTag = {
  __typename: "MediaContentTag",
  id: string,
  mediaId: string,
  contentTagId: string,
  media: Media,
  contentTag: ContentTag,
  createdAt: string,
  updatedAt: string,
};

export type ContentTag = {
  __typename: "ContentTag",
  id: string,
  name: string,
  medias?: ModelMediaContentTagConnection | null,
  createdAt: string,
  updatedAt: string,
};

export type ModelCommentConnection = {
  __typename: "ModelCommentConnection",
  items:  Array<Comment | null >,
  nextToken?: string | null,
};

export type MediaRelationships = {
  __typename: "MediaRelationships",
  medias?: ModelMediaConnection | null,
  id: string,
  createdAt: string,
  updatedAt: string,
};

export type ModelMediaConnection = {
  __typename: "ModelMediaConnection",
  items:  Array<Media | null >,
  nextToken?: string | null,
};

export type ModelUserProfileConnection = {
  __typename: "ModelUserProfileConnection",
  items:  Array<UserProfile | null >,
  nextToken?: string | null,
};

export type UpdateCommentInput = {
  id: string,
  content?: string | null,
  authorID?: string | null,
  commentVisibility?: CommentVisibility | null,
  mediaId?: string | null,
  owner?: string | null,
  commentRepliesId?: string | null,
  commentAuthorId?: string | null,
};

export type DeleteCommentInput = {
  id: string,
};

export type CreateImageInput = {
  id?: string | null,
  height?: number | null,
  imageType: ImageType,
  url: string,
  width?: number | null,
  mediaImagesId?: string | null,
  shareImagesId?: string | null,
};

export type ModelImageConditionInput = {
  height?: ModelIntInput | null,
  imageType?: ModelImageTypeInput | null,
  url?: ModelStringInput | null,
  width?: ModelIntInput | null,
  and?: Array< ModelImageConditionInput | null > | null,
  or?: Array< ModelImageConditionInput | null > | null,
  not?: ModelImageConditionInput | null,
  mediaImagesId?: ModelIDInput | null,
  shareImagesId?: ModelIDInput | null,
};

export type ModelIntInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
  attributeExists?: boolean | null,
  attributeType?: ModelAttributeTypes | null,
};

export type ModelImageTypeInput = {
  eq?: ImageType | null,
  ne?: ImageType | null,
};

export type UpdateImageInput = {
  id: string,
  height?: number | null,
  imageType?: ImageType | null,
  url?: string | null,
  width?: number | null,
  mediaImagesId?: string | null,
  shareImagesId?: string | null,
};

export type DeleteImageInput = {
  id: string,
};

export type CreateMediaInput = {
  id?: string | null,
  mediaType: MediaType,
  slugId: string,
  title: string,
  description?: string | null,
  category?: string | null,
  duration?: number | null,
  publishAt?: string | null,
  subtitle?: string | null,
  validUntil?: string | null,
  mediaVisibility?: MediaVisibility | null,
  mediaRelationshipsMediasId?: string | null,
  mediaShareContentId?: string | null,
  mediaChildRelationshipsId?: string | null,
  mediaParentRelationshipsId?: string | null,
};

export type ModelMediaConditionInput = {
  mediaType?: ModelMediaTypeInput | null,
  slugId?: ModelStringInput | null,
  title?: ModelStringInput | null,
  description?: ModelStringInput | null,
  category?: ModelStringInput | null,
  duration?: ModelIntInput | null,
  publishAt?: ModelStringInput | null,
  subtitle?: ModelStringInput | null,
  validUntil?: ModelStringInput | null,
  mediaVisibility?: ModelMediaVisibilityInput | null,
  and?: Array< ModelMediaConditionInput | null > | null,
  or?: Array< ModelMediaConditionInput | null > | null,
  not?: ModelMediaConditionInput | null,
  mediaRelationshipsMediasId?: ModelIDInput | null,
  mediaShareContentId?: ModelIDInput | null,
  mediaChildRelationshipsId?: ModelIDInput | null,
  mediaParentRelationshipsId?: ModelIDInput | null,
};

export type ModelMediaTypeInput = {
  eq?: MediaType | null,
  ne?: MediaType | null,
};

export type ModelMediaVisibilityInput = {
  eq?: MediaVisibility | null,
  ne?: MediaVisibility | null,
};

export type UpdateMediaInput = {
  id: string,
  mediaType?: MediaType | null,
  slugId?: string | null,
  title?: string | null,
  description?: string | null,
  category?: string | null,
  duration?: number | null,
  publishAt?: string | null,
  subtitle?: string | null,
  validUntil?: string | null,
  mediaVisibility?: MediaVisibility | null,
  mediaRelationshipsMediasId?: string | null,
  mediaShareContentId?: string | null,
  mediaChildRelationshipsId?: string | null,
  mediaParentRelationshipsId?: string | null,
};

export type DeleteMediaInput = {
  id: string,
};

export type CreateShareInput = {
  id?: string | null,
  title: string,
  description: string,
};

export type ModelShareConditionInput = {
  title?: ModelStringInput | null,
  description?: ModelStringInput | null,
  and?: Array< ModelShareConditionInput | null > | null,
  or?: Array< ModelShareConditionInput | null > | null,
  not?: ModelShareConditionInput | null,
};

export type UpdateShareInput = {
  id: string,
  title?: string | null,
  description?: string | null,
};

export type DeleteShareInput = {
  id: string,
};

export type CreateContentTagInput = {
  id?: string | null,
  name: string,
};

export type ModelContentTagConditionInput = {
  name?: ModelStringInput | null,
  and?: Array< ModelContentTagConditionInput | null > | null,
  or?: Array< ModelContentTagConditionInput | null > | null,
  not?: ModelContentTagConditionInput | null,
};

export type UpdateContentTagInput = {
  id: string,
  name?: string | null,
};

export type DeleteContentTagInput = {
  id: string,
};

export type CreateMediaRelationshipsInput = {
  id?: string | null,
};

export type ModelMediaRelationshipsConditionInput = {
  and?: Array< ModelMediaRelationshipsConditionInput | null > | null,
  or?: Array< ModelMediaRelationshipsConditionInput | null > | null,
  not?: ModelMediaRelationshipsConditionInput | null,
};

export type UpdateMediaRelationshipsInput = {
  id: string,
};

export type DeleteMediaRelationshipsInput = {
  id: string,
};

export type CreateNoteInput = {
  id?: string | null,
  content: string,
  mediaTime?: number | null,
  owner?: string | null,
  noteMediaId?: string | null,
};

export type ModelNoteConditionInput = {
  content?: ModelStringInput | null,
  mediaTime?: ModelIntInput | null,
  owner?: ModelStringInput | null,
  and?: Array< ModelNoteConditionInput | null > | null,
  or?: Array< ModelNoteConditionInput | null > | null,
  not?: ModelNoteConditionInput | null,
  noteMediaId?: ModelIDInput | null,
};

export type Note = {
  __typename: "Note",
  id: string,
  content: string,
  mediaTime?: number | null,
  Media?: Media | null,
  owner?: string | null,
  createdAt: string,
  updatedAt: string,
  noteMediaId?: string | null,
};

export type UpdateNoteInput = {
  id: string,
  content?: string | null,
  mediaTime?: number | null,
  owner?: string | null,
  noteMediaId?: string | null,
};

export type DeleteNoteInput = {
  id: string,
};

export type CreateAssetInput = {
  locator: string,
  title?: string | null,
  assetType?: AssetType | null,
  mediaId: string,
  id?: string | null,
};

export type ModelAssetConditionInput = {
  locator?: ModelStringInput | null,
  title?: ModelStringInput | null,
  assetType?: ModelAssetTypeInput | null,
  mediaId?: ModelIDInput | null,
  and?: Array< ModelAssetConditionInput | null > | null,
  or?: Array< ModelAssetConditionInput | null > | null,
  not?: ModelAssetConditionInput | null,
};

export type ModelAssetTypeInput = {
  eq?: AssetType | null,
  ne?: AssetType | null,
};

export type UpdateAssetInput = {
  locator?: string | null,
  title?: string | null,
  assetType?: AssetType | null,
  mediaId?: string | null,
  id: string,
};

export type DeleteAssetInput = {
  id: string,
};

export type CreateRecentPlayedInput = {
  owner: string,
  lastPlayed: string,
  playbackPercentage?: number | null,
  recentPlayedMediaId?: string | null,
};

export type ModelRecentPlayedConditionInput = {
  playbackPercentage?: ModelFloatInput | null,
  and?: Array< ModelRecentPlayedConditionInput | null > | null,
  or?: Array< ModelRecentPlayedConditionInput | null > | null,
  not?: ModelRecentPlayedConditionInput | null,
  recentPlayedMediaId?: ModelIDInput | null,
};

export type ModelFloatInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
  attributeExists?: boolean | null,
  attributeType?: ModelAttributeTypes | null,
};

export type RecentPlayed = {
  __typename: "RecentPlayed",
  owner: string,
  lastPlayed: string,
  media?: Media | null,
  playbackPercentage?: number | null,
  createdAt: string,
  updatedAt: string,
  recentPlayedMediaId?: string | null,
};

export type UpdateRecentPlayedInput = {
  owner: string,
  lastPlayed: string,
  playbackPercentage?: number | null,
  recentPlayedMediaId?: string | null,
};

export type DeleteRecentPlayedInput = {
  owner: string,
  lastPlayed: string,
};

export type CreateUserProfileInput = {
  id?: string | null,
  displayName: string,
  profilePic?: string | null,
  socialMediaLinks?: SocialMediaLinksInput | null,
  owner?: string | null,
  commentLikesId?: string | null,
};

export type SocialMediaLinksInput = {
  twitter?: string | null,
  linkedin?: string | null,
  facebook?: string | null,
};

export type ModelUserProfileConditionInput = {
  displayName?: ModelStringInput | null,
  profilePic?: ModelStringInput | null,
  owner?: ModelStringInput | null,
  and?: Array< ModelUserProfileConditionInput | null > | null,
  or?: Array< ModelUserProfileConditionInput | null > | null,
  not?: ModelUserProfileConditionInput | null,
  commentLikesId?: ModelIDInput | null,
};

export type UpdateUserProfileInput = {
  id: string,
  displayName?: string | null,
  profilePic?: string | null,
  socialMediaLinks?: SocialMediaLinksInput | null,
  owner?: string | null,
  commentLikesId?: string | null,
};

export type DeleteUserProfileInput = {
  id: string,
};

export type CreateMediaContentTagInput = {
  id?: string | null,
  mediaId: string,
  contentTagId: string,
};

export type ModelMediaContentTagConditionInput = {
  mediaId?: ModelIDInput | null,
  contentTagId?: ModelIDInput | null,
  and?: Array< ModelMediaContentTagConditionInput | null > | null,
  or?: Array< ModelMediaContentTagConditionInput | null > | null,
  not?: ModelMediaContentTagConditionInput | null,
};

export type UpdateMediaContentTagInput = {
  id: string,
  mediaId?: string | null,
  contentTagId?: string | null,
};

export type DeleteMediaContentTagInput = {
  id: string,
};

export type CreateMediaLikesInput = {
  id?: string | null,
  mediaId: string,
  userProfileId: string,
};

export type ModelMediaLikesConditionInput = {
  mediaId?: ModelIDInput | null,
  userProfileId?: ModelIDInput | null,
  and?: Array< ModelMediaLikesConditionInput | null > | null,
  or?: Array< ModelMediaLikesConditionInput | null > | null,
  not?: ModelMediaLikesConditionInput | null,
};

export type UpdateMediaLikesInput = {
  id: string,
  mediaId?: string | null,
  userProfileId?: string | null,
};

export type DeleteMediaLikesInput = {
  id: string,
};

export type ModelPlaybackMediaInput = {
  locator?: string | null,
  assetType?: AssetType | null,
};

export type PlaybackMedia = {
  __typename: "PlaybackMedia",
  src: string,
  poster?: string | null,
  thumbPreview?: ThumbPreview | null,
  tracks:  Array<Track | null >,
};

export type ThumbPreview = {
  __typename: "ThumbPreview",
  width: number,
  height: number,
  duration: number,
  url: string,
  frameWidth: number,
  frameHeight: number,
  frameCount: number,
};

export type Track = {
  __typename: "Track",
  lang: string,
  label: string,
  src?: string | null,
  content?: string | null,
  type?: string | null,
  kind?: string | null,
  default?: boolean | null,
};

export type ModelIntKeyConditionInput = {
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
};

export type ModelCarouselCardFilterInput = {
  id?: ModelIDInput | null,
  type?: ModelCarouselCardTypeInput | null,
  title?: ModelStringInput | null,
  order?: ModelIntInput | null,
  description?: ModelStringInput | null,
  and?: Array< ModelCarouselCardFilterInput | null > | null,
  or?: Array< ModelCarouselCardFilterInput | null > | null,
  not?: ModelCarouselCardFilterInput | null,
  carouselCardImageId?: ModelIDInput | null,
};

export type ModelCarouselCardTypeInput = {
  eq?: CarouselCardType | null,
  ne?: CarouselCardType | null,
};

export enum ModelSortDirection {
  ASC = "ASC",
  DESC = "DESC",
}


export type ModelCarouselCardConnection = {
  __typename: "ModelCarouselCardConnection",
  items:  Array<CarouselCard | null >,
  nextToken?: string | null,
};

export type ModelCommentFilterInput = {
  id?: ModelIDInput | null,
  content?: ModelStringInput | null,
  authorID?: ModelIDInput | null,
  commentVisibility?: ModelCommentVisibilityInput | null,
  mediaId?: ModelIDInput | null,
  owner?: ModelStringInput | null,
  and?: Array< ModelCommentFilterInput | null > | null,
  or?: Array< ModelCommentFilterInput | null > | null,
  not?: ModelCommentFilterInput | null,
  commentRepliesId?: ModelIDInput | null,
  commentAuthorId?: ModelIDInput | null,
};

export type ModelImageFilterInput = {
  id?: ModelIDInput | null,
  height?: ModelIntInput | null,
  imageType?: ModelImageTypeInput | null,
  url?: ModelStringInput | null,
  width?: ModelIntInput | null,
  and?: Array< ModelImageFilterInput | null > | null,
  or?: Array< ModelImageFilterInput | null > | null,
  not?: ModelImageFilterInput | null,
  mediaImagesId?: ModelIDInput | null,
  shareImagesId?: ModelIDInput | null,
};

export type ModelMediaFilterInput = {
  id?: ModelIDInput | null,
  mediaType?: ModelMediaTypeInput | null,
  slugId?: ModelStringInput | null,
  title?: ModelStringInput | null,
  description?: ModelStringInput | null,
  category?: ModelStringInput | null,
  duration?: ModelIntInput | null,
  publishAt?: ModelStringInput | null,
  subtitle?: ModelStringInput | null,
  validUntil?: ModelStringInput | null,
  mediaVisibility?: ModelMediaVisibilityInput | null,
  and?: Array< ModelMediaFilterInput | null > | null,
  or?: Array< ModelMediaFilterInput | null > | null,
  not?: ModelMediaFilterInput | null,
  mediaRelationshipsMediasId?: ModelIDInput | null,
  mediaShareContentId?: ModelIDInput | null,
  mediaChildRelationshipsId?: ModelIDInput | null,
  mediaParentRelationshipsId?: ModelIDInput | null,
};

export type SearchableMediaFilterInput = {
  id?: SearchableIDFilterInput | null,
  slugId?: SearchableStringFilterInput | null,
  title?: SearchableStringFilterInput | null,
  description?: SearchableStringFilterInput | null,
  category?: SearchableStringFilterInput | null,
  duration?: SearchableIntFilterInput | null,
  publishAt?: SearchableStringFilterInput | null,
  subtitle?: SearchableStringFilterInput | null,
  validUntil?: SearchableStringFilterInput | null,
  createdAt?: SearchableStringFilterInput | null,
  updatedAt?: SearchableStringFilterInput | null,
  mediaRelationshipsMediasId?: SearchableIDFilterInput | null,
  mediaShareContentId?: SearchableIDFilterInput | null,
  mediaChildRelationshipsId?: SearchableIDFilterInput | null,
  mediaParentRelationshipsId?: SearchableIDFilterInput | null,
  mediaType?: SearchableStringFilterInput | null,
  mediaVisibility?: SearchableStringFilterInput | null,
  and?: Array< SearchableMediaFilterInput | null > | null,
  or?: Array< SearchableMediaFilterInput | null > | null,
  not?: SearchableMediaFilterInput | null,
};

export type SearchableIDFilterInput = {
  ne?: string | null,
  gt?: string | null,
  lt?: string | null,
  gte?: string | null,
  lte?: string | null,
  eq?: string | null,
  match?: string | null,
  matchPhrase?: string | null,
  matchPhrasePrefix?: string | null,
  multiMatch?: string | null,
  exists?: boolean | null,
  wildcard?: string | null,
  regexp?: string | null,
  range?: Array< string | null > | null,
};

export type SearchableStringFilterInput = {
  ne?: string | null,
  gt?: string | null,
  lt?: string | null,
  gte?: string | null,
  lte?: string | null,
  eq?: string | null,
  match?: string | null,
  matchPhrase?: string | null,
  matchPhrasePrefix?: string | null,
  multiMatch?: string | null,
  exists?: boolean | null,
  wildcard?: string | null,
  regexp?: string | null,
  range?: Array< string | null > | null,
};

export type SearchableIntFilterInput = {
  ne?: number | null,
  gt?: number | null,
  lt?: number | null,
  gte?: number | null,
  lte?: number | null,
  eq?: number | null,
  range?: Array< number | null > | null,
};

export type SearchableMediaSortInput = {
  field?: SearchableMediaSortableFields | null,
  direction?: SearchableSortDirection | null,
};

export enum SearchableMediaSortableFields {
  id = "id",
  slugId = "slugId",
  title = "title",
  description = "description",
  category = "category",
  duration = "duration",
  publishAt = "publishAt",
  subtitle = "subtitle",
  validUntil = "validUntil",
  createdAt = "createdAt",
  updatedAt = "updatedAt",
  mediaRelationshipsMediasId = "mediaRelationshipsMediasId",
  mediaShareContentId = "mediaShareContentId",
  mediaChildRelationshipsId = "mediaChildRelationshipsId",
  mediaParentRelationshipsId = "mediaParentRelationshipsId",
}


export enum SearchableSortDirection {
  asc = "asc",
  desc = "desc",
}


export type SearchableMediaAggregationInput = {
  name: string,
  type: SearchableAggregateType,
  field: SearchableMediaAggregateField,
};

export enum SearchableAggregateType {
  terms = "terms",
  avg = "avg",
  min = "min",
  max = "max",
  sum = "sum",
}


export enum SearchableMediaAggregateField {
  id = "id",
  mediaType = "mediaType",
  slugId = "slugId",
  title = "title",
  description = "description",
  category = "category",
  duration = "duration",
  publishAt = "publishAt",
  subtitle = "subtitle",
  validUntil = "validUntil",
  mediaVisibility = "mediaVisibility",
  createdAt = "createdAt",
  updatedAt = "updatedAt",
  mediaRelationshipsMediasId = "mediaRelationshipsMediasId",
  mediaShareContentId = "mediaShareContentId",
  mediaChildRelationshipsId = "mediaChildRelationshipsId",
  mediaParentRelationshipsId = "mediaParentRelationshipsId",
}


export type SearchableMediaConnection = {
  __typename: "SearchableMediaConnection",
  items:  Array<Media | null >,
  nextToken?: string | null,
  total?: number | null,
  aggregateItems:  Array<SearchableAggregateResult | null >,
};

export type SearchableAggregateResult = {
  __typename: "SearchableAggregateResult",
  name: string,
  result?: SearchableAggregateGenericResult | null,
};

export type SearchableAggregateGenericResult = SearchableAggregateScalarResult | SearchableAggregateBucketResult


export type SearchableAggregateScalarResult = {
  __typename: "SearchableAggregateScalarResult",
  value: number,
};

export type SearchableAggregateBucketResult = {
  __typename: "SearchableAggregateBucketResult",
  buckets?:  Array<SearchableAggregateBucketResultItem | null > | null,
};

export type SearchableAggregateBucketResultItem = {
  __typename: "SearchableAggregateBucketResultItem",
  key: string,
  doc_count: number,
};

export type ModelShareFilterInput = {
  id?: ModelIDInput | null,
  title?: ModelStringInput | null,
  description?: ModelStringInput | null,
  and?: Array< ModelShareFilterInput | null > | null,
  or?: Array< ModelShareFilterInput | null > | null,
  not?: ModelShareFilterInput | null,
};

export type ModelShareConnection = {
  __typename: "ModelShareConnection",
  items:  Array<Share | null >,
  nextToken?: string | null,
};

export type ModelContentTagFilterInput = {
  id?: ModelIDInput | null,
  name?: ModelStringInput | null,
  and?: Array< ModelContentTagFilterInput | null > | null,
  or?: Array< ModelContentTagFilterInput | null > | null,
  not?: ModelContentTagFilterInput | null,
};

export type ModelContentTagConnection = {
  __typename: "ModelContentTagConnection",
  items:  Array<ContentTag | null >,
  nextToken?: string | null,
};

export type ModelMediaRelationshipsFilterInput = {
  and?: Array< ModelMediaRelationshipsFilterInput | null > | null,
  or?: Array< ModelMediaRelationshipsFilterInput | null > | null,
  not?: ModelMediaRelationshipsFilterInput | null,
};

export type ModelMediaRelationshipsConnection = {
  __typename: "ModelMediaRelationshipsConnection",
  items:  Array<MediaRelationships | null >,
  nextToken?: string | null,
};

export type ModelNoteFilterInput = {
  id?: ModelIDInput | null,
  content?: ModelStringInput | null,
  mediaTime?: ModelIntInput | null,
  owner?: ModelStringInput | null,
  and?: Array< ModelNoteFilterInput | null > | null,
  or?: Array< ModelNoteFilterInput | null > | null,
  not?: ModelNoteFilterInput | null,
  noteMediaId?: ModelIDInput | null,
};

export type ModelNoteConnection = {
  __typename: "ModelNoteConnection",
  items:  Array<Note | null >,
  nextToken?: string | null,
};

export type ModelAssetFilterInput = {
  locator?: ModelStringInput | null,
  title?: ModelStringInput | null,
  assetType?: ModelAssetTypeInput | null,
  mediaId?: ModelIDInput | null,
  and?: Array< ModelAssetFilterInput | null > | null,
  or?: Array< ModelAssetFilterInput | null > | null,
  not?: ModelAssetFilterInput | null,
};

export type ModelStringKeyConditionInput = {
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
};

export type ModelRecentPlayedFilterInput = {
  owner?: ModelIDInput | null,
  lastPlayed?: ModelStringInput | null,
  playbackPercentage?: ModelFloatInput | null,
  and?: Array< ModelRecentPlayedFilterInput | null > | null,
  or?: Array< ModelRecentPlayedFilterInput | null > | null,
  not?: ModelRecentPlayedFilterInput | null,
  recentPlayedMediaId?: ModelIDInput | null,
};

export type ModelRecentPlayedConnection = {
  __typename: "ModelRecentPlayedConnection",
  items:  Array<RecentPlayed | null >,
  nextToken?: string | null,
};

export type ModelUserProfileFilterInput = {
  id?: ModelIDInput | null,
  displayName?: ModelStringInput | null,
  profilePic?: ModelStringInput | null,
  owner?: ModelStringInput | null,
  and?: Array< ModelUserProfileFilterInput | null > | null,
  or?: Array< ModelUserProfileFilterInput | null > | null,
  not?: ModelUserProfileFilterInput | null,
  commentLikesId?: ModelIDInput | null,
};

export type ModelMediaContentTagFilterInput = {
  id?: ModelIDInput | null,
  mediaId?: ModelIDInput | null,
  contentTagId?: ModelIDInput | null,
  and?: Array< ModelMediaContentTagFilterInput | null > | null,
  or?: Array< ModelMediaContentTagFilterInput | null > | null,
  not?: ModelMediaContentTagFilterInput | null,
};

export type ModelMediaLikesFilterInput = {
  id?: ModelIDInput | null,
  mediaId?: ModelIDInput | null,
  userProfileId?: ModelIDInput | null,
  and?: Array< ModelMediaLikesFilterInput | null > | null,
  or?: Array< ModelMediaLikesFilterInput | null > | null,
  not?: ModelMediaLikesFilterInput | null,
};

export type ModelSubscriptionCarouselCardFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  type?: ModelSubscriptionStringInput | null,
  title?: ModelSubscriptionStringInput | null,
  order?: ModelSubscriptionIntInput | null,
  description?: ModelSubscriptionStringInput | null,
  and?: Array< ModelSubscriptionCarouselCardFilterInput | null > | null,
  or?: Array< ModelSubscriptionCarouselCardFilterInput | null > | null,
};

export type ModelSubscriptionIDInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  in?: Array< string | null > | null,
  notIn?: Array< string | null > | null,
};

export type ModelSubscriptionStringInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  in?: Array< string | null > | null,
  notIn?: Array< string | null > | null,
};

export type ModelSubscriptionIntInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
  in?: Array< number | null > | null,
  notIn?: Array< number | null > | null,
};

export type ModelSubscriptionCommentFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  content?: ModelSubscriptionStringInput | null,
  authorID?: ModelSubscriptionIDInput | null,
  commentVisibility?: ModelSubscriptionStringInput | null,
  mediaId?: ModelSubscriptionIDInput | null,
  and?: Array< ModelSubscriptionCommentFilterInput | null > | null,
  or?: Array< ModelSubscriptionCommentFilterInput | null > | null,
};

export type ModelSubscriptionImageFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  height?: ModelSubscriptionIntInput | null,
  imageType?: ModelSubscriptionStringInput | null,
  url?: ModelSubscriptionStringInput | null,
  width?: ModelSubscriptionIntInput | null,
  and?: Array< ModelSubscriptionImageFilterInput | null > | null,
  or?: Array< ModelSubscriptionImageFilterInput | null > | null,
};

export type ModelSubscriptionMediaFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  mediaType?: ModelSubscriptionStringInput | null,
  slugId?: ModelSubscriptionStringInput | null,
  title?: ModelSubscriptionStringInput | null,
  description?: ModelSubscriptionStringInput | null,
  category?: ModelSubscriptionStringInput | null,
  duration?: ModelSubscriptionIntInput | null,
  publishAt?: ModelSubscriptionStringInput | null,
  subtitle?: ModelSubscriptionStringInput | null,
  validUntil?: ModelSubscriptionStringInput | null,
  mediaVisibility?: ModelSubscriptionStringInput | null,
  and?: Array< ModelSubscriptionMediaFilterInput | null > | null,
  or?: Array< ModelSubscriptionMediaFilterInput | null > | null,
};

export type ModelSubscriptionShareFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  title?: ModelSubscriptionStringInput | null,
  description?: ModelSubscriptionStringInput | null,
  and?: Array< ModelSubscriptionShareFilterInput | null > | null,
  or?: Array< ModelSubscriptionShareFilterInput | null > | null,
};

export type ModelSubscriptionContentTagFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  name?: ModelSubscriptionStringInput | null,
  and?: Array< ModelSubscriptionContentTagFilterInput | null > | null,
  or?: Array< ModelSubscriptionContentTagFilterInput | null > | null,
};

export type ModelSubscriptionMediaRelationshipsFilterInput = {
  and?: Array< ModelSubscriptionMediaRelationshipsFilterInput | null > | null,
  or?: Array< ModelSubscriptionMediaRelationshipsFilterInput | null > | null,
};

export type ModelSubscriptionNoteFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  content?: ModelSubscriptionStringInput | null,
  mediaTime?: ModelSubscriptionIntInput | null,
  and?: Array< ModelSubscriptionNoteFilterInput | null > | null,
  or?: Array< ModelSubscriptionNoteFilterInput | null > | null,
};

export type ModelSubscriptionAssetFilterInput = {
  locator?: ModelSubscriptionStringInput | null,
  title?: ModelSubscriptionStringInput | null,
  assetType?: ModelSubscriptionStringInput | null,
  mediaId?: ModelSubscriptionIDInput | null,
  and?: Array< ModelSubscriptionAssetFilterInput | null > | null,
  or?: Array< ModelSubscriptionAssetFilterInput | null > | null,
};

export type ModelSubscriptionRecentPlayedFilterInput = {
  lastPlayed?: ModelSubscriptionStringInput | null,
  playbackPercentage?: ModelSubscriptionFloatInput | null,
  and?: Array< ModelSubscriptionRecentPlayedFilterInput | null > | null,
  or?: Array< ModelSubscriptionRecentPlayedFilterInput | null > | null,
};

export type ModelSubscriptionFloatInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
  in?: Array< number | null > | null,
  notIn?: Array< number | null > | null,
};

export type ModelSubscriptionUserProfileFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  displayName?: ModelSubscriptionStringInput | null,
  profilePic?: ModelSubscriptionStringInput | null,
  and?: Array< ModelSubscriptionUserProfileFilterInput | null > | null,
  or?: Array< ModelSubscriptionUserProfileFilterInput | null > | null,
};

export type ModelSubscriptionMediaContentTagFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  mediaId?: ModelSubscriptionIDInput | null,
  contentTagId?: ModelSubscriptionIDInput | null,
  and?: Array< ModelSubscriptionMediaContentTagFilterInput | null > | null,
  or?: Array< ModelSubscriptionMediaContentTagFilterInput | null > | null,
};

export type ModelSubscriptionMediaLikesFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  mediaId?: ModelSubscriptionIDInput | null,
  userProfileId?: ModelSubscriptionIDInput | null,
  and?: Array< ModelSubscriptionMediaLikesFilterInput | null > | null,
  or?: Array< ModelSubscriptionMediaLikesFilterInput | null > | null,
};

export type UpdateCognitoUserMutationVariables = {
  input: UpdateCognitoUserInput,
};

export type UpdateCognitoUserMutation = {
  updateCognitoUser?: string | null,
};

export type CreateCarouselCardMutationVariables = {
  input: CreateCarouselCardInput,
  condition?: ModelCarouselCardConditionInput | null,
};

export type CreateCarouselCardMutation = {
  createCarouselCard?:  {
    __typename: "CarouselCard",
    id: string,
    type: CarouselCardType,
    title?: string | null,
    order: number,
    description?: string | null,
    image?:  {
      __typename: "Image",
      id: string,
      height?: number | null,
      imageType: ImageType,
      url: string,
      width?: number | null,
      createdAt: string,
      updatedAt: string,
      mediaImagesId?: string | null,
      shareImagesId?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    carouselCardImageId?: string | null,
  } | null,
};

export type UpdateCarouselCardMutationVariables = {
  input: UpdateCarouselCardInput,
  condition?: ModelCarouselCardConditionInput | null,
};

export type UpdateCarouselCardMutation = {
  updateCarouselCard?:  {
    __typename: "CarouselCard",
    id: string,
    type: CarouselCardType,
    title?: string | null,
    order: number,
    description?: string | null,
    image?:  {
      __typename: "Image",
      id: string,
      height?: number | null,
      imageType: ImageType,
      url: string,
      width?: number | null,
      createdAt: string,
      updatedAt: string,
      mediaImagesId?: string | null,
      shareImagesId?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    carouselCardImageId?: string | null,
  } | null,
};

export type DeleteCarouselCardMutationVariables = {
  input: DeleteCarouselCardInput,
  condition?: ModelCarouselCardConditionInput | null,
};

export type DeleteCarouselCardMutation = {
  deleteCarouselCard?:  {
    __typename: "CarouselCard",
    id: string,
    type: CarouselCardType,
    title?: string | null,
    order: number,
    description?: string | null,
    image?:  {
      __typename: "Image",
      id: string,
      height?: number | null,
      imageType: ImageType,
      url: string,
      width?: number | null,
      createdAt: string,
      updatedAt: string,
      mediaImagesId?: string | null,
      shareImagesId?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    carouselCardImageId?: string | null,
  } | null,
};

export type CreateCommentMutationVariables = {
  input: CreateCommentInput,
  condition?: ModelCommentConditionInput | null,
};

export type CreateCommentMutation = {
  createComment?:  {
    __typename: "Comment",
    id: string,
    content?: string | null,
    authorID?: string | null,
    author?:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    } | null,
    likes?:  {
      __typename: "ModelUserProfileConnection",
      nextToken?: string | null,
    } | null,
    replies?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    commentVisibility?: CommentVisibility | null,
    mediaId: string,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    commentRepliesId?: string | null,
    commentAuthorId?: string | null,
  } | null,
};

export type UpdateCommentMutationVariables = {
  input: UpdateCommentInput,
  condition?: ModelCommentConditionInput | null,
};

export type UpdateCommentMutation = {
  updateComment?:  {
    __typename: "Comment",
    id: string,
    content?: string | null,
    authorID?: string | null,
    author?:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    } | null,
    likes?:  {
      __typename: "ModelUserProfileConnection",
      nextToken?: string | null,
    } | null,
    replies?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    commentVisibility?: CommentVisibility | null,
    mediaId: string,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    commentRepliesId?: string | null,
    commentAuthorId?: string | null,
  } | null,
};

export type DeleteCommentMutationVariables = {
  input: DeleteCommentInput,
  condition?: ModelCommentConditionInput | null,
};

export type DeleteCommentMutation = {
  deleteComment?:  {
    __typename: "Comment",
    id: string,
    content?: string | null,
    authorID?: string | null,
    author?:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    } | null,
    likes?:  {
      __typename: "ModelUserProfileConnection",
      nextToken?: string | null,
    } | null,
    replies?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    commentVisibility?: CommentVisibility | null,
    mediaId: string,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    commentRepliesId?: string | null,
    commentAuthorId?: string | null,
  } | null,
};

export type CreateImageMutationVariables = {
  input: CreateImageInput,
  condition?: ModelImageConditionInput | null,
};

export type CreateImageMutation = {
  createImage?:  {
    __typename: "Image",
    id: string,
    height?: number | null,
    imageType: ImageType,
    url: string,
    width?: number | null,
    createdAt: string,
    updatedAt: string,
    mediaImagesId?: string | null,
    shareImagesId?: string | null,
  } | null,
};

export type UpdateImageMutationVariables = {
  input: UpdateImageInput,
  condition?: ModelImageConditionInput | null,
};

export type UpdateImageMutation = {
  updateImage?:  {
    __typename: "Image",
    id: string,
    height?: number | null,
    imageType: ImageType,
    url: string,
    width?: number | null,
    createdAt: string,
    updatedAt: string,
    mediaImagesId?: string | null,
    shareImagesId?: string | null,
  } | null,
};

export type DeleteImageMutationVariables = {
  input: DeleteImageInput,
  condition?: ModelImageConditionInput | null,
};

export type DeleteImageMutation = {
  deleteImage?:  {
    __typename: "Image",
    id: string,
    height?: number | null,
    imageType: ImageType,
    url: string,
    width?: number | null,
    createdAt: string,
    updatedAt: string,
    mediaImagesId?: string | null,
    shareImagesId?: string | null,
  } | null,
};

export type CreateMediaMutationVariables = {
  input: CreateMediaInput,
  condition?: ModelMediaConditionInput | null,
};

export type CreateMediaMutation = {
  createMedia?:  {
    __typename: "Media",
    id: string,
    mediaType: MediaType,
    slugId: string,
    title: string,
    description?: string | null,
    category?: string | null,
    duration?: number | null,
    publishAt?: string | null,
    subtitle?: string | null,
    validUntil?: string | null,
    mediaVisibility?: MediaVisibility | null,
    shareContent?:  {
      __typename: "Share",
      id: string,
      title: string,
      description: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    playbackContents?:  {
      __typename: "ModelAssetConnection",
      nextToken?: string | null,
    } | null,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    tags?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    comments?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    childRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    parentRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    mediaRelationshipsMediasId?: string | null,
    mediaShareContentId?: string | null,
    mediaChildRelationshipsId?: string | null,
    mediaParentRelationshipsId?: string | null,
    owner?: string | null,
  } | null,
};

export type UpdateMediaMutationVariables = {
  input: UpdateMediaInput,
  condition?: ModelMediaConditionInput | null,
};

export type UpdateMediaMutation = {
  updateMedia?:  {
    __typename: "Media",
    id: string,
    mediaType: MediaType,
    slugId: string,
    title: string,
    description?: string | null,
    category?: string | null,
    duration?: number | null,
    publishAt?: string | null,
    subtitle?: string | null,
    validUntil?: string | null,
    mediaVisibility?: MediaVisibility | null,
    shareContent?:  {
      __typename: "Share",
      id: string,
      title: string,
      description: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    playbackContents?:  {
      __typename: "ModelAssetConnection",
      nextToken?: string | null,
    } | null,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    tags?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    comments?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    childRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    parentRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    mediaRelationshipsMediasId?: string | null,
    mediaShareContentId?: string | null,
    mediaChildRelationshipsId?: string | null,
    mediaParentRelationshipsId?: string | null,
    owner?: string | null,
  } | null,
};

export type DeleteMediaMutationVariables = {
  input: DeleteMediaInput,
  condition?: ModelMediaConditionInput | null,
};

export type DeleteMediaMutation = {
  deleteMedia?:  {
    __typename: "Media",
    id: string,
    mediaType: MediaType,
    slugId: string,
    title: string,
    description?: string | null,
    category?: string | null,
    duration?: number | null,
    publishAt?: string | null,
    subtitle?: string | null,
    validUntil?: string | null,
    mediaVisibility?: MediaVisibility | null,
    shareContent?:  {
      __typename: "Share",
      id: string,
      title: string,
      description: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    playbackContents?:  {
      __typename: "ModelAssetConnection",
      nextToken?: string | null,
    } | null,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    tags?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    comments?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    childRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    parentRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    mediaRelationshipsMediasId?: string | null,
    mediaShareContentId?: string | null,
    mediaChildRelationshipsId?: string | null,
    mediaParentRelationshipsId?: string | null,
    owner?: string | null,
  } | null,
};

export type CreateShareMutationVariables = {
  input: CreateShareInput,
  condition?: ModelShareConditionInput | null,
};

export type CreateShareMutation = {
  createShare?:  {
    __typename: "Share",
    id: string,
    title: string,
    description: string,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type UpdateShareMutationVariables = {
  input: UpdateShareInput,
  condition?: ModelShareConditionInput | null,
};

export type UpdateShareMutation = {
  updateShare?:  {
    __typename: "Share",
    id: string,
    title: string,
    description: string,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type DeleteShareMutationVariables = {
  input: DeleteShareInput,
  condition?: ModelShareConditionInput | null,
};

export type DeleteShareMutation = {
  deleteShare?:  {
    __typename: "Share",
    id: string,
    title: string,
    description: string,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type CreateContentTagMutationVariables = {
  input: CreateContentTagInput,
  condition?: ModelContentTagConditionInput | null,
};

export type CreateContentTagMutation = {
  createContentTag?:  {
    __typename: "ContentTag",
    id: string,
    name: string,
    medias?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type UpdateContentTagMutationVariables = {
  input: UpdateContentTagInput,
  condition?: ModelContentTagConditionInput | null,
};

export type UpdateContentTagMutation = {
  updateContentTag?:  {
    __typename: "ContentTag",
    id: string,
    name: string,
    medias?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type DeleteContentTagMutationVariables = {
  input: DeleteContentTagInput,
  condition?: ModelContentTagConditionInput | null,
};

export type DeleteContentTagMutation = {
  deleteContentTag?:  {
    __typename: "ContentTag",
    id: string,
    name: string,
    medias?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type CreateMediaRelationshipsMutationVariables = {
  input: CreateMediaRelationshipsInput,
  condition?: ModelMediaRelationshipsConditionInput | null,
};

export type CreateMediaRelationshipsMutation = {
  createMediaRelationships?:  {
    __typename: "MediaRelationships",
    medias?:  {
      __typename: "ModelMediaConnection",
      nextToken?: string | null,
    } | null,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type UpdateMediaRelationshipsMutationVariables = {
  input: UpdateMediaRelationshipsInput,
  condition?: ModelMediaRelationshipsConditionInput | null,
};

export type UpdateMediaRelationshipsMutation = {
  updateMediaRelationships?:  {
    __typename: "MediaRelationships",
    medias?:  {
      __typename: "ModelMediaConnection",
      nextToken?: string | null,
    } | null,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type DeleteMediaRelationshipsMutationVariables = {
  input: DeleteMediaRelationshipsInput,
  condition?: ModelMediaRelationshipsConditionInput | null,
};

export type DeleteMediaRelationshipsMutation = {
  deleteMediaRelationships?:  {
    __typename: "MediaRelationships",
    medias?:  {
      __typename: "ModelMediaConnection",
      nextToken?: string | null,
    } | null,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type CreateNoteMutationVariables = {
  input: CreateNoteInput,
  condition?: ModelNoteConditionInput | null,
};

export type CreateNoteMutation = {
  createNote?:  {
    __typename: "Note",
    id: string,
    content: string,
    mediaTime?: number | null,
    Media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    noteMediaId?: string | null,
  } | null,
};

export type UpdateNoteMutationVariables = {
  input: UpdateNoteInput,
  condition?: ModelNoteConditionInput | null,
};

export type UpdateNoteMutation = {
  updateNote?:  {
    __typename: "Note",
    id: string,
    content: string,
    mediaTime?: number | null,
    Media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    noteMediaId?: string | null,
  } | null,
};

export type DeleteNoteMutationVariables = {
  input: DeleteNoteInput,
  condition?: ModelNoteConditionInput | null,
};

export type DeleteNoteMutation = {
  deleteNote?:  {
    __typename: "Note",
    id: string,
    content: string,
    mediaTime?: number | null,
    Media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    noteMediaId?: string | null,
  } | null,
};

export type CreateAssetMutationVariables = {
  input: CreateAssetInput,
  condition?: ModelAssetConditionInput | null,
};

export type CreateAssetMutation = {
  createAsset?:  {
    __typename: "Asset",
    locator: string,
    title?: string | null,
    assetType?: AssetType | null,
    mediaId: string,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type UpdateAssetMutationVariables = {
  input: UpdateAssetInput,
  condition?: ModelAssetConditionInput | null,
};

export type UpdateAssetMutation = {
  updateAsset?:  {
    __typename: "Asset",
    locator: string,
    title?: string | null,
    assetType?: AssetType | null,
    mediaId: string,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type DeleteAssetMutationVariables = {
  input: DeleteAssetInput,
  condition?: ModelAssetConditionInput | null,
};

export type DeleteAssetMutation = {
  deleteAsset?:  {
    __typename: "Asset",
    locator: string,
    title?: string | null,
    assetType?: AssetType | null,
    mediaId: string,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type CreateRecentPlayedMutationVariables = {
  input: CreateRecentPlayedInput,
  condition?: ModelRecentPlayedConditionInput | null,
};

export type CreateRecentPlayedMutation = {
  createRecentPlayed?:  {
    __typename: "RecentPlayed",
    owner: string,
    lastPlayed: string,
    media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    playbackPercentage?: number | null,
    createdAt: string,
    updatedAt: string,
    recentPlayedMediaId?: string | null,
  } | null,
};

export type UpdateRecentPlayedMutationVariables = {
  input: UpdateRecentPlayedInput,
  condition?: ModelRecentPlayedConditionInput | null,
};

export type UpdateRecentPlayedMutation = {
  updateRecentPlayed?:  {
    __typename: "RecentPlayed",
    owner: string,
    lastPlayed: string,
    media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    playbackPercentage?: number | null,
    createdAt: string,
    updatedAt: string,
    recentPlayedMediaId?: string | null,
  } | null,
};

export type DeleteRecentPlayedMutationVariables = {
  input: DeleteRecentPlayedInput,
  condition?: ModelRecentPlayedConditionInput | null,
};

export type DeleteRecentPlayedMutation = {
  deleteRecentPlayed?:  {
    __typename: "RecentPlayed",
    owner: string,
    lastPlayed: string,
    media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    playbackPercentage?: number | null,
    createdAt: string,
    updatedAt: string,
    recentPlayedMediaId?: string | null,
  } | null,
};

export type CreateUserProfileMutationVariables = {
  input: CreateUserProfileInput,
  condition?: ModelUserProfileConditionInput | null,
};

export type CreateUserProfileMutation = {
  createUserProfile?:  {
    __typename: "UserProfile",
    id: string,
    displayName: string,
    profilePic?: string | null,
    socialMediaLinks?:  {
      __typename: "SocialMediaLinks",
      twitter?: string | null,
      linkedin?: string | null,
      facebook?: string | null,
    } | null,
    owner?: string | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    commentLikesId?: string | null,
  } | null,
};

export type UpdateUserProfileMutationVariables = {
  input: UpdateUserProfileInput,
  condition?: ModelUserProfileConditionInput | null,
};

export type UpdateUserProfileMutation = {
  updateUserProfile?:  {
    __typename: "UserProfile",
    id: string,
    displayName: string,
    profilePic?: string | null,
    socialMediaLinks?:  {
      __typename: "SocialMediaLinks",
      twitter?: string | null,
      linkedin?: string | null,
      facebook?: string | null,
    } | null,
    owner?: string | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    commentLikesId?: string | null,
  } | null,
};

export type DeleteUserProfileMutationVariables = {
  input: DeleteUserProfileInput,
  condition?: ModelUserProfileConditionInput | null,
};

export type DeleteUserProfileMutation = {
  deleteUserProfile?:  {
    __typename: "UserProfile",
    id: string,
    displayName: string,
    profilePic?: string | null,
    socialMediaLinks?:  {
      __typename: "SocialMediaLinks",
      twitter?: string | null,
      linkedin?: string | null,
      facebook?: string | null,
    } | null,
    owner?: string | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    commentLikesId?: string | null,
  } | null,
};

export type CreateMediaContentTagMutationVariables = {
  input: CreateMediaContentTagInput,
  condition?: ModelMediaContentTagConditionInput | null,
};

export type CreateMediaContentTagMutation = {
  createMediaContentTag?:  {
    __typename: "MediaContentTag",
    id: string,
    mediaId: string,
    contentTagId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    contentTag:  {
      __typename: "ContentTag",
      id: string,
      name: string,
      createdAt: string,
      updatedAt: string,
    },
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type UpdateMediaContentTagMutationVariables = {
  input: UpdateMediaContentTagInput,
  condition?: ModelMediaContentTagConditionInput | null,
};

export type UpdateMediaContentTagMutation = {
  updateMediaContentTag?:  {
    __typename: "MediaContentTag",
    id: string,
    mediaId: string,
    contentTagId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    contentTag:  {
      __typename: "ContentTag",
      id: string,
      name: string,
      createdAt: string,
      updatedAt: string,
    },
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type DeleteMediaContentTagMutationVariables = {
  input: DeleteMediaContentTagInput,
  condition?: ModelMediaContentTagConditionInput | null,
};

export type DeleteMediaContentTagMutation = {
  deleteMediaContentTag?:  {
    __typename: "MediaContentTag",
    id: string,
    mediaId: string,
    contentTagId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    contentTag:  {
      __typename: "ContentTag",
      id: string,
      name: string,
      createdAt: string,
      updatedAt: string,
    },
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type CreateMediaLikesMutationVariables = {
  input: CreateMediaLikesInput,
  condition?: ModelMediaLikesConditionInput | null,
};

export type CreateMediaLikesMutation = {
  createMediaLikes?:  {
    __typename: "MediaLikes",
    id: string,
    mediaId: string,
    userProfileId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    userProfile:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    },
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type UpdateMediaLikesMutationVariables = {
  input: UpdateMediaLikesInput,
  condition?: ModelMediaLikesConditionInput | null,
};

export type UpdateMediaLikesMutation = {
  updateMediaLikes?:  {
    __typename: "MediaLikes",
    id: string,
    mediaId: string,
    userProfileId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    userProfile:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    },
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type DeleteMediaLikesMutationVariables = {
  input: DeleteMediaLikesInput,
  condition?: ModelMediaLikesConditionInput | null,
};

export type DeleteMediaLikesMutation = {
  deleteMediaLikes?:  {
    __typename: "MediaLikes",
    id: string,
    mediaId: string,
    userProfileId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    userProfile:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    },
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type GetPlaybackMediaQueryVariables = {
  input: ModelPlaybackMediaInput,
};

export type GetPlaybackMediaQuery = {
  getPlaybackMedia?:  {
    __typename: "PlaybackMedia",
    src: string,
    poster?: string | null,
    thumbPreview?:  {
      __typename: "ThumbPreview",
      width: number,
      height: number,
      duration: number,
      url: string,
      frameWidth: number,
      frameHeight: number,
      frameCount: number,
    } | null,
    tracks:  Array< {
      __typename: "Track",
      lang: string,
      label: string,
      src?: string | null,
      content?: string | null,
      type?: string | null,
      kind?: string | null,
      default?: boolean | null,
    } | null >,
  } | null,
};

export type GetCarouselCardQueryVariables = {
  type: CarouselCardType,
  order: number,
};

export type GetCarouselCardQuery = {
  getCarouselCard?:  {
    __typename: "CarouselCard",
    id: string,
    type: CarouselCardType,
    title?: string | null,
    order: number,
    description?: string | null,
    image?:  {
      __typename: "Image",
      id: string,
      height?: number | null,
      imageType: ImageType,
      url: string,
      width?: number | null,
      createdAt: string,
      updatedAt: string,
      mediaImagesId?: string | null,
      shareImagesId?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    carouselCardImageId?: string | null,
  } | null,
};

export type ListCarouselCardsQueryVariables = {
  type?: CarouselCardType | null,
  order?: ModelIntKeyConditionInput | null,
  filter?: ModelCarouselCardFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
  sortDirection?: ModelSortDirection | null,
};

export type ListCarouselCardsQuery = {
  listCarouselCards?:  {
    __typename: "ModelCarouselCardConnection",
    items:  Array< {
      __typename: "CarouselCard",
      id: string,
      type: CarouselCardType,
      title?: string | null,
      order: number,
      description?: string | null,
      createdAt: string,
      updatedAt: string,
      carouselCardImageId?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetCommentQueryVariables = {
  id: string,
};

export type GetCommentQuery = {
  getComment?:  {
    __typename: "Comment",
    id: string,
    content?: string | null,
    authorID?: string | null,
    author?:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    } | null,
    likes?:  {
      __typename: "ModelUserProfileConnection",
      nextToken?: string | null,
    } | null,
    replies?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    commentVisibility?: CommentVisibility | null,
    mediaId: string,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    commentRepliesId?: string | null,
    commentAuthorId?: string | null,
  } | null,
};

export type ListCommentsQueryVariables = {
  filter?: ModelCommentFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListCommentsQuery = {
  listComments?:  {
    __typename: "ModelCommentConnection",
    items:  Array< {
      __typename: "Comment",
      id: string,
      content?: string | null,
      authorID?: string | null,
      commentVisibility?: CommentVisibility | null,
      mediaId: string,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentRepliesId?: string | null,
      commentAuthorId?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type CommentsByMediaIdQueryVariables = {
  mediaId: string,
  sortDirection?: ModelSortDirection | null,
  filter?: ModelCommentFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type CommentsByMediaIdQuery = {
  commentsByMediaId?:  {
    __typename: "ModelCommentConnection",
    items:  Array< {
      __typename: "Comment",
      id: string,
      content?: string | null,
      authorID?: string | null,
      commentVisibility?: CommentVisibility | null,
      mediaId: string,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentRepliesId?: string | null,
      commentAuthorId?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetImageQueryVariables = {
  id: string,
};

export type GetImageQuery = {
  getImage?:  {
    __typename: "Image",
    id: string,
    height?: number | null,
    imageType: ImageType,
    url: string,
    width?: number | null,
    createdAt: string,
    updatedAt: string,
    mediaImagesId?: string | null,
    shareImagesId?: string | null,
  } | null,
};

export type ListImagesQueryVariables = {
  filter?: ModelImageFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListImagesQuery = {
  listImages?:  {
    __typename: "ModelImageConnection",
    items:  Array< {
      __typename: "Image",
      id: string,
      height?: number | null,
      imageType: ImageType,
      url: string,
      width?: number | null,
      createdAt: string,
      updatedAt: string,
      mediaImagesId?: string | null,
      shareImagesId?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetMediaQueryVariables = {
  id: string,
};

export type GetMediaQuery = {
  getMedia?:  {
    __typename: "Media",
    id: string,
    mediaType: MediaType,
    slugId: string,
    title: string,
    description?: string | null,
    category?: string | null,
    duration?: number | null,
    publishAt?: string | null,
    subtitle?: string | null,
    validUntil?: string | null,
    mediaVisibility?: MediaVisibility | null,
    shareContent?:  {
      __typename: "Share",
      id: string,
      title: string,
      description: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    playbackContents?:  {
      __typename: "ModelAssetConnection",
      nextToken?: string | null,
    } | null,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    tags?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    comments?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    childRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    parentRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    mediaRelationshipsMediasId?: string | null,
    mediaShareContentId?: string | null,
    mediaChildRelationshipsId?: string | null,
    mediaParentRelationshipsId?: string | null,
    owner?: string | null,
  } | null,
};

export type ListMediaQueryVariables = {
  filter?: ModelMediaFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListMediaQuery = {
  listMedia?:  {
    __typename: "ModelMediaConnection",
    items:  Array< {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type MediaBySlugIdQueryVariables = {
  slugId: string,
  sortDirection?: ModelSortDirection | null,
  filter?: ModelMediaFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type MediaBySlugIdQuery = {
  mediaBySlugId?:  {
    __typename: "ModelMediaConnection",
    items:  Array< {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type SearchMediaQueryVariables = {
  filter?: SearchableMediaFilterInput | null,
  sort?: Array< SearchableMediaSortInput | null > | null,
  limit?: number | null,
  nextToken?: string | null,
  from?: number | null,
  aggregates?: Array< SearchableMediaAggregationInput | null > | null,
};

export type SearchMediaQuery = {
  searchMedia?:  {
    __typename: "SearchableMediaConnection",
    items:  Array< {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
    total?: number | null,
    aggregateItems:  Array< {
      __typename: "SearchableAggregateResult",
      name: string,
      result: ( {
          __typename: "SearchableAggregateScalarResult",
          value: number,
        } | {
          __typename: "SearchableAggregateBucketResult",
          buckets?:  Array< {
            __typename: string,
            key: string,
            doc_count: number,
          } | null > | null,
        }
      ) | null,
    } | null >,
  } | null,
};

export type GetShareQueryVariables = {
  id: string,
};

export type GetShareQuery = {
  getShare?:  {
    __typename: "Share",
    id: string,
    title: string,
    description: string,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type ListSharesQueryVariables = {
  filter?: ModelShareFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListSharesQuery = {
  listShares?:  {
    __typename: "ModelShareConnection",
    items:  Array< {
      __typename: "Share",
      id: string,
      title: string,
      description: string,
      createdAt: string,
      updatedAt: string,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetContentTagQueryVariables = {
  id: string,
};

export type GetContentTagQuery = {
  getContentTag?:  {
    __typename: "ContentTag",
    id: string,
    name: string,
    medias?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type ListContentTagsQueryVariables = {
  filter?: ModelContentTagFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListContentTagsQuery = {
  listContentTags?:  {
    __typename: "ModelContentTagConnection",
    items:  Array< {
      __typename: "ContentTag",
      id: string,
      name: string,
      createdAt: string,
      updatedAt: string,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetMediaRelationshipsQueryVariables = {
  id: string,
};

export type GetMediaRelationshipsQuery = {
  getMediaRelationships?:  {
    __typename: "MediaRelationships",
    medias?:  {
      __typename: "ModelMediaConnection",
      nextToken?: string | null,
    } | null,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type ListMediaRelationshipsQueryVariables = {
  filter?: ModelMediaRelationshipsFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListMediaRelationshipsQuery = {
  listMediaRelationships?:  {
    __typename: "ModelMediaRelationshipsConnection",
    items:  Array< {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetNoteQueryVariables = {
  id: string,
};

export type GetNoteQuery = {
  getNote?:  {
    __typename: "Note",
    id: string,
    content: string,
    mediaTime?: number | null,
    Media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    noteMediaId?: string | null,
  } | null,
};

export type ListNotesQueryVariables = {
  filter?: ModelNoteFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListNotesQuery = {
  listNotes?:  {
    __typename: "ModelNoteConnection",
    items:  Array< {
      __typename: "Note",
      id: string,
      content: string,
      mediaTime?: number | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      noteMediaId?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetAssetQueryVariables = {
  id: string,
};

export type GetAssetQuery = {
  getAsset?:  {
    __typename: "Asset",
    locator: string,
    title?: string | null,
    assetType?: AssetType | null,
    mediaId: string,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type ListAssetsQueryVariables = {
  filter?: ModelAssetFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListAssetsQuery = {
  listAssets?:  {
    __typename: "ModelAssetConnection",
    items:  Array< {
      __typename: "Asset",
      locator: string,
      title?: string | null,
      assetType?: AssetType | null,
      mediaId: string,
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type AssetsByMediaIdQueryVariables = {
  mediaId: string,
  sortDirection?: ModelSortDirection | null,
  filter?: ModelAssetFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type AssetsByMediaIdQuery = {
  assetsByMediaId?:  {
    __typename: "ModelAssetConnection",
    items:  Array< {
      __typename: "Asset",
      locator: string,
      title?: string | null,
      assetType?: AssetType | null,
      mediaId: string,
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetRecentPlayedQueryVariables = {
  owner: string,
  lastPlayed: string,
};

export type GetRecentPlayedQuery = {
  getRecentPlayed?:  {
    __typename: "RecentPlayed",
    owner: string,
    lastPlayed: string,
    media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    playbackPercentage?: number | null,
    createdAt: string,
    updatedAt: string,
    recentPlayedMediaId?: string | null,
  } | null,
};

export type ListRecentPlayedsQueryVariables = {
  owner?: string | null,
  lastPlayed?: ModelStringKeyConditionInput | null,
  filter?: ModelRecentPlayedFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
  sortDirection?: ModelSortDirection | null,
};

export type ListRecentPlayedsQuery = {
  listRecentPlayeds?:  {
    __typename: "ModelRecentPlayedConnection",
    items:  Array< {
      __typename: "RecentPlayed",
      owner: string,
      lastPlayed: string,
      playbackPercentage?: number | null,
      createdAt: string,
      updatedAt: string,
      recentPlayedMediaId?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetUserProfileQueryVariables = {
  id: string,
};

export type GetUserProfileQuery = {
  getUserProfile?:  {
    __typename: "UserProfile",
    id: string,
    displayName: string,
    profilePic?: string | null,
    socialMediaLinks?:  {
      __typename: "SocialMediaLinks",
      twitter?: string | null,
      linkedin?: string | null,
      facebook?: string | null,
    } | null,
    owner?: string | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    commentLikesId?: string | null,
  } | null,
};

export type ListUserProfilesQueryVariables = {
  filter?: ModelUserProfileFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListUserProfilesQuery = {
  listUserProfiles?:  {
    __typename: "ModelUserProfileConnection",
    items:  Array< {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetMediaContentTagQueryVariables = {
  id: string,
};

export type GetMediaContentTagQuery = {
  getMediaContentTag?:  {
    __typename: "MediaContentTag",
    id: string,
    mediaId: string,
    contentTagId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    contentTag:  {
      __typename: "ContentTag",
      id: string,
      name: string,
      createdAt: string,
      updatedAt: string,
    },
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type ListMediaContentTagsQueryVariables = {
  filter?: ModelMediaContentTagFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListMediaContentTagsQuery = {
  listMediaContentTags?:  {
    __typename: "ModelMediaContentTagConnection",
    items:  Array< {
      __typename: "MediaContentTag",
      id: string,
      mediaId: string,
      contentTagId: string,
      createdAt: string,
      updatedAt: string,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type MediaContentTagsByMediaIdQueryVariables = {
  mediaId: string,
  sortDirection?: ModelSortDirection | null,
  filter?: ModelMediaContentTagFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type MediaContentTagsByMediaIdQuery = {
  mediaContentTagsByMediaId?:  {
    __typename: "ModelMediaContentTagConnection",
    items:  Array< {
      __typename: "MediaContentTag",
      id: string,
      mediaId: string,
      contentTagId: string,
      createdAt: string,
      updatedAt: string,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type MediaContentTagsByContentTagIdQueryVariables = {
  contentTagId: string,
  sortDirection?: ModelSortDirection | null,
  filter?: ModelMediaContentTagFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type MediaContentTagsByContentTagIdQuery = {
  mediaContentTagsByContentTagId?:  {
    __typename: "ModelMediaContentTagConnection",
    items:  Array< {
      __typename: "MediaContentTag",
      id: string,
      mediaId: string,
      contentTagId: string,
      createdAt: string,
      updatedAt: string,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetMediaLikesQueryVariables = {
  id: string,
};

export type GetMediaLikesQuery = {
  getMediaLikes?:  {
    __typename: "MediaLikes",
    id: string,
    mediaId: string,
    userProfileId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    userProfile:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    },
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type ListMediaLikesQueryVariables = {
  filter?: ModelMediaLikesFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListMediaLikesQuery = {
  listMediaLikes?:  {
    __typename: "ModelMediaLikesConnection",
    items:  Array< {
      __typename: "MediaLikes",
      id: string,
      mediaId: string,
      userProfileId: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type MediaLikesByMediaIdQueryVariables = {
  mediaId: string,
  sortDirection?: ModelSortDirection | null,
  filter?: ModelMediaLikesFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type MediaLikesByMediaIdQuery = {
  mediaLikesByMediaId?:  {
    __typename: "ModelMediaLikesConnection",
    items:  Array< {
      __typename: "MediaLikes",
      id: string,
      mediaId: string,
      userProfileId: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type MediaLikesByUserProfileIdQueryVariables = {
  userProfileId: string,
  sortDirection?: ModelSortDirection | null,
  filter?: ModelMediaLikesFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type MediaLikesByUserProfileIdQuery = {
  mediaLikesByUserProfileId?:  {
    __typename: "ModelMediaLikesConnection",
    items:  Array< {
      __typename: "MediaLikes",
      id: string,
      mediaId: string,
      userProfileId: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type OnCreateCarouselCardSubscriptionVariables = {
  filter?: ModelSubscriptionCarouselCardFilterInput | null,
};

export type OnCreateCarouselCardSubscription = {
  onCreateCarouselCard?:  {
    __typename: "CarouselCard",
    id: string,
    type: CarouselCardType,
    title?: string | null,
    order: number,
    description?: string | null,
    image?:  {
      __typename: "Image",
      id: string,
      height?: number | null,
      imageType: ImageType,
      url: string,
      width?: number | null,
      createdAt: string,
      updatedAt: string,
      mediaImagesId?: string | null,
      shareImagesId?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    carouselCardImageId?: string | null,
  } | null,
};

export type OnUpdateCarouselCardSubscriptionVariables = {
  filter?: ModelSubscriptionCarouselCardFilterInput | null,
};

export type OnUpdateCarouselCardSubscription = {
  onUpdateCarouselCard?:  {
    __typename: "CarouselCard",
    id: string,
    type: CarouselCardType,
    title?: string | null,
    order: number,
    description?: string | null,
    image?:  {
      __typename: "Image",
      id: string,
      height?: number | null,
      imageType: ImageType,
      url: string,
      width?: number | null,
      createdAt: string,
      updatedAt: string,
      mediaImagesId?: string | null,
      shareImagesId?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    carouselCardImageId?: string | null,
  } | null,
};

export type OnDeleteCarouselCardSubscriptionVariables = {
  filter?: ModelSubscriptionCarouselCardFilterInput | null,
};

export type OnDeleteCarouselCardSubscription = {
  onDeleteCarouselCard?:  {
    __typename: "CarouselCard",
    id: string,
    type: CarouselCardType,
    title?: string | null,
    order: number,
    description?: string | null,
    image?:  {
      __typename: "Image",
      id: string,
      height?: number | null,
      imageType: ImageType,
      url: string,
      width?: number | null,
      createdAt: string,
      updatedAt: string,
      mediaImagesId?: string | null,
      shareImagesId?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    carouselCardImageId?: string | null,
  } | null,
};

export type OnCreateCommentSubscriptionVariables = {
  filter?: ModelSubscriptionCommentFilterInput | null,
  owner?: string | null,
};

export type OnCreateCommentSubscription = {
  onCreateComment?:  {
    __typename: "Comment",
    id: string,
    content?: string | null,
    authorID?: string | null,
    author?:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    } | null,
    likes?:  {
      __typename: "ModelUserProfileConnection",
      nextToken?: string | null,
    } | null,
    replies?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    commentVisibility?: CommentVisibility | null,
    mediaId: string,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    commentRepliesId?: string | null,
    commentAuthorId?: string | null,
  } | null,
};

export type OnUpdateCommentSubscriptionVariables = {
  filter?: ModelSubscriptionCommentFilterInput | null,
  owner?: string | null,
};

export type OnUpdateCommentSubscription = {
  onUpdateComment?:  {
    __typename: "Comment",
    id: string,
    content?: string | null,
    authorID?: string | null,
    author?:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    } | null,
    likes?:  {
      __typename: "ModelUserProfileConnection",
      nextToken?: string | null,
    } | null,
    replies?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    commentVisibility?: CommentVisibility | null,
    mediaId: string,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    commentRepliesId?: string | null,
    commentAuthorId?: string | null,
  } | null,
};

export type OnDeleteCommentSubscriptionVariables = {
  filter?: ModelSubscriptionCommentFilterInput | null,
  owner?: string | null,
};

export type OnDeleteCommentSubscription = {
  onDeleteComment?:  {
    __typename: "Comment",
    id: string,
    content?: string | null,
    authorID?: string | null,
    author?:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    } | null,
    likes?:  {
      __typename: "ModelUserProfileConnection",
      nextToken?: string | null,
    } | null,
    replies?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    commentVisibility?: CommentVisibility | null,
    mediaId: string,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    commentRepliesId?: string | null,
    commentAuthorId?: string | null,
  } | null,
};

export type OnCreateImageSubscriptionVariables = {
  filter?: ModelSubscriptionImageFilterInput | null,
};

export type OnCreateImageSubscription = {
  onCreateImage?:  {
    __typename: "Image",
    id: string,
    height?: number | null,
    imageType: ImageType,
    url: string,
    width?: number | null,
    createdAt: string,
    updatedAt: string,
    mediaImagesId?: string | null,
    shareImagesId?: string | null,
  } | null,
};

export type OnUpdateImageSubscriptionVariables = {
  filter?: ModelSubscriptionImageFilterInput | null,
};

export type OnUpdateImageSubscription = {
  onUpdateImage?:  {
    __typename: "Image",
    id: string,
    height?: number | null,
    imageType: ImageType,
    url: string,
    width?: number | null,
    createdAt: string,
    updatedAt: string,
    mediaImagesId?: string | null,
    shareImagesId?: string | null,
  } | null,
};

export type OnDeleteImageSubscriptionVariables = {
  filter?: ModelSubscriptionImageFilterInput | null,
};

export type OnDeleteImageSubscription = {
  onDeleteImage?:  {
    __typename: "Image",
    id: string,
    height?: number | null,
    imageType: ImageType,
    url: string,
    width?: number | null,
    createdAt: string,
    updatedAt: string,
    mediaImagesId?: string | null,
    shareImagesId?: string | null,
  } | null,
};

export type OnCreateMediaSubscriptionVariables = {
  filter?: ModelSubscriptionMediaFilterInput | null,
  owner?: string | null,
};

export type OnCreateMediaSubscription = {
  onCreateMedia?:  {
    __typename: "Media",
    id: string,
    mediaType: MediaType,
    slugId: string,
    title: string,
    description?: string | null,
    category?: string | null,
    duration?: number | null,
    publishAt?: string | null,
    subtitle?: string | null,
    validUntil?: string | null,
    mediaVisibility?: MediaVisibility | null,
    shareContent?:  {
      __typename: "Share",
      id: string,
      title: string,
      description: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    playbackContents?:  {
      __typename: "ModelAssetConnection",
      nextToken?: string | null,
    } | null,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    tags?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    comments?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    childRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    parentRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    mediaRelationshipsMediasId?: string | null,
    mediaShareContentId?: string | null,
    mediaChildRelationshipsId?: string | null,
    mediaParentRelationshipsId?: string | null,
    owner?: string | null,
  } | null,
};

export type OnUpdateMediaSubscriptionVariables = {
  filter?: ModelSubscriptionMediaFilterInput | null,
  owner?: string | null,
};

export type OnUpdateMediaSubscription = {
  onUpdateMedia?:  {
    __typename: "Media",
    id: string,
    mediaType: MediaType,
    slugId: string,
    title: string,
    description?: string | null,
    category?: string | null,
    duration?: number | null,
    publishAt?: string | null,
    subtitle?: string | null,
    validUntil?: string | null,
    mediaVisibility?: MediaVisibility | null,
    shareContent?:  {
      __typename: "Share",
      id: string,
      title: string,
      description: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    playbackContents?:  {
      __typename: "ModelAssetConnection",
      nextToken?: string | null,
    } | null,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    tags?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    comments?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    childRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    parentRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    mediaRelationshipsMediasId?: string | null,
    mediaShareContentId?: string | null,
    mediaChildRelationshipsId?: string | null,
    mediaParentRelationshipsId?: string | null,
    owner?: string | null,
  } | null,
};

export type OnDeleteMediaSubscriptionVariables = {
  filter?: ModelSubscriptionMediaFilterInput | null,
  owner?: string | null,
};

export type OnDeleteMediaSubscription = {
  onDeleteMedia?:  {
    __typename: "Media",
    id: string,
    mediaType: MediaType,
    slugId: string,
    title: string,
    description?: string | null,
    category?: string | null,
    duration?: number | null,
    publishAt?: string | null,
    subtitle?: string | null,
    validUntil?: string | null,
    mediaVisibility?: MediaVisibility | null,
    shareContent?:  {
      __typename: "Share",
      id: string,
      title: string,
      description: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    playbackContents?:  {
      __typename: "ModelAssetConnection",
      nextToken?: string | null,
    } | null,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    tags?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    comments?:  {
      __typename: "ModelCommentConnection",
      nextToken?: string | null,
    } | null,
    childRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    parentRelationships?:  {
      __typename: "MediaRelationships",
      id: string,
      createdAt: string,
      updatedAt: string,
    } | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    mediaRelationshipsMediasId?: string | null,
    mediaShareContentId?: string | null,
    mediaChildRelationshipsId?: string | null,
    mediaParentRelationshipsId?: string | null,
    owner?: string | null,
  } | null,
};

export type OnCreateShareSubscriptionVariables = {
  filter?: ModelSubscriptionShareFilterInput | null,
};

export type OnCreateShareSubscription = {
  onCreateShare?:  {
    __typename: "Share",
    id: string,
    title: string,
    description: string,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnUpdateShareSubscriptionVariables = {
  filter?: ModelSubscriptionShareFilterInput | null,
};

export type OnUpdateShareSubscription = {
  onUpdateShare?:  {
    __typename: "Share",
    id: string,
    title: string,
    description: string,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnDeleteShareSubscriptionVariables = {
  filter?: ModelSubscriptionShareFilterInput | null,
};

export type OnDeleteShareSubscription = {
  onDeleteShare?:  {
    __typename: "Share",
    id: string,
    title: string,
    description: string,
    images?:  {
      __typename: "ModelImageConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnCreateContentTagSubscriptionVariables = {
  filter?: ModelSubscriptionContentTagFilterInput | null,
};

export type OnCreateContentTagSubscription = {
  onCreateContentTag?:  {
    __typename: "ContentTag",
    id: string,
    name: string,
    medias?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnUpdateContentTagSubscriptionVariables = {
  filter?: ModelSubscriptionContentTagFilterInput | null,
};

export type OnUpdateContentTagSubscription = {
  onUpdateContentTag?:  {
    __typename: "ContentTag",
    id: string,
    name: string,
    medias?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnDeleteContentTagSubscriptionVariables = {
  filter?: ModelSubscriptionContentTagFilterInput | null,
};

export type OnDeleteContentTagSubscription = {
  onDeleteContentTag?:  {
    __typename: "ContentTag",
    id: string,
    name: string,
    medias?:  {
      __typename: "ModelMediaContentTagConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnCreateMediaRelationshipsSubscriptionVariables = {
  filter?: ModelSubscriptionMediaRelationshipsFilterInput | null,
};

export type OnCreateMediaRelationshipsSubscription = {
  onCreateMediaRelationships?:  {
    __typename: "MediaRelationships",
    medias?:  {
      __typename: "ModelMediaConnection",
      nextToken?: string | null,
    } | null,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnUpdateMediaRelationshipsSubscriptionVariables = {
  filter?: ModelSubscriptionMediaRelationshipsFilterInput | null,
};

export type OnUpdateMediaRelationshipsSubscription = {
  onUpdateMediaRelationships?:  {
    __typename: "MediaRelationships",
    medias?:  {
      __typename: "ModelMediaConnection",
      nextToken?: string | null,
    } | null,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnDeleteMediaRelationshipsSubscriptionVariables = {
  filter?: ModelSubscriptionMediaRelationshipsFilterInput | null,
};

export type OnDeleteMediaRelationshipsSubscription = {
  onDeleteMediaRelationships?:  {
    __typename: "MediaRelationships",
    medias?:  {
      __typename: "ModelMediaConnection",
      nextToken?: string | null,
    } | null,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnCreateNoteSubscriptionVariables = {
  filter?: ModelSubscriptionNoteFilterInput | null,
  owner?: string | null,
};

export type OnCreateNoteSubscription = {
  onCreateNote?:  {
    __typename: "Note",
    id: string,
    content: string,
    mediaTime?: number | null,
    Media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    noteMediaId?: string | null,
  } | null,
};

export type OnUpdateNoteSubscriptionVariables = {
  filter?: ModelSubscriptionNoteFilterInput | null,
  owner?: string | null,
};

export type OnUpdateNoteSubscription = {
  onUpdateNote?:  {
    __typename: "Note",
    id: string,
    content: string,
    mediaTime?: number | null,
    Media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    noteMediaId?: string | null,
  } | null,
};

export type OnDeleteNoteSubscriptionVariables = {
  filter?: ModelSubscriptionNoteFilterInput | null,
  owner?: string | null,
};

export type OnDeleteNoteSubscription = {
  onDeleteNote?:  {
    __typename: "Note",
    id: string,
    content: string,
    mediaTime?: number | null,
    Media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    owner?: string | null,
    createdAt: string,
    updatedAt: string,
    noteMediaId?: string | null,
  } | null,
};

export type OnCreateAssetSubscriptionVariables = {
  filter?: ModelSubscriptionAssetFilterInput | null,
};

export type OnCreateAssetSubscription = {
  onCreateAsset?:  {
    __typename: "Asset",
    locator: string,
    title?: string | null,
    assetType?: AssetType | null,
    mediaId: string,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnUpdateAssetSubscriptionVariables = {
  filter?: ModelSubscriptionAssetFilterInput | null,
};

export type OnUpdateAssetSubscription = {
  onUpdateAsset?:  {
    __typename: "Asset",
    locator: string,
    title?: string | null,
    assetType?: AssetType | null,
    mediaId: string,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnDeleteAssetSubscriptionVariables = {
  filter?: ModelSubscriptionAssetFilterInput | null,
};

export type OnDeleteAssetSubscription = {
  onDeleteAsset?:  {
    __typename: "Asset",
    locator: string,
    title?: string | null,
    assetType?: AssetType | null,
    mediaId: string,
    id: string,
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnCreateRecentPlayedSubscriptionVariables = {
  filter?: ModelSubscriptionRecentPlayedFilterInput | null,
  owner?: string | null,
};

export type OnCreateRecentPlayedSubscription = {
  onCreateRecentPlayed?:  {
    __typename: "RecentPlayed",
    owner: string,
    lastPlayed: string,
    media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    playbackPercentage?: number | null,
    createdAt: string,
    updatedAt: string,
    recentPlayedMediaId?: string | null,
  } | null,
};

export type OnUpdateRecentPlayedSubscriptionVariables = {
  filter?: ModelSubscriptionRecentPlayedFilterInput | null,
  owner?: string | null,
};

export type OnUpdateRecentPlayedSubscription = {
  onUpdateRecentPlayed?:  {
    __typename: "RecentPlayed",
    owner: string,
    lastPlayed: string,
    media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    playbackPercentage?: number | null,
    createdAt: string,
    updatedAt: string,
    recentPlayedMediaId?: string | null,
  } | null,
};

export type OnDeleteRecentPlayedSubscriptionVariables = {
  filter?: ModelSubscriptionRecentPlayedFilterInput | null,
  owner?: string | null,
};

export type OnDeleteRecentPlayedSubscription = {
  onDeleteRecentPlayed?:  {
    __typename: "RecentPlayed",
    owner: string,
    lastPlayed: string,
    media?:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    } | null,
    playbackPercentage?: number | null,
    createdAt: string,
    updatedAt: string,
    recentPlayedMediaId?: string | null,
  } | null,
};

export type OnCreateUserProfileSubscriptionVariables = {
  filter?: ModelSubscriptionUserProfileFilterInput | null,
  owner?: string | null,
};

export type OnCreateUserProfileSubscription = {
  onCreateUserProfile?:  {
    __typename: "UserProfile",
    id: string,
    displayName: string,
    profilePic?: string | null,
    socialMediaLinks?:  {
      __typename: "SocialMediaLinks",
      twitter?: string | null,
      linkedin?: string | null,
      facebook?: string | null,
    } | null,
    owner?: string | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    commentLikesId?: string | null,
  } | null,
};

export type OnUpdateUserProfileSubscriptionVariables = {
  filter?: ModelSubscriptionUserProfileFilterInput | null,
  owner?: string | null,
};

export type OnUpdateUserProfileSubscription = {
  onUpdateUserProfile?:  {
    __typename: "UserProfile",
    id: string,
    displayName: string,
    profilePic?: string | null,
    socialMediaLinks?:  {
      __typename: "SocialMediaLinks",
      twitter?: string | null,
      linkedin?: string | null,
      facebook?: string | null,
    } | null,
    owner?: string | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    commentLikesId?: string | null,
  } | null,
};

export type OnDeleteUserProfileSubscriptionVariables = {
  filter?: ModelSubscriptionUserProfileFilterInput | null,
  owner?: string | null,
};

export type OnDeleteUserProfileSubscription = {
  onDeleteUserProfile?:  {
    __typename: "UserProfile",
    id: string,
    displayName: string,
    profilePic?: string | null,
    socialMediaLinks?:  {
      __typename: "SocialMediaLinks",
      twitter?: string | null,
      linkedin?: string | null,
      facebook?: string | null,
    } | null,
    owner?: string | null,
    likes?:  {
      __typename: "ModelMediaLikesConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    commentLikesId?: string | null,
  } | null,
};

export type OnCreateMediaContentTagSubscriptionVariables = {
  filter?: ModelSubscriptionMediaContentTagFilterInput | null,
};

export type OnCreateMediaContentTagSubscription = {
  onCreateMediaContentTag?:  {
    __typename: "MediaContentTag",
    id: string,
    mediaId: string,
    contentTagId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    contentTag:  {
      __typename: "ContentTag",
      id: string,
      name: string,
      createdAt: string,
      updatedAt: string,
    },
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnUpdateMediaContentTagSubscriptionVariables = {
  filter?: ModelSubscriptionMediaContentTagFilterInput | null,
};

export type OnUpdateMediaContentTagSubscription = {
  onUpdateMediaContentTag?:  {
    __typename: "MediaContentTag",
    id: string,
    mediaId: string,
    contentTagId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    contentTag:  {
      __typename: "ContentTag",
      id: string,
      name: string,
      createdAt: string,
      updatedAt: string,
    },
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnDeleteMediaContentTagSubscriptionVariables = {
  filter?: ModelSubscriptionMediaContentTagFilterInput | null,
};

export type OnDeleteMediaContentTagSubscription = {
  onDeleteMediaContentTag?:  {
    __typename: "MediaContentTag",
    id: string,
    mediaId: string,
    contentTagId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    contentTag:  {
      __typename: "ContentTag",
      id: string,
      name: string,
      createdAt: string,
      updatedAt: string,
    },
    createdAt: string,
    updatedAt: string,
  } | null,
};

export type OnCreateMediaLikesSubscriptionVariables = {
  filter?: ModelSubscriptionMediaLikesFilterInput | null,
  owner?: string | null,
};

export type OnCreateMediaLikesSubscription = {
  onCreateMediaLikes?:  {
    __typename: "MediaLikes",
    id: string,
    mediaId: string,
    userProfileId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    userProfile:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    },
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnUpdateMediaLikesSubscriptionVariables = {
  filter?: ModelSubscriptionMediaLikesFilterInput | null,
  owner?: string | null,
};

export type OnUpdateMediaLikesSubscription = {
  onUpdateMediaLikes?:  {
    __typename: "MediaLikes",
    id: string,
    mediaId: string,
    userProfileId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    userProfile:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    },
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnDeleteMediaLikesSubscriptionVariables = {
  filter?: ModelSubscriptionMediaLikesFilterInput | null,
  owner?: string | null,
};

export type OnDeleteMediaLikesSubscription = {
  onDeleteMediaLikes?:  {
    __typename: "MediaLikes",
    id: string,
    mediaId: string,
    userProfileId: string,
    media:  {
      __typename: "Media",
      id: string,
      mediaType: MediaType,
      slugId: string,
      title: string,
      description?: string | null,
      category?: string | null,
      duration?: number | null,
      publishAt?: string | null,
      subtitle?: string | null,
      validUntil?: string | null,
      mediaVisibility?: MediaVisibility | null,
      createdAt: string,
      updatedAt: string,
      mediaRelationshipsMediasId?: string | null,
      mediaShareContentId?: string | null,
      mediaChildRelationshipsId?: string | null,
      mediaParentRelationshipsId?: string | null,
      owner?: string | null,
    },
    userProfile:  {
      __typename: "UserProfile",
      id: string,
      displayName: string,
      profilePic?: string | null,
      owner?: string | null,
      createdAt: string,
      updatedAt: string,
      commentLikesId?: string | null,
    },
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};
