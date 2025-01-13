import { Logger } from '@aws-lambda-powertools/logger';
import { ObjectId } from 'mongodb';
import { v5 as uuidV5 } from 'uuid';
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
const mockLogger = new Logger();

describe('transformJournal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should transform a custom journal correctly', () => {
    const mockUuid = new TextEncoder().encode(
      'a6a38695-4847-48a2-846a-de6ef7ca8618'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const mongoJournal: MongoJournal = {
      _id: new ObjectId(123),
      uuid: 'a6a38695-4847-48a2-846a-de6ef7ca8618',
      category: 'CUSTOM',
      data: '<p>custom journal entry</p>',
      encrypted: false,
      prompt: {
        category: '',
        text: ''
      },

      photosIds: {},
      linked: false,
      masterLink: false,
      createTimestamp: 1632221400000 // 2021-09-21T10:50:00.000Z
    };
    const owner = 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd';

    const result = transformJournal(mongoJournal, owner, mockLogger);

    expect(result).toEqual({
      id: mockUuid,
      owner: 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd',
      datetime: '2021-09-21T10:50:00.000Z',
      journalType: 'CUSTOM',
      customPrompts: [],
      images: [],
      responses: ['<p>custom journal entry</p>']
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });

  it('should transform an evening review journal correctly', () => {
    const mockUuid = new TextEncoder().encode(
      'a6a38695-4847-48a2-846a-de6ef7ca8618'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const mongoJournal: MongoJournal = {
      _id: new ObjectId(456),
      uuid: 'a6a38695-4847-48a2-846a-de6ef7ca8618',
      category: '2',
      data: '[{"answer":"<p>Evening 1</p>","question":"A moment that I really appreciated today was ..."},{"answer":"<p>Evening 2</p>","question":"A situation or task I handled well today was ..."},{"answer":"<p>Evening 3</p>","question":"Something I realized or learned today was ..."},{"answer":"<p>Evening 4</p>","question":"I could have made today even better if I ..."},{"answer":"<p>Evening 5</p>","question":"Something that could have helped me feel more connected to others today would have been ..."},{"answer":"<p>Evening 6</p>","question":"If I was my own high performance coach, I would tell myself this today ..."}]',
      encrypted: false,
      prompt: { category: 'Evening review', text: '' },
      photosIds: {},
      linked: false,
      masterLink: false,
      createTimestamp: 1632264600000 // 2021-09-21T22:50:00.000Z
    };
    const owner = 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd';

    const result = transformJournal(mongoJournal, owner, mockLogger);

    expect(result).toEqual({
      id: mockUuid,
      owner: 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd',
      datetime: '2021-09-21T22:50:00.000Z',
      journalType: 'EVENING_REVIEW',
      customPrompts: [],
      images: [],
      responses: [
        '<p>Evening 1</p>',
        '<p>Evening 2</p>',
        '<p>Evening 3</p>',
        '<p>Evening 4</p>',
        '<p>Evening 5</p>',
        '<p>Evening 6</p>'
      ]
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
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
      data: '<p>Growth journal entry</p>',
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

    const result = transformJournal(mongoJournal, owner, mockLogger);

    expect(result).toEqual({
      id: mockUuid,
      owner: 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd',
      datetime: '2021-09-22T10:50:00.000Z',
      journalType: 'GROWTH_PROMPT',
      customPrompts: ['What area do you want to grow in?'],
      responses: ['<p>Growth journal entry</p>'],
      images: []
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });

  it('should transform a morning mindset journal with photos correctly', () => {
    const mockUuid = new TextEncoder().encode(
      'a6a38695-4847-48a2-846a-de6ef7ca8618'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const mongoJournal: MongoJournal = {
      _id: new ObjectId('677e08095bffda184a022c6b'),
      encrypted: false,
      linked: false,
      masterLink: false,
      category: '1',
      createTimestamp: 1736312841744, // 2025-01-08T05:07:21.744Z
      data: '[{"answer":"<p>Answer Prompt 1</p>","question":"One thing I can get excited about today is ..."},{"answer":"<p>Answer Prompt 2</p>","question":"If one word could describe the kind of person I want to be today, then that word is ... and I chose it because ..."},{"answer":"<p>Answer Prompt 3</p>","question":"Someone who needs me on my A-game today is ..."},{"answer":"<p>Answer Prompt 4</p>","question":"A situation that might stress me out or trip me up today could be ... and the way my best self would deal with that is..."},{"answer":"<p>Answer Prompt 5</p>","question":"Someone I could surprise with a note, gift, or sign of appreciation is ..."},{"answer":"<p>Answer Prompt 6</p>","question":"One action I could take today to demonstrate excellence or real value is ..."},{"answer":"<p>Answer Prompt 7</p>","question":"One thing I could do today that is a little outside of my comfort zone is ...(try, ask for, express something,take a big step, etc)..."},{"answer":"<p>Answer Prompt 8</p>","question":"If I was a high performance coach looking at my life from a high level, I would tell myself to remember that ..."},{"answer":"<p>Answer Prompt 9</p>","question":"The big projects I have to keep in mind that I want to take on, even if I can’t act toward them today, are ..."},{"answer":"<p>Answer Prompt 10</p>","question":"I would know that today was a great success if at the end of the day I did, said, or felt ..."}]',
      photosIds: {
        'rc-upload-1736312783730-6':
          'teamwork_5e136272eb51436589e1edc5f00f5f1b.jpg'
      },
      prompt: {
        category: 'Morning mindset',
        text: ''
      },
      updateTimestamp: 1736312842282,
      uuid: '83e3859c-107a-4778-8cd5-6e32ebd7590d'
    };

    const owner = '83e3859c-107a-4778-8cd5-6e32ebd7590d';
    const result = transformJournal(mongoJournal, owner, mockLogger);

    expect(result).toEqual({
      id: mockUuid,
      owner: '83e3859c-107a-4778-8cd5-6e32ebd7590d',
      datetime: '2025-01-08T05:07:21.744Z',
      journalType: 'MORNING_MINDSET',
      customPrompts: [],
      responses: [
        '<p>Answer Prompt 1</p>',
        '<p>Answer Prompt 2</p>',
        '<p>Answer Prompt 3</p>',
        '<p>Answer Prompt 4</p>',
        '<p>Answer Prompt 5</p>',
        '<p>Answer Prompt 6</p>',
        '<p>Answer Prompt 7</p>',
        '<p>Answer Prompt 8</p>',
        '<p>Answer Prompt 9</p>',
        '<p>Answer Prompt 10</p>'
      ],
      images: []
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });

  it('should handle improperly escaped quotes', () => {
    const mockUuid = new TextEncoder().encode(
      'a6a38695-4847-48a2-846a-de6ef7ca8618'
    );
    mockedUuidV5.mockReturnValue(mockUuid);

    const mongoJournal: MongoJournal = {
      _id: new ObjectId('677e08095bffda184a022c6b'),
      encrypted: false,
      linked: false,
      masterLink: false,
      category: '1',
      createTimestamp: 1736312841744, // 2025-01-08T05:07:21.744Z
      data: '[{"answer":"<p>I can get "excited", about html anything.</p>","question":"One thing I can get excited about today is ..."}]',
      photosIds: {},
      prompt: {
        category: 'Morning mindset',
        text: ''
      },
      updateTimestamp: 1736312842282,
      uuid: '83e3859c-107a-4778-8cd5-6e32ebd7590d'
    };

    const owner = '83e3859c-107a-4778-8cd5-6e32ebd7590d';
    const result = transformJournal(mongoJournal, owner, mockLogger);

    expect(result).toEqual({
      id: mockUuid,
      owner: '83e3859c-107a-4778-8cd5-6e32ebd7590d',
      datetime: '2025-01-08T05:07:21.744Z',
      journalType: 'MORNING_MINDSET',
      customPrompts: [],
      responses: ['<p>I can get "excited", about html anything.</p>'],
      images: []
    });

    expect(mockedUuidV5).toHaveBeenCalledTimes(1);
  });
});
