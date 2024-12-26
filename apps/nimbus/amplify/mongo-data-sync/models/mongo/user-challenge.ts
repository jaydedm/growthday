import { v5 as uuidV5 } from 'uuid';
import { Schema } from '../../../data/resource';
import { UUID_NAMESPACE } from '../../../strapi-data-sync/functions/sqs/utils/uuid-namespace';
import { MongoDocument } from '../../utils/mongo-util';

export interface ChallengeNotePhoto {}

export interface CmsChallenge {
  id: number;
  title: string;
  titleUid: string;
  description: string;
  type: string;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  tiers: Array<any>; // Replace 'any' with a proper type if available
  registrationCount: number;
  evergreenChallenge: boolean;
  customIcon?: Record<string, unknown>; // Replace with detailed type if known
  completedBadge?: {
    image: string | null;
  };
  licenses?: Record<string, unknown>; // Replace with detailed type if known
  tooltips: Array<any>; // Replace 'any' with a proper type if available
  dashboardThumbnail?: Record<string, unknown>; // Replace with detailed type if known
  dashboardThumbnailVertical?: Record<string, unknown>; // Replace with detailed type if known
  signupDescription: string;
  signupVideoUrl: string;
  welcomeVideoUrl: string;
  welcomeDescription: string;
  welcomeTitle: string;
  welcomePrimaryButtonText: string;
  welcomeImage?: Record<string, unknown>; // Replace with detailed type if known
  signupHeading: string;
  shortDescription: string;
  upgradeTitle: string | null;
  upgradeSubtitle: string | null;
  upgradeDescription: string | null;
  upgradeOffer: string | null;
  upgradeButtonText: string | null;
  shareContent?: Record<string, unknown>; // Replace with detailed type if known
  webhooks: Array<any>; // Replace 'any' with a proper type if available
  numberOfDaysInChallenge: number;
  numberOfDaysRemaining: number;
  premiereDateCountdown?: {
    challengeEndDate: string; // ISO date string
    beforePremiereDate: boolean;
  };
  maxTierValue: number;
  free: boolean;
  created_at: string | null; // ISO date string or null
  updated_at: string | null; // ISO date string or null
}

export interface UserCustomChallenge {
  // Define the structure if more details are available
}

export interface CustomChallenge {
  // Define the structure for each element in the array if more details are available
  isFree: boolean;
}

export interface UserChallenge extends MongoDocument {
  id: string; // Stringified ObjectId
  createTimestamp: number; // Unix timestamp in milliseconds
  updateTimestamp: number; // Unix timestamp in milliseconds
  deleteTimestamp: number | null; // Unix timestamp in milliseconds or null
  uuid: string; // UUID
  targetStartTs: number; // Unix timestamp in milliseconds
  status: string;
  challengeExpirationStatus: string;
  challengeId: number;
  targetEndTs: number; // Unix timestamp in milliseconds
  completedTimestamp: number; // Unix timestamp in milliseconds
  noteTimestamp: number; // Unix timestamp in milliseconds
  type: string;
  remainingDays: number;
  entriesDates: Array<any>; // Replace 'any' with a proper type if available
  numberOfEntries: number;
  coinsEarned: number;
  challengeNote: string; // HTML string
  pinned: boolean;
  userCustomChallenges?: UserCustomChallenge; // Replace with the detailed structure if available
  challengeNotePhotos?: ChallengeNotePhoto; // Replace with the detailed structure if available
  utcExpirationTimestamp: number; // Unix timestamp in milliseconds
  noteMigrated: boolean;
  cmsChallenge: CmsChallenge;
  customChallenge: Array<CustomChallenge>;
}

export function transformChallengeProgress(
  challenge: UserChallenge,
  owner: string
): Schema['ChallengeProgress']['createType'] {
  return {
    id: uuidV5('userChallenge' + challenge._id.toString(), UUID_NAMESPACE),
    entityId:
      challenge?.cmsChallenge?.titleUid ?? 'challenge-no-longer-available',
    startTime: new Date(challenge.targetStartTs).toISOString(),
    endTime: new Date(challenge.targetEndTs).toISOString(),
    completeTime: new Date(challenge.completedTimestamp).toISOString(),
    coinsEarned: challenge.coinsEarned,
    owner
  };
}
