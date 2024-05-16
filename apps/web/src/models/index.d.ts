import { ModelInit, MutableModel, __modelMeta__, ManagedIdentifier, CustomIdentifier, CompositeIdentifier } from "@aws-amplify/datastore";
// @ts-ignore
import { LazyLoading, LazyLoadingDisabled, AsyncCollection, AsyncItem } from "@aws-amplify/datastore";

export enum EntityLikeMutation {
  INCREMENT = "INCREMENT",
  DECREMENT = "DECREMENT"
}

export enum AssetType {
  AUDIO_URL = "AUDIO_URL",
  PDF_URL = "PDF_URL",
  VIDEO_URL = "VIDEO_URL",
  VIMEO_ID = "VIMEO_ID",
  WISTIA_ID = "WISTIA_ID",
  YOUTUBE_ID = "YOUTUBE_ID"
}

export enum CommentVisibility {
  VISIBLE = "VISIBLE",
  HIDDEN = "HIDDEN"
}

export enum EntityType {
  DAILYFIRE = "DAILYFIRE",
  REPLAY = "REPLAY",
  FEATURED_VIDEO = "FEATURED_VIDEO",
  COURSE_LESSON = "COURSE_LESSON",
  COURSE_CHAPTER = "COURSE_CHAPTER",
  COURSE = "COURSE"
}

export enum EntityVisibility {
  PUBLIC = "PUBLIC",
  PRIVATE = "PRIVATE",
  UNLISTED = "UNLISTED"
}

export enum ImageType {
  BACKGROUND = "BACKGROUND",
  BANNER = "BANNER",
  LANDSCAPE = "LANDSCAPE",
  PORTRAIT = "PORTRAIT",
  THUMBNAIL = "THUMBNAIL",
  TITLE = "TITLE"
}

export enum JournalType {
  MORNING_MINDSET = "MORNING_MINDSET",
  EVENING_REVIEW = "EVENING_REVIEW",
  GROWTH_PROMPT = "GROWTH_PROMPT",
  WEEKLY_REVIEW = "WEEKLY_REVIEW",
  MONTHLY_REVIEW = "MONTHLY_REVIEW",
  CUSTOM = "CUSTOM"
}

type EagerUpdateEntityLikesResponse = {
  readonly createdOrDeletedEntityLikeId?: string | null;
  readonly error?: string | null;
}

type LazyUpdateEntityLikesResponse = {
  readonly createdOrDeletedEntityLikeId?: string | null;
  readonly error?: string | null;
}

export declare type UpdateEntityLikesResponse = LazyLoading extends LazyLoadingDisabled ? EagerUpdateEntityLikesResponse : LazyUpdateEntityLikesResponse

export declare const UpdateEntityLikesResponse: (new (init: ModelInit<UpdateEntityLikesResponse>) => UpdateEntityLikesResponse)

type EagerCommentCountResponse = {
  readonly count?: number | null;
  readonly error?: string | null;
}

type LazyCommentCountResponse = {
  readonly count?: number | null;
  readonly error?: string | null;
}

export declare type CommentCountResponse = LazyLoading extends LazyLoadingDisabled ? EagerCommentCountResponse : LazyCommentCountResponse

export declare const CommentCountResponse: (new (init: ModelInit<CommentCountResponse>) => CommentCountResponse)

type EagerTrack = {
  readonly lang: string;
  readonly label: string;
  readonly src?: string | null;
  readonly content?: string | null;
  readonly type?: string | null;
  readonly kind?: string | null;
  readonly isDefault?: boolean | null;
}

type LazyTrack = {
  readonly lang: string;
  readonly label: string;
  readonly src?: string | null;
  readonly content?: string | null;
  readonly type?: string | null;
  readonly kind?: string | null;
  readonly isDefault?: boolean | null;
}

export declare type Track = LazyLoading extends LazyLoadingDisabled ? EagerTrack : LazyTrack

export declare const Track: (new (init: ModelInit<Track>) => Track)

type EagerThumbPreview = {
  readonly width: number;
  readonly height: number;
  readonly duration: number;
  readonly url: string;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly frameCount: number;
}

