import { Entitlement } from './types';

/**
 * The list of entitlements.
 *
 * Copy this from output of `output/strapi-entitlements.json`
 */
export const entitlements: Record<string, Entitlement> = {
  '1': {
    id: 1,
    identifier: '01_MASTERY',
    revenueCatEntitlementId: 'entl122ff218ed',
    description: 'Mastery'
  },
  '2': {
    id: 2,
    identifier: '01_PRO',
    revenueCatEntitlementId: 'entl4decbc2157',
    description: 'Pro'
  },
  '3': {
    id: 3,
    identifier: '01_STARTER',
    revenueCatEntitlementId: 'entl0195e6c83b',
    description: 'Starter'
  },
  '4': {
    id: 4,
    identifier: '02_ADVANCED_HUMAN_BEHAVIOR_CHANGE_MASTERCLASS',
    revenueCatEntitlementId: 'entlb5e47058f6',
    description: 'Advanced Human Behavior Change Masterclass'
  },
  '5': {
    id: 5,
    identifier: '02_CONFIDENCE_MASTERCLASS',
    revenueCatEntitlementId: 'entl06593db927',
    description: 'Confidence Masterclass'
  },
  '6': {
    id: 6,
    identifier: '02_FOCUS_DISCIPLINE_MASTERCLASS',
    revenueCatEntitlementId: 'entl5c855ad6da',
    description: 'Focus & Discipline Masterclass'
  },
  '7': {
    id: 7,
    identifier: '02_HIGH_PERFORMANCE_GPS',
    revenueCatEntitlementId: 'entl1482a0322e',
    description: "Brendon Burchard's High Performance GPS"
  },
  '8': {
    id: 8,
    identifier: '02_HIGH_PERFORMANCE_SYSTEM',
    revenueCatEntitlementId: 'entl89035de8f6',
    description:
      'Habit-BuilderCourse, LifeScores, High Performance Habits Audio Books, and Transformation Week.'
  },
  '9': {
    id: 9,
    identifier: '02_MINDSET_RESILIENCE_MASTERCLASS',
    revenueCatEntitlementId: 'entlb9a2081398',
    description: 'Mindset & Resilience Masterclass'
  },
  '10': {
    id: 10,
    identifier: '02_OVERCOME_STRESS_MASTERCLASS',
    revenueCatEntitlementId: 'entl128f8a1133',
    description: 'Overcome Stress & Overwhelm Masterclass'
  },
  '11': {
    id: 11,
    identifier: '02_PERSUASION_MASTERCLASS',
    revenueCatEntitlementId: 'entlc58f4deb58',
    description: "Brendon Burchard's Persuasion Masterclass"
  },
  '12': {
    id: 12,
    identifier: '02_PRODUCTIVITY_MASTERCLASS',
    revenueCatEntitlementId: 'entlaba5b92874',
    description: 'PMC'
  },
  '13': {
    id: 13,
    identifier: '02_RELATIONSHIP_EVENT',
    revenueCatEntitlementId: 'entl80f6085a7e',
    description: 'Relationship Masterclass'
  },
  '14': {
    id: 14,
    identifier: '02_SECRETS_OF_THE_TOP_TWO',
    revenueCatEntitlementId: 'entl13c1867699',
    description: 'Secrets of the Top 2%'
  },
  '15': {
    id: 15,
    identifier: '02_SELF_DISCIPLINE_MASTERY_COLLECTION',
    revenueCatEntitlementId: 'entl50058fc5c6',
    description: "Brendon's Self-Discipline & Mastery Collection"
  },
  '16': {
    id: 16,
    identifier: '02_SUCCESS_ACCELERATOR',
    revenueCatEntitlementId: 'entlc59c547968',
    description: 'Success Accelerator'
  },
  '17': {
    id: 17,
    identifier: '02_WEALTH_HABIT_MASTERCLASS',
    revenueCatEntitlementId: 'entl60b4f71c98',
    description: 'Wealth Habit Masterclass'
  },
  '18': {
    id: 18,
    identifier: '03_CHPC_ACTIVE',
    revenueCatEntitlementId: 'entl55d741a146',
    description: 'Active CHPC Coach'
  },
  '19': {
    id: 19,
    identifier: '03_CHPC_CHARGE',
    revenueCatEntitlementId: 'entl8ac5c40294',
    description: 'CHPC Charge bonus course'
  },
  '20': {
    id: 20,
    identifier: '03_CHPC_DECLARATION',
    revenueCatEntitlementId: 'entl98f5c473ed',
    description: 'CHPC Declaration Bonus course'
  },
  '21': {
    id: 21,
    identifier: '03_CHPC_LEADERSHIP',
    revenueCatEntitlementId: 'entl1afd1dd2ed',
    description: 'CHPC Leadership Bonus Course'
  },
  '22': {
    id: 22,
    identifier: '03_CHPC_NEW',
    revenueCatEntitlementId: 'entl599c6c30ac',
    description: 'New CHPC'
  },
  '23': {
    id: 23,
    identifier: '05_TEAMS',
    revenueCatEntitlementId: 'entla538d953a4',
    description: 'Access to the Teams admin experience'
  },
  '24': {
    id: 24,
    identifier: '06_ULTRA',
    revenueCatEntitlementId: 'entlca19688456',
    description: 'ULTRA Member'
  },
  '25': {
    id: 25,
    identifier: '11_AUDIOBOOKS',
    revenueCatEntitlementId: 'entla8c5d8662a',
    description: 'Audiobooks Upgrade'
  },
  '26': {
    id: 26,
    identifier: '11_VIDEO_COURSES',
    revenueCatEntitlementId: 'entlff5a02bb91',
    description: 'Video Courses Upgrade'
  }
};

export const mapEntitlements: Map<string, Entitlement> = new Map(
  Object.keys(entitlements).map((it) => [
    entitlements[it].identifier.toLowerCase(),
    entitlements[it]
  ])
);
