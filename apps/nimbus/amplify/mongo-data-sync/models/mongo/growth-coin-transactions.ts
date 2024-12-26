import { Schema } from '../../../data/resource';
import { v5 as uuidV5 } from 'uuid';
import { UUID_NAMESPACE } from '../../../strapi-data-sync/functions/sqs/utils/uuid-namespace';
import { ObjectId } from 'mongodb';

// Categorizes growth activities into broad groups (Mongo object enum)
export enum GrowthDayGroupingType {
  GENERAL = 'General',
  CHALLENGE = 'Challenges',
  JOURNAL = 'Journal',
  LIVE_EVENT = 'Live events',
  GROWTH_GROUP = 'Growth Groups',
  FEEDBACK = 'Feedback',
  LIFE_SCORES = 'Life scores',
  PLANS = 'Plans',
  PROFILE = 'Profile'
}

// Defines specific events that trigger growth coin transactions (Mongo object enum)
export enum GrowthDayEventType {
  CHALLENGE_TASKS_COMPLETED = 'CHALLENGE_TASKS_COMPLETED',
  MONTHLY_LIFE_ASSESSMENT_CREATE = 'MONTHLY_LIFE_ASSESSMENT_CREATE',
  ALL_CHALLENGE_TASKS_COMPLETED_ON_TIME = 'ALL_CHALLENGE_TASKS_COMPLETED_ON_TIME',
  LIVE_EVENT_COMPLETE = 'LIVE_EVENT_COMPLETE',
  FIRST_EVER_LIVE_EVENT_COMPLETE = 'FIRST_EVER_LIVE_EVENT_COMPLETE',
  MONTHLY_LIFE_ASSESSMENT_DELETE = 'MONTHLY_LIFE_ASSESSMENT_DELETE',
  ACHIEVEMENT_LIFE_SCORE = 'ACHIEVEMENT_LIFE_SCORE',
  USER_PROFILE_COMPLETION = 'USER_PROFILE_COMPLETION',
  DAILY_HABIT_DELETE = 'DAILY_HABIT_DELETE',
  CHALLENGE_COMPLETE = 'CHALLENGE_COMPLETE',
  TEAM_ASSESSMENT_CREATE = 'TEAM_ASSESSMENT_CREATE',
  WEEKLY_ASSESSMENT_CREATE = 'WEEKLY_ASSESSMENT_CREATE',
  CHALLENGE_REGISTER = 'CHALLENGE_REGISTER',
  REPORT_ISSUE = 'REPORT_ISSUE',
  WEEKLY_ASSESSMENT_DELETE = 'WEEKLY_ASSESSMENT_DELETE',
  ACHIEVEMENT_COURSE = 'ACHIEVEMENT_COURSE',
  DAILY_HABIT_CREATE = 'DAILY_HABIT_CREATE',
  FIRST_EVER_MONTHLY_LIFE_ASSESSMENT_CREATE = 'FIRST_EVER_MONTHLY_LIFE_ASSESSMENT_CREATE',
  DAILY_JOURNAL_CREATE = 'DAILY_JOURNAL_CREATE',
  REPORT_FEEDBACK = 'REPORT_FEEDBACK',
  DAILY_JOURNAL_DELETE = 'DAILY_JOURNAL_DELETE'
}

// Represents a single growth coin transaction from mongo schema
export interface GrowthCoinTransaction {
  _id: ObjectId;
  event: GrowthDayEventType;
  group: GrowthDayGroupingType;
  uuid: string;
  coinsAdded: number;
  startBalance: number;
  endBalance: number;
  sourceId: string;
  createTimestamp: number;
}

// 3.0 Transaction sources
enum GrowthCoinTransactionSource {
  LIFESCORE = 'LIFESCORE',
  JOURNAL = 'JOURNAL',
  FEEDBACK = 'FEEDBACK',
  CHALLENGE = 'CHALLENGE',
  LIVE_EVENT = 'LIVE_EVENT',
  LEGACY_PROFILE = 'LEGACY_PROFILE'
}