type LazyThumbPreview = {
  readonly width: number;
  readonly height: number;
  readonly duration: number;
  readonly url: string;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly frameCount: number;
}

export declare type ThumbPreview = LazyLoading extends LazyLoadingDisabled ? EagerThumbPreview : LazyThumbPreview

export declare const ThumbPreview: (new (init: ModelInit<ThumbPreview>) => ThumbPreview)

type EagerPlaybackMedia = {
  readonly src: string;
  readonly poster?: string | null;
  readonly thumbPreview?: ThumbPreview | null;
  readonly tracks?: (Track | null)[] | null;
}

type LazyPlaybackMedia = {
  readonly src: string;
  readonly poster?: string | null;
  readonly thumbPreview?: ThumbPreview | null;
  readonly tracks?: (Track | null)[] | null;
}

export declare type PlaybackMedia = LazyLoading extends LazyLoadingDisabled ? EagerPlaybackMedia : LazyPlaybackMedia

export declare const PlaybackMedia: (new (init: ModelInit<PlaybackMedia>) => PlaybackMedia)

type EagerSocialMediaLinks = {
  readonly twitter?: string | null;
  readonly linkedin?: string | null;
  readonly facebook?: string | null;
}

type LazySocialMediaLinks = {
  readonly twitter?: string | null;
  readonly linkedin?: string | null;
  readonly facebook?: string | null;
}

export declare type SocialMediaLinks = LazyLoading extends LazyLoadingDisabled ? EagerSocialMediaLinks : LazySocialMediaLinks

export declare const SocialMediaLinks: (new (init: ModelInit<SocialMediaLinks>) => SocialMediaLinks)

type EagerAsset = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Asset, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly locator: string;
  readonly title?: string | null;
  readonly assetType: AssetType | keyof typeof AssetType;
  readonly entityId: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyAsset = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Asset, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly locator: string;
  readonly title?: string | null;
  readonly assetType: AssetType | keyof typeof AssetType;
  readonly entityId: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Asset = LazyLoading extends LazyLoadingDisabled ? EagerAsset : LazyAsset

export declare const Asset: (new (init: ModelInit<Asset>) => Asset) & {
  copyOf(source: Asset, mutator: (draft: MutableModel<Asset>) => MutableModel<Asset> | void): Asset;
}

type EagerComment = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Comment, 'id'>;
    readOnlyFields: 'updatedAt';
  };
  readonly id: string;
  readonly content: string;
  readonly likesCount?: number | null;
  readonly likes?: (CommentLike | null)[] | null;
  readonly owner?: string | null;
  readonly author?: UserProfile | null;
  readonly replies?: (Comment | null)[] | null;
  readonly commentVisibility: CommentVisibility | keyof typeof CommentVisibility;
  readonly entity?: Entity | null;
  readonly entityId?: string | null;
  readonly createdAt: string;
  readonly updatedAt?: string | null;
  readonly commentRepliesId?: string | null;
}

type LazyComment = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Comment, 'id'>;
    readOnlyFields: 'updatedAt';
  };
  readonly id: string;
  readonly content: string;
  readonly likesCount?: number | null;
  readonly likes: AsyncCollection<CommentLike>;
  readonly owner?: string | null;
  readonly author: AsyncItem<UserProfile | undefined>;
  readonly replies: AsyncCollection<Comment>;
  readonly commentVisibility: CommentVisibility | keyof typeof CommentVisibility;
  readonly entity: AsyncItem<Entity | undefined>;
  readonly entityId?: string | null;
  readonly createdAt: string;
  readonly updatedAt?: string | null;
  readonly commentRepliesId?: string | null;
}

export declare type Comment = LazyLoading extends LazyLoadingDisabled ? EagerComment : LazyComment

export declare const Comment: (new (init: ModelInit<Comment>) => Comment) & {
  copyOf(source: Comment, mutator: (draft: MutableModel<Comment>) => MutableModel<Comment> | void): Comment;
}

type EagerContentTag = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<ContentTag, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly name: string;
  readonly entities?: (EntityContentTag | null)[] | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyContentTag = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<ContentTag, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly name: string;
  readonly entities: AsyncCollection<EntityContentTag>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type ContentTag = LazyLoading extends LazyLoadingDisabled ? EagerContentTag : LazyContentTag

