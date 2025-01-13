import { ObjectId } from 'mongodb';
import { v5 as uuidV5 } from 'uuid';
import {
  Assessment,
  AssessmentCategoryType,
  DailyHabitCategory,
  MonthlyHabitCategory,
  transformDailyHabit,
  transformMonthlyHabit
} from './life-score';

jest.mock('uuid', () => ({
  v5: jest.fn()
}));

const mockedUuidV5 = uuidV5 as jest.MockedFunction<typeof uuidV5>;

describe('transformDailyHabit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should transform a daily Assessment to a DailyLifescore correctly', () => {
    const mockUuid = new TextEncoder().encode(
      'b40cae29-9db0-43c5-9f50-a5aecd12beba'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const assessment: Assessment = {
      _id: new ObjectId(123),
      type: AssessmentCategoryType.DAILY,
      scoreCard: {
        [DailyHabitCategory.CLARITY]: 80,
        [DailyHabitCategory.ENERGY]: 75,
        [DailyHabitCategory.NECESSITY]: 90,
        [DailyHabitCategory.PRODUCTIVITY]: 85,
        [DailyHabitCategory.INFLUENCE]: 70,
        [DailyHabitCategory.COURAGE]: 95,
        [DailyHabitCategory.MOVEMENT]: 60,
        [DailyHabitCategory.MOOD]: 88,
        [DailyHabitCategory.SLEEP]: 72,
        [DailyHabitCategory.NUTRITION]: 78
      },
      uuid: '33c96c06-b737-4046-83a0-4d45b9144e26',
      createTimestamp: 1632221400000
    };
    const owner = 'c8600c38-c902-41ef-86f1-4ed442810cfd';

    const result = transformDailyHabit(assessment, owner);

    expect(result).toEqual({
      id: mockUuid,
      clarityScore: 80,
      energyScore: 75,
      necessityScore: 90,
      productivityScore: 85,
      influenceScore: 70,
      courageScore: 95,
      movementScore: 60,
      moodScore: 88,
      sleepScore: 72,
      nutritionScore: 78,
      averageScorePercentage: 1586,
      createdAt: '2021-09-21T10:50:00.000Z',
      owner:
        'c8600c38-c902-41ef-86f1-4ed442810cfd::c8600c38-c902-41ef-86f1-4ed442810cfd'
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });

  it('should handle missing scores in the assessment', () => {
    const mockUuid = new TextEncoder().encode(
      'b40cae29-9db0-43c5-9f50-a5aecd12beba'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const assessment: Assessment = {
      _id: new ObjectId(456),
      type: AssessmentCategoryType.DAILY,
      scoreCard: {
        [DailyHabitCategory.CLARITY]: 80,
        [DailyHabitCategory.ENERGY]: 75
        // Some scores are missing
      },
      uuid: '33c96c06-b737-4046-83a0-4d45b9144e26',
      createTimestamp: 1632307800000 // 2021-09-22T10:50:00.000Z
    };
    const owner = 'c8600c38-c902-41ef-86f1-4ed442810cfd';

    const result = transformDailyHabit(assessment, owner);

    expect(result).toEqual({
      id: mockUuid,
      clarityScore: 80,
      energyScore: 75,
      necessityScore: 0,
      productivityScore: 0,
      influenceScore: 0,
      courageScore: 0,
      movementScore: 0,
      moodScore: 0,
      sleepScore: 0,
      nutritionScore: 0,
      averageScorePercentage: 310,
      createdAt: '2021-09-22T10:50:00.000Z',
      owner:
        'c8600c38-c902-41ef-86f1-4ed442810cfd::c8600c38-c902-41ef-86f1-4ed442810cfd'
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });
});

describe('transformMonthlyHabit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should transform a monthly Assessment to a MonthlyLifescore correctly', () => {
    const mockUuid = new TextEncoder().encode(
      'b40cae29-9db0-43c5-9f50-a5aecd12beba'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const assessment: Assessment = {
      _id: new ObjectId(789),
      type: AssessmentCategoryType.MONTHLY,
      scoreCard: {
        [MonthlyHabitCategory.HEALTH]: 85,
        [MonthlyHabitCategory.MENTAL]: 78,
        [MonthlyHabitCategory.PARTNER]: 90,
        [MonthlyHabitCategory.FAMILY]: 82,
        [MonthlyHabitCategory.FRIENDS]: 75,
        [MonthlyHabitCategory.MISSION]: 88,
        [MonthlyHabitCategory.EXPERIENCES]: 92,
        [MonthlyHabitCategory.SPIRIT]: 80,
        [MonthlyHabitCategory.FINANCES]: 70,
        [MonthlyHabitCategory.LEARNING]: 95
      },
      uuid: '33c96c06-b737-4046-83a0-4d45b9144e26',
      createTimestamp: 1632394200000 // 2021-09-23T10:50:00.000Z
    };
    const owner = 'c8600c38-c902-41ef-86f1-4ed442810cfd';

    const result = transformMonthlyHabit(assessment, owner);

    expect(result).toEqual({
      id: mockUuid,
      healthScore: 85,
      mentalAndEmotionalScore: 78,
      partnerAndLoveScore: 90,
      familyScore: 82,
      friendScore: 75,
      missionScore: 88,
      experienceScore: 92,
      spiritScore: 80,
      financeScore: 70,
      learningScore: 95,
      averageScorePercentage: 835,
      createdAt: '2021-09-23T10:50:00.000Z',
      owner:
        'c8600c38-c902-41ef-86f1-4ed442810cfd::c8600c38-c902-41ef-86f1-4ed442810cfd'
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });

  it('should handle missing scores in the monthly assessment', () => {
    const mockUuid = new TextEncoder().encode(
      'b40cae29-9db0-43c5-9f50-a5aecd12beba'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const assessment: Assessment = {
      _id: new ObjectId(132),
      type: AssessmentCategoryType.MONTHLY,
      scoreCard: {
        [MonthlyHabitCategory.HEALTH]: 85,
        [MonthlyHabitCategory.MENTAL]: 78
        // Some scores are missing
      },
      uuid: '33c96c06-b737-4046-83a0-4d45b9144e26',
      createTimestamp: 1632480600000 // 2021-09-24T10:50:00.000Z
    };
    const owner = 'c8600c38-c902-41ef-86f1-4ed442810cfd';

    const result = transformMonthlyHabit(assessment, owner);

    expect(result).toEqual({
      id: mockUuid,
      healthScore: 85,
      mentalAndEmotionalScore: 78,
      partnerAndLoveScore: 0,
      familyScore: 0,
      friendScore: 0,
      missionScore: 0,
      experienceScore: 0,
      spiritScore: 0,
      financeScore: 0,
      learningScore: 0,
      averageScorePercentage: 163,
      createdAt: '2021-09-24T10:50:00.000Z',
      owner:
        'c8600c38-c902-41ef-86f1-4ed442810cfd::c8600c38-c902-41ef-86f1-4ed442810cfd'
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });
});