// 3.0 Transactions source events
enum GrowthCoinTransactionSourceEvent {
  DAILY_LIFESCORE_ASSESSMENT_COMPLETED = 'DAILY_LIFESCORE_ASSESSMENT_COMPLETED',
  WHOLE_LIFE_LIFESCORE_ASSESSMENT_COMPLETED = 'WHOLE_LIFE_LIFESCORE_ASSESSMENT_COMPLETED',
  WHOLE_LIFE_FIRST_LIFESCORE_ASSESSMENT_COMPLETED = 'WHOLE_LIFE_FIRST_LIFESCORE_ASSESSMENT_COMPLETED',
  LIFESCORE_ACHIEVEMENT = 'LIFESCORE_ACHIEVEMENT',
  JOURNAL_CREATED = 'JOURNAL_CREATED',
  ISSUE_REPORTED = 'ISSUE_REPORTED',
  FEEDBACK_REPORTED = 'FEEDBACK_REPORTED',
  CHALLENGE_COMPLETED = 'CHALLENGE_COMPLETED',
  CHALLENGE_TASK_COMPLETED = 'CHALLENGE_TASK_COMPLETED',
  LIVE_EVENT_COMPLETED = 'LIVE_EVENT_COMPLETED',
  LEGACY_LIVE_EVENT_FIRST_COMPLETED = 'LEGACY_LIVE_EVENT_FIRST_COMPLETED',
  LEGACY_TEAM_ASSESSMENT_CREATED = 'LEGACY_TEAM_ASSESSMENT_CREATED',
  LEGACY_USER_PROFILE_COMPLETION = 'LEGACY_USER_PROFILE_COMPLETION',
  LEGACY_DAILY_HABIT_DELETED = 'LEGACY_DAILY_HABIT_DELETED',
  LEGACY_WEEKLY_ASSESSMENT_CREATED = 'LEGACY_WEEKLY_ASSESSMENT_CREATED',
  LEGACY_WEEKLY_ASSESSMENT_DELETED = 'LEGACY_WEEKLY_ASSESSMENT_DELETED',
  LEGACY_MONTHLY_LIFE_ASSESSMENT_DELETED = 'LEGACY_MONTHLY_LIFE_ASSESSMENT_DELETED',
  LEGACY_DAILY_JOURNAL_DELETED = 'LEGACY_DAILY_JOURNAL_DELETED',
  LEGACY_CHALLENGE_REGISTERED = 'LEGACY_CHALLENGE_REGISTERED',
  LEGACY_CHALLENGE_ALL_TASKS_COMPLETED_ON_TIME = 'LEGACY_CHALLENGE_ALL_TASKS_COMPLETED_ON_TIME'
}

