import { ObjectId } from 'mongodb';
import { v5 as uuidV5 } from 'uuid';
import {
  GrowthCoinTransaction,
  GrowthDayEventType,
  GrowthDayGroupingType,
  transformGrowthCoinTransaction
} from './growth-coin-transactions';

jest.mock('uuid', () => ({
  v5: jest.fn()
}));

const mockedUuidV5 = uuidV5 as jest.MockedFunction<typeof uuidV5>;

describe('transformGrowthCoinTransaction', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    console.warn = jest.fn();
  });

  it('should transform a daily habit creation transaction correctly', () => {
    const mockUuid = new TextEncoder().encode(
      '4a9046ba-047f-4959-b402-9e44e579ef7f'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const oldTransaction: GrowthCoinTransaction = {
      _id: new ObjectId(123),
      event: GrowthDayEventType.DAILY_HABIT_CREATE,
      group: GrowthDayGroupingType.LIFE_SCORES,
      uuid: '4a9046ba-047f-4959-b402-9e44e579ef7f',
      coinsAdded: 1,
      startBalance: 100,
      endBalance: 101,
      sourceId: 'source-123',
      createTimestamp: 1632221400000 // 2021-09-21T10:50:00.000Z
    };
    const owner = '6c34adcd-21e0-4500-8d9e-a17ffdb61502';

    const result = transformGrowthCoinTransaction(oldTransaction, owner);

    expect(result).toEqual({
      id: mockUuid,
      coinsAdded: 1,
      startBalance: 100,
      endBalance: 101,
      createdAt: '2021-09-21T10:50:00.000Z',
      source: 'LIFESCORE',
      sourceEvent: 'DAILY_LIFESCORE_ASSESSMENT_COMPLETED',
      owner: '6c34adcd-21e0-4500-8d9e-a17ffdb61502'
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });

  it('should transform a monthly life assessment creation transaction correctly', () => {
    const mockUuid = new TextEncoder().encode(
      '4a9046ba-047f-4959-b402-9e44e579ef7f'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const oldTransaction: GrowthCoinTransaction = {
      _id: new ObjectId(456),
      event: GrowthDayEventType.MONTHLY_LIFE_ASSESSMENT_CREATE,
      group: GrowthDayGroupingType.LIFE_SCORES,
      uuid: '4a9046ba-047f-4959-b402-9e44e579ef7f',
      coinsAdded: 1,
      startBalance: 101,
      endBalance: 102,
      sourceId: 'source-456',
      createTimestamp: 1632307800000 // 2021-09-22T10:50:00.000Z
    };
    const owner = '6c34adcd-21e0-4500-8d9e-a17ffdb61502';

    const result = transformGrowthCoinTransaction(oldTransaction, owner);

    expect(result).toEqual({
      id: mockUuid,
      coinsAdded: 1,
      startBalance: 101,
      endBalance: 102,
      createdAt: '2021-09-22T10:50:00.000Z',
      source: 'LIFESCORE',
      sourceEvent: 'WHOLE_LIFE_LIFESCORE_ASSESSMENT_COMPLETED',
      owner: '6c34adcd-21e0-4500-8d9e-a17ffdb61502'
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });
});
