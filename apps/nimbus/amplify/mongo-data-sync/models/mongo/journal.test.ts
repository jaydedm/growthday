import { ObjectId } from 'mongodb';
import { v5 as uuidV5 } from 'uuid';
import { EncryptionUtil } from '../../utils/encryption-util';
import { MongoJournal, transformJournal } from './journal';

jest.mock('uuid', () => ({
  v5: jest.fn()
}));

jest.mock('../../utils/encryption-util', () => ({
  EncryptionUtil: {
    getInstance: jest.fn().mockReturnValue({
      decrypt: jest.fn((data) => `decrypted-${data}`)
    })
  }
}));

const mockedUuidV5 = uuidV5 as jest.MockedFunction<typeof uuidV5>;

describe('transformJournal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should transform a morning mindset journal correctly', () => {
    const mockUuid = new TextEncoder().encode(
      'a6a38695-4847-48a2-846a-de6ef7ca8618'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const mongoJournal: MongoJournal = {
      _id: new ObjectId(123),
      uuid: 'a6a38695-4847-48a2-846a-de6ef7ca8618',
      category: '1',
      data: 'Morning journal entry',
      encrypted: false,
      prompt: {
        category: '1',
        text: 'How do you feel this morning?'
      },
      photosIds: {},
      linked: false,
      masterLink: false,
      createTimestamp: 1632221400000 // 2021-09-21T10:50:00.000Z
    };
    const owner = 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd';

    const result = transformJournal(mongoJournal, owner);

    expect(result).toEqual({
      id: mockUuid,
      owner: 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd',
      datetime: '2021-09-21T10:50:00.000Z',
      journalType: 'MORNING_MINDSET',
      customPrompts: ['How do you feel this morning?'],
      responses: ['Morning journal entry']
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });

  it('should transform an encrypted evening review journal correctly', () => {
    const mockUuid = new TextEncoder().encode(
      'a6a38695-4847-48a2-846a-de6ef7ca8618'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const mongoJournal: MongoJournal = {
      _id: new ObjectId(456),
      uuid: 'a6a38695-4847-48a2-846a-de6ef7ca8618',
      category: '2',
      data: 'encrypted-evening-entry',
      encrypted: true,
      prompt: {
        category: '2',
        text: 'How was your day?'
      },
      photosIds: {},
      linked: false,
      masterLink: false,
      createTimestamp: 1632264600000 // 2021-09-21T22:50:00.000Z
    };
    const owner = 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd';

    const result = transformJournal(mongoJournal, owner);

    expect(result).toEqual({
      id: mockUuid,
      owner: 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd',
      datetime: '2021-09-21T22:50:00.000Z',
      journalType: 'EVENING_REVIEW',
      customPrompts: ['How was your day?'],
      responses: ['decrypted-encrypted-evening-entry']
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
    expect(EncryptionUtil.getInstance().decrypt).toHaveBeenCalledWith(
      'encrypted-evening-entry'
    );
  });

  it('should transform a growth prompt journal correctly', () => {
    const mockUuid = new TextEncoder().encode(
      'a6a38695-4847-48a2-846a-de6ef7ca8618'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const mongoJournal: MongoJournal = {
      _id: new ObjectId(89),
      uuid: 'a6a38695-4847-48a2-846a-de6ef7ca8618',
      category: '5',
      data: 'Growth journal entry',
      encrypted: false,
      prompt: {
        category: '5',
        text: 'What area do you want to grow in?'
      },
      photosIds: {},
      linked: false,
      masterLink: false,
      createTimestamp: 1632307800000 // 2021-09-22T10:50:00.000Z
    };
    const owner = 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd';

    const result = transformJournal(mongoJournal, owner);

    expect(result).toEqual({
      id: mockUuid,
      owner: 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd',
      datetime: '2021-09-22T10:50:00.000Z',
      journalType: 'GROWTH_PROMPT',
      customPrompts: ['What area do you want to grow in?'],
      responses: ['Growth journal entry']
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });
});