export declare const ContentTag: (new (init: ModelInit<ContentTag>) => ContentTag) & {
  copyOf(source: ContentTag, mutator: (draft: MutableModel<ContentTag>) => MutableModel<ContentTag> | void): ContentTag;
}

type EagerEntity = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Entity, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly entityType: EntityType | keyof typeof EntityType;
  readonly slugId: string;
  readonly title: string;
  readonly description?: string | null;
  readonly publishAt?: string | null;
  readonly validUntil?: string | null;
  readonly entityVisibility: EntityVisibility | keyof typeof EntityVisibility;
  readonly shareContent?: Share | null;
  readonly playbackContents?: (Asset | null)[] | null;
  readonly images?: (Image | null)[] | null;
  readonly socialProof?: EntitySocialProof | null;
  readonly tags?: (EntityContentTag | null)[] | null;
  readonly children?: (Entity | null)[] | null;
  readonly order: number;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
  readonly entityShareContentId?: string | null;
  readonly entitySocialProofEntityId?: string | null;
  readonly entityChildrenId?: string | null;
}

type LazyEntity = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Entity, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly entityType: EntityType | keyof typeof EntityType;
  readonly slugId: string;
  readonly title: string;
  readonly description?: string | null;
  readonly publishAt?: string | null;
  readonly validUntil?: string | null;
  readonly entityVisibility: EntityVisibility | keyof typeof EntityVisibility;
  readonly shareContent: AsyncItem<Share | undefined>;
  readonly playbackContents: AsyncCollection<Asset>;
  readonly images: AsyncCollection<Image>;
  readonly socialProof: AsyncItem<EntitySocialProof | undefined>;
  readonly tags: AsyncCollection<EntityContentTag>;
  readonly children: AsyncCollection<Entity>;
  readonly order: number;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
  readonly entityShareContentId?: string | null;
  readonly entitySocialProofEntityId?: string | null;
  readonly entityChildrenId?: string | null;
}

export declare type Entity = LazyLoading extends LazyLoadingDisabled ? EagerEntity : LazyEntity

export declare const Entity: (new (init: ModelInit<Entity>) => Entity) & {
  copyOf(source: Entity, mutator: (draft: MutableModel<Entity>) => MutableModel<Entity> | void): Entity;
}

type EagerEntitySocialProof = {
  readonly [__modelMeta__]: {
    identifier: CustomIdentifier<EntitySocialProof, 'entityId'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly entityId: string;
  readonly likesCount?: number | null;
  readonly likes?: (EntityLike | null)[] | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyEntitySocialProof = {
  readonly [__modelMeta__]: {
    identifier: CustomIdentifier<EntitySocialProof, 'entityId'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly entityId: string;
  readonly likesCount?: number | null;
  readonly likes: AsyncCollection<EntityLike>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type EntitySocialProof = LazyLoading extends LazyLoadingDisabled ? EagerEntitySocialProof : LazyEntitySocialProof

export declare const EntitySocialProof: (new (init: ModelInit<EntitySocialProof>) => EntitySocialProof) & {
  copyOf(source: EntitySocialProof, mutator: (draft: MutableModel<EntitySocialProof>) => MutableModel<EntitySocialProof> | void): EntitySocialProof;
}

type EagerImage = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Image, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly height?: number | null;
  readonly imageType: ImageType | keyof typeof ImageType;
  readonly url: string;
  readonly width?: number | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
  readonly entityImagesId?: string | null;
  readonly journalImagesId?: string | null;
  readonly shareImagesId?: string | null;
}

type LazyImage = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Image, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly height?: number | null;
  readonly imageType: ImageType | keyof typeof ImageType;
  readonly url: string;
  readonly width?: number | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
  readonly entityImagesId?: string | null;
  readonly journalImagesId?: string | null;
  readonly shareImagesId?: string | null;
}

export declare type Image = LazyLoading extends LazyLoadingDisabled ? EagerImage : LazyImage

export declare const Image: (new (init: ModelInit<Image>) => Image) & {
  copyOf(source: Image, mutator: (draft: MutableModel<Image>) => MutableModel<Image> | void): Image;
}

type EagerJournal = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Journal, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly date: string;
  readonly journalType: JournalType | keyof typeof JournalType;
  readonly owner?: string | null;
  readonly images?: (Image | null)[] | null;
  readonly customPrompts?: (string | null)[] | null;
  readonly responses?: (string | null)[] | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyJournal = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Journal, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly date: string;
  readonly journalType: JournalType | keyof typeof JournalType;
  readonly owner?: string | null;
  readonly images: AsyncCollection<Image>;
  readonly customPrompts?: (string | null)[] | null;
  readonly responses?: (string | null)[] | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Journal = LazyLoading extends LazyLoadingDisabled ? EagerJournal : LazyJournal

export declare const Journal: (new (init: ModelInit<Journal>) => Journal) & {
  copyOf(source: Journal, mutator: (draft: MutableModel<Journal>) => MutableModel<Journal> | void): Journal;
}

type EagerDailyLifescore = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<DailyLifescore, 'id'>;
    readOnlyFields: 'updatedAt';
  };
  readonly id: string;
  readonly clarityScore: number;
  readonly energyScore: number;
  readonly necessityScore: number;
  readonly productivityScore: number;
  readonly influenceScore: number;
  readonly courageScore: number;
  readonly movementScore: number;
  readonly moodScore: number;
  readonly sleepScore: number;
  readonly nutritionScore: number;
  readonly averageScorePercentage: number;
  readonly createdAt: string;
  readonly owner?: string | null;
  readonly updatedAt?: string | null;
}

