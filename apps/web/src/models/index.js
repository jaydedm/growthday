// @ts-check
import { initSchema } from '@aws-amplify/datastore';
import { schema } from './schema';

const AssetType = {
  "AUDIO_URL": "AUDIO_URL",
  "PDF_URL": "PDF_URL",
  "VIDEO_URL": "VIDEO_URL",
  "VIMEO_ID": "VIMEO_ID",
  "WISTIA_ID": "WISTIA_ID",
  "YOUTUBE_ID": "YOUTUBE_ID"
};

const CommentVisibility = {
  "VISIBLE": "VISIBLE",
  "HIDDEN": "HIDDEN"
};

const EntityType = {
  "DAILYFIRE": "DAILYFIRE",
  "REPLAY": "REPLAY",
  "FEATURED_VIDEO": "FEATURED_VIDEO",
  "COURSE_LESSON": "COURSE_LESSON",
  "COURSE_CHAPTER": "COURSE_CHAPTER",
  "COURSE": "COURSE"
};

const EntityVisibility = {
  "PUBLIC": "PUBLIC",
  "PRIVATE": "PRIVATE",
  "UNLISTED": "UNLISTED"
};

const ImageType = {
  "BACKGROUND": "BACKGROUND",
  "BANNER": "BANNER",
  "LANDSCAPE": "LANDSCAPE",
  "PORTRAIT": "PORTRAIT",
  "THUMBNAIL": "THUMBNAIL",
  "TITLE": "TITLE"
};

const JournalType = {
  "MORNING_MINDSET": "MORNING_MINDSET",
  "EVENING_REVIEW": "EVENING_REVIEW",
  "GROWTH_PROMPT": "GROWTH_PROMPT",
  "WEEKLY_REVIEW": "WEEKLY_REVIEW",
  "MONTLY_REVEIW": "MONTLY_REVEIW",
  "CUSTOM": "CUSTOM"
};

const { Asset, Comment, ContentTag, Entity, EntitySocialProof, Image, Journal, Note, RecentPlayed, Share, UserProfile, CommentLike, EntityContentTag, EntityLike, CommentCountResponse, Track, ThumbPreview, PlaybackMedia, SocialMediaLinks } = initSchema(schema);

export {
  Asset,
  Comment,
  ContentTag,
  Entity,
  EntitySocialProof,
  Image,
  Journal,
  Note,
  RecentPlayed,
  Share,
  UserProfile,
  CommentLike,
  EntityContentTag,
  EntityLike,
  AssetType,
  CommentVisibility,
  EntityType,
  EntityVisibility,
  ImageType,
  JournalType,
  CommentCountResponse,
  Track,
  ThumbPreview,
  PlaybackMedia,
  SocialMediaLinks
};