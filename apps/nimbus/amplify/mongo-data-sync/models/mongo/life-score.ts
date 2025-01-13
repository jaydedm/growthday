import { ObjectId } from 'mongodb';
import { v5 as uuidV5 } from 'uuid';
import { Schema } from '../../../data/resource';
import { UUID_NAMESPACE } from '../../../strapi-data-sync/functions/sqs/utils/uuid-namespace';

/**
 * Represents a mongo assessment object with its type, score, and percentage breakdown.
 */
export interface Assessment {
  _id: ObjectId;
  type: AssessmentCategoryType;
  scoreCard: Record<string, number>;
  uuid: string;
  assessmentPercentage?: AssessmentPercentage[];
  createTimestamp: number;
}

/**
 * Enum representing the different types of assessment categories.
 */
export enum AssessmentCategoryType {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY'
}

/**
 * Interface representing a percentage breakdown for a specific area of an assessment.
 */
export interface AssessmentPercentage {
  name: string;
  percentage: number;
}

/**
 * Enum representing the categories of daily habits.
 */
export enum DailyHabitCategory {
  SLEEP = 'sleep',
  NUTRITION = 'nutrition',
  CLARITY = 'clarity',
  PRODUCTIVITY = 'productivity',
  MOOD = 'mood',
  MOVEMENT = 'movement',
  NECESSITY = 'necessity',
  COURAGE = 'courage',
  ENERGY = 'energy',
  INFLUENCE = 'influence'
}

/**
 * Enum representing the categories of monthly habits.
 */
export enum MonthlyHabitCategory {
  HEALTH = 'health',
  MENTAL = 'mental',
  PARTNER = 'partner',
  FAMILY = 'family',
  FRIENDS = 'friends',
  MISSION = 'mission',
  EXPERIENCES = 'experiences',
  SPIRIT = 'spirit',
  FINANCES = 'finances',
  LEARNING = 'learning'
}

/**
 * Transforms an Assessment object into a DailyLifescore object.
 */
export function transformDailyHabit(
  assessment: Assessment,
  owner: string
): Schema['DailyLifescore']['createType'] {
  const getScore = (category: DailyHabitCategory): number => {
    return assessment.scoreCard[category] || 0;
  };

  const scores = Object.values(DailyHabitCategory).map((category) =>
    getScore(category)
  );
  const averageScore = Math.round(
    (scores.reduce((sum, score) => sum + score, 0) / scores.length) * 20
  );

  return {
    // This should ensure that migrated dailyhabits have a stable ID
    id: uuidV5('dailyHabit' + assessment._id.toString(), UUID_NAMESPACE),
    clarityScore: getScore(DailyHabitCategory.CLARITY),
    energyScore: getScore(DailyHabitCategory.ENERGY),
    necessityScore: getScore(DailyHabitCategory.NECESSITY),
    productivityScore: getScore(DailyHabitCategory.PRODUCTIVITY),
    influenceScore: getScore(DailyHabitCategory.INFLUENCE),
    courageScore: getScore(DailyHabitCategory.COURAGE),
    movementScore: getScore(DailyHabitCategory.MOVEMENT),
    moodScore: getScore(DailyHabitCategory.MOOD),
    sleepScore: getScore(DailyHabitCategory.SLEEP),
    nutritionScore: getScore(DailyHabitCategory.NUTRITION),
    averageScorePercentage: averageScore,
    createdAt: new Date(assessment.createTimestamp).toISOString(),
    // LifeScores use the form Username::sub
    owner: `${owner}::${owner}`
  };
}

/**
 * Transforms an Assessment object into a MonthlyLifescore object.
 */
export function transformMonthlyHabit(
  assessment: Assessment,
  owner: string
): Schema['MonthlyLifescore']['createType'] {
  const getScore = (category: MonthlyHabitCategory): number => {
    return assessment.scoreCard[category] || 0;
  };

  const scores = Object.values(MonthlyHabitCategory).map((category) =>
    getScore(category)
  );

  const averageScore = Math.round(
    (scores.reduce((sum, score) => sum + score, 0) / scores.length) * 10
  );

  return {
    id: uuidV5('monthlyHabit' + assessment._id.toString(), UUID_NAMESPACE),
    healthScore: getScore(MonthlyHabitCategory.HEALTH),
    mentalAndEmotionalScore: getScore(MonthlyHabitCategory.MENTAL),
    partnerAndLoveScore: getScore(MonthlyHabitCategory.PARTNER),
    familyScore: getScore(MonthlyHabitCategory.FAMILY),
    friendScore: getScore(MonthlyHabitCategory.FRIENDS),
    missionScore: getScore(MonthlyHabitCategory.MISSION),
    experienceScore: getScore(MonthlyHabitCategory.EXPERIENCES),
    spiritScore: getScore(MonthlyHabitCategory.SPIRIT),
    financeScore: getScore(MonthlyHabitCategory.FINANCES),
    learningScore: getScore(MonthlyHabitCategory.LEARNING),
    averageScorePercentage: averageScore,
    createdAt: new Date(assessment.createTimestamp).toISOString(),
    // LifeScores use the form Username::sub
    owner: `${owner}::${owner}`
  };
}