// Maps old event types to new source and event categories
function mapSourceAndEvent(
  oldEvent: GrowthDayEventType,
  oldGroup: GrowthDayGroupingType
): [GrowthCoinTransactionSource, GrowthCoinTransactionSourceEvent] | undefined {
  switch (oldEvent) {
    case GrowthDayEventType.DAILY_HABIT_CREATE:
      return [
        GrowthCoinTransactionSource.LIFESCORE,
        GrowthCoinTransactionSourceEvent.DAILY_LIFESCORE_ASSESSMENT_COMPLETED
      ];
    case GrowthDayEventType.CHALLENGE_TASKS_COMPLETED:
      return [
        GrowthCoinTransactionSource.CHALLENGE,
        GrowthCoinTransactionSourceEvent.CHALLENGE_TASK_COMPLETED
      ];
    case GrowthDayEventType.MONTHLY_LIFE_ASSESSMENT_CREATE:
      return [
        GrowthCoinTransactionSource.LIFESCORE,
        GrowthCoinTransactionSourceEvent.WHOLE_LIFE_LIFESCORE_ASSESSMENT_COMPLETED
      ];
    case GrowthDayEventType.FIRST_EVER_MONTHLY_LIFE_ASSESSMENT_CREATE:
      return [
        GrowthCoinTransactionSource.LIFESCORE,
        GrowthCoinTransactionSourceEvent.WHOLE_LIFE_FIRST_LIFESCORE_ASSESSMENT_COMPLETED
      ];
    case GrowthDayEventType.ALL_CHALLENGE_TASKS_COMPLETED_ON_TIME:
      return [
        GrowthCoinTransactionSource.CHALLENGE,
        GrowthCoinTransactionSourceEvent.LEGACY_CHALLENGE_ALL_TASKS_COMPLETED_ON_TIME
      ];
    case GrowthDayEventType.LIVE_EVENT_COMPLETE:
      return [
        GrowthCoinTransactionSource.LIVE_EVENT,
        GrowthCoinTransactionSourceEvent.LIVE_EVENT_COMPLETED
      ];
    case GrowthDayEventType.FIRST_EVER_LIVE_EVENT_COMPLETE:
      return [
        GrowthCoinTransactionSource.LIVE_EVENT,
        GrowthCoinTransactionSourceEvent.LEGACY_LIVE_EVENT_FIRST_COMPLETED
      ];
    case GrowthDayEventType.MONTHLY_LIFE_ASSESSMENT_DELETE:
      return [
        GrowthCoinTransactionSource.LIFESCORE,
        GrowthCoinTransactionSourceEvent.LEGACY_MONTHLY_LIFE_ASSESSMENT_DELETED
      ];
    case GrowthDayEventType.ACHIEVEMENT_LIFE_SCORE:
      return [
        GrowthCoinTransactionSource.LIFESCORE,
        GrowthCoinTransactionSourceEvent.LIFESCORE_ACHIEVEMENT
      ];
    case GrowthDayEventType.USER_PROFILE_COMPLETION:
      return [
        GrowthCoinTransactionSource.LEGACY_PROFILE,
        GrowthCoinTransactionSourceEvent.LEGACY_USER_PROFILE_COMPLETION
      ];
    case GrowthDayEventType.DAILY_HABIT_DELETE:
      return [
        GrowthCoinTransactionSource.LIFESCORE,
        GrowthCoinTransactionSourceEvent.LEGACY_DAILY_HABIT_DELETED
      ];
    case GrowthDayEventType.CHALLENGE_COMPLETE:
      return [
        GrowthCoinTransactionSource.CHALLENGE,
        GrowthCoinTransactionSourceEvent.CHALLENGE_COMPLETED
      ];
    case GrowthDayEventType.TEAM_ASSESSMENT_CREATE:
      return [
        GrowthCoinTransactionSource.LIFESCORE,
        GrowthCoinTransactionSourceEvent.LEGACY_TEAM_ASSESSMENT_CREATED
      ];
    case GrowthDayEventType.WEEKLY_ASSESSMENT_CREATE:
      return [
        GrowthCoinTransactionSource.LIFESCORE,
        GrowthCoinTransactionSourceEvent.LEGACY_WEEKLY_ASSESSMENT_CREATED
      ];
    case GrowthDayEventType.CHALLENGE_REGISTER:
      return [
        GrowthCoinTransactionSource.CHALLENGE,
        GrowthCoinTransactionSourceEvent.LEGACY_CHALLENGE_REGISTERED
      ];
    case GrowthDayEventType.REPORT_ISSUE:
      return [
        GrowthCoinTransactionSource.FEEDBACK,
        GrowthCoinTransactionSourceEvent.ISSUE_REPORTED
      ];
    case GrowthDayEventType.WEEKLY_ASSESSMENT_DELETE:
      return [
        GrowthCoinTransactionSource.LIFESCORE,
        GrowthCoinTransactionSourceEvent.LEGACY_WEEKLY_ASSESSMENT_DELETED
      ];
    case GrowthDayEventType.DAILY_JOURNAL_CREATE:
      return [
        GrowthCoinTransactionSource.JOURNAL,
        GrowthCoinTransactionSourceEvent.JOURNAL_CREATED
      ];
    case GrowthDayEventType.REPORT_FEEDBACK:
      return [
        GrowthCoinTransactionSource.FEEDBACK,
        GrowthCoinTransactionSourceEvent.FEEDBACK_REPORTED
      ];
    case GrowthDayEventType.DAILY_JOURNAL_DELETE:
      return [
        GrowthCoinTransactionSource.JOURNAL,
        GrowthCoinTransactionSourceEvent.LEGACY_DAILY_JOURNAL_DELETED
      ];
    default:
      return undefined;
  }
}

// Transforms old transaction format to new schema, handling unmapped events
export function transformGrowthCoinTransaction(
  oldTransaction: GrowthCoinTransaction,
  owner: string
): Schema['GrowthCoinTransaction']['createType'] | null {
  const mappedResult = mapSourceAndEvent(
    oldTransaction.event,
    oldTransaction.group
  );

  if (!mappedResult) {
    console.warn(
      `Unmapped event type: ${oldTransaction.event}. Transaction not transformed.`
    );
    return null;
  }

  const [source, sourceEvent] = mappedResult;

  // Convert timestamp to ISO string for createdAt
  return {
    id: uuidV5(
      'growthCoinTransaction' + oldTransaction._id.toString(),
      UUID_NAMESPACE
    ),
    coinsAdded: oldTransaction.coinsAdded,
    startBalance: oldTransaction.startBalance,
    endBalance: oldTransaction.endBalance,
    createdAt: new Date(oldTransaction.createTimestamp).toISOString(),
    source,
    sourceEvent,
    owner
  };
}