type LazyDailyLifescore = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<DailyLifescore, 'id'>;
    readOnlyFields: 'updatedAt';
  };
  readonly id: string;
  readonly clarityScore: number;
  readonly energyScore: number;
  readonly necessityScore: number;
  readonly productivityScore: number;
  readonly influenceScore: number;
  readonly courageScore: number;
  readonly movementScore: number;
  readonly moodScore: number;
  readonly sleepScore: number;
  readonly nutritionScore: number;
  readonly averageScorePercentage: number;
  readonly createdAt: string;
  readonly owner?: string | null;
  readonly updatedAt?: string | null;
}

export declare type DailyLifescore = LazyLoading extends LazyLoadingDisabled ? EagerDailyLifescore : LazyDailyLifescore

export declare const DailyLifescore: (new (init: ModelInit<DailyLifescore>) => DailyLifescore) & {
  copyOf(source: DailyLifescore, mutator: (draft: MutableModel<DailyLifescore>) => MutableModel<DailyLifescore> | void): DailyLifescore;
}

type EagerWeeklyLifescore = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<WeeklyLifescore, 'id'>;
    readOnlyFields: 'updatedAt';
  };
  readonly id: string;
  readonly clarityScore: number;
  readonly energyScore: number;
  readonly necessityScore: number;
  readonly productivityScore: number;
  readonly influenceScore: number;
  readonly courageScore: number;
  readonly averageScorePercentage: number;
  readonly createdAt: string;
  readonly owner?: string | null;
  readonly updatedAt?: string | null;
}

type LazyWeeklyLifescore = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<WeeklyLifescore, 'id'>;
    readOnlyFields: 'updatedAt';
  };
  readonly id: string;
  readonly clarityScore: number;
  readonly energyScore: number;
  readonly necessityScore: number;
  readonly productivityScore: number;
  readonly influenceScore: number;
  readonly courageScore: number;
  readonly averageScorePercentage: number;
  readonly createdAt: string;
  readonly owner?: string | null;
  readonly updatedAt?: string | null;
}

export declare type WeeklyLifescore = LazyLoading extends LazyLoadingDisabled ? EagerWeeklyLifescore : LazyWeeklyLifescore

export declare const WeeklyLifescore: (new (init: ModelInit<WeeklyLifescore>) => WeeklyLifescore) & {
  copyOf(source: WeeklyLifescore, mutator: (draft: MutableModel<WeeklyLifescore>) => MutableModel<WeeklyLifescore> | void): WeeklyLifescore;
}

type EagerMonthlyLifescore = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<MonthlyLifescore, 'id'>;
    readOnlyFields: 'updatedAt';
  };
  readonly id: string;
  readonly healthScore: number;
  readonly mentalAndEmotionalScore: number;
  readonly partnerAndLoveScore: number;
  readonly familyScore: number;
  readonly friendScore: number;
  readonly missionScore: number;
  readonly experienceScore: number;
  readonly spiritScore: number;
  readonly financeScore: number;
  readonly learningScore: number;
  readonly averageScorePercentage: number;
  readonly createdAt: string;
  readonly owner?: string | null;
  readonly updatedAt?: string | null;
}

type LazyMonthlyLifescore = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<MonthlyLifescore, 'id'>;
    readOnlyFields: 'updatedAt';
  };
  readonly id: string;
  readonly healthScore: number;
  readonly mentalAndEmotionalScore: number;
  readonly partnerAndLoveScore: number;
  readonly familyScore: number;
  readonly friendScore: number;
  readonly missionScore: number;
  readonly experienceScore: number;
  readonly spiritScore: number;
  readonly financeScore: number;
  readonly learningScore: number;
  readonly averageScorePercentage: number;
  readonly createdAt: string;
  readonly owner?: string | null;
  readonly updatedAt?: string | null;
}

export declare type MonthlyLifescore = LazyLoading extends LazyLoadingDisabled ? EagerMonthlyLifescore : LazyMonthlyLifescore

export declare const MonthlyLifescore: (new (init: ModelInit<MonthlyLifescore>) => MonthlyLifescore) & {
  copyOf(source: MonthlyLifescore, mutator: (draft: MutableModel<MonthlyLifescore>) => MutableModel<MonthlyLifescore> | void): MonthlyLifescore;
}

type EagerNote = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Note, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly content: string;
  readonly pinned?: boolean | null;
  readonly owner?: string | null;
  readonly entityPosition?: number | null;
  readonly entity?: Entity | null;
  readonly entityId?: string | null;
  readonly entityType?: EntityType | keyof typeof EntityType | null;
  readonly parentReference?: Entity | null;
  readonly parentReferenceId?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyNote = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Note, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly content: string;
  readonly pinned?: boolean | null;
  readonly owner?: string | null;
  readonly entityPosition?: number | null;
  readonly entity: AsyncItem<Entity | undefined>;
  readonly entityId?: string | null;
  readonly entityType?: EntityType | keyof typeof EntityType | null;
  readonly parentReference: AsyncItem<Entity | undefined>;
  readonly parentReferenceId?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Note = LazyLoading extends LazyLoadingDisabled ? EagerNote : LazyNote

export declare const Note: (new (init: ModelInit<Note>) => Note) & {
  copyOf(source: Note, mutator: (draft: MutableModel<Note>) => MutableModel<Note> | void): Note;
}

type EagerRecentPlayed = {
  readonly [__modelMeta__]: {
    identifier: CompositeIdentifier<RecentPlayed, ['owner', 'entityId']>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly owner: string;
  readonly entityId: string;
  readonly lastPlayedAt: string;
  readonly entity?: Entity | null;
  readonly playbackPercentage?: number | null;
  readonly childrenRecentPlayed?: (RecentPlayed | null)[] | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
  readonly recentPlayedChildrenRecentPlayedOwner?: string | null;
  readonly recentPlayedChildrenRecentPlayedEntityId?: string | null;
}

type LazyRecentPlayed = {
  readonly [__modelMeta__]: {
    identifier: CompositeIdentifier<RecentPlayed, ['owner', 'entityId']>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly owner: string;
  readonly entityId: string;
  readonly lastPlayedAt: string;
  readonly entity: AsyncItem<Entity | undefined>;
  readonly playbackPercentage?: number | null;
  readonly childrenRecentPlayed: AsyncCollection<RecentPlayed>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
  readonly recentPlayedChildrenRecentPlayedOwner?: string | null;
  readonly recentPlayedChildrenRecentPlayedEntityId?: string | null;
}

export declare type RecentPlayed = LazyLoading extends LazyLoadingDisabled ? EagerRecentPlayed : LazyRecentPlayed

export declare const RecentPlayed: (new (init: ModelInit<RecentPlayed>) => RecentPlayed) & {
  copyOf(source: RecentPlayed, mutator: (draft: MutableModel<RecentPlayed>) => MutableModel<RecentPlayed> | void): RecentPlayed;
}

type EagerShare = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Share, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly images?: (Image | null)[] | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyShare = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Share, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly images: AsyncCollection<Image>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Share = LazyLoading extends LazyLoadingDisabled ? EagerShare : LazyShare

export declare const Share: (new (init: ModelInit<Share>) => Share) & {
  copyOf(source: Share, mutator: (draft: MutableModel<Share>) => MutableModel<Share> | void): Share;
}

type EagerUserProfile = {
  readonly [__modelMeta__]: {
    identifier: CustomIdentifier<UserProfile, 'owner'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly owner: string;
  readonly displayName: string;
  readonly profilePic?: string | null;
  readonly socialMediaLinks?: SocialMediaLinks | null;
  readonly entityLikes?: (EntityLike | null)[] | null;
  readonly commentLikes?: (CommentLike | null)[] | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyUserProfile = {
  readonly [__modelMeta__]: {
    identifier: CustomIdentifier<UserProfile, 'owner'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly owner: string;
  readonly displayName: string;
  readonly profilePic?: string | null;
  readonly socialMediaLinks?: SocialMediaLinks | null;
  readonly entityLikes: AsyncCollection<EntityLike>;
  readonly commentLikes: AsyncCollection<CommentLike>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type UserProfile = LazyLoading extends LazyLoadingDisabled ? EagerUserProfile : LazyUserProfile

export declare const UserProfile: (new (init: ModelInit<UserProfile>) => UserProfile) & {
  copyOf(source: UserProfile, mutator: (draft: MutableModel<UserProfile>) => MutableModel<UserProfile> | void): UserProfile;
}

type EagerCommentLike = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<CommentLike, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly commentId?: string | null;
  readonly userProfileOwner?: string | null;
  readonly comment: Comment;
  readonly userProfile: UserProfile;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyCommentLike = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<CommentLike, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly commentId?: string | null;
  readonly userProfileOwner?: string | null;
  readonly comment: AsyncItem<Comment>;
  readonly userProfile: AsyncItem<UserProfile>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type CommentLike = LazyLoading extends LazyLoadingDisabled ? EagerCommentLike : LazyCommentLike

export declare const CommentLike: (new (init: ModelInit<CommentLike>) => CommentLike) & {
  copyOf(source: CommentLike, mutator: (draft: MutableModel<CommentLike>) => MutableModel<CommentLike> | void): CommentLike;
}

type EagerEntityContentTag = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<EntityContentTag, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly contentTagId?: string | null;
  readonly entityId?: string | null;
  readonly contentTag: ContentTag;
  readonly entity: Entity;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyEntityContentTag = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<EntityContentTag, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly contentTagId?: string | null;
  readonly entityId?: string | null;
  readonly contentTag: AsyncItem<ContentTag>;
  readonly entity: AsyncItem<Entity>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type EntityContentTag = LazyLoading extends LazyLoadingDisabled ? EagerEntityContentTag : LazyEntityContentTag

export declare const EntityContentTag: (new (init: ModelInit<EntityContentTag>) => EntityContentTag) & {
  copyOf(source: EntityContentTag, mutator: (draft: MutableModel<EntityContentTag>) => MutableModel<EntityContentTag> | void): EntityContentTag;
}

type EagerEntityLike = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<EntityLike, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly entitySocialProofEntityId?: string | null;
  readonly userProfileOwner?: string | null;
  readonly entitySocialProof: EntitySocialProof;
  readonly userProfile: UserProfile;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyEntityLike = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<EntityLike, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly entitySocialProofEntityId?: string | null;
  readonly userProfileOwner?: string | null;
  readonly entitySocialProof: AsyncItem<EntitySocialProof>;
  readonly userProfile: AsyncItem<UserProfile>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type EntityLike = LazyLoading extends LazyLoadingDisabled ? EagerEntityLike : LazyEntityLike

export declare const EntityLike: (new (init: ModelInit<EntityLike>) => EntityLike) & {
  copyOf(source: EntityLike, mutator: (draft: MutableModel<EntityLike>) => MutableModel<EntityLike> | void): EntityLike;
}