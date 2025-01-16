import { ObjectId } from 'mongodb';
import { v5 as uuidV5 } from 'uuid';
import { transformUserNoteToNote, UserNote } from './note';

jest.mock('uuid', () => ({
  v5: jest.fn()
}));

const mockedUuidV5 = uuidV5 as jest.MockedFunction<typeof uuidV5>;

describe('transformUserNoteToNote', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should transform a UserNote to a Note correctly', () => {
    const userNote: UserNote = {
      _id: new ObjectId(123),
      uuid: 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd',
      entityType: 'GROWTH_GROUP',
      entityId: 'growth-group-456',
      subEntityId: 'sub-789',
      content: 'Test note content',
      pinned: true,
      notePhotos: { photo1: 'http://example.com/photo1.jpg' },
      timeCode: 300,
      textNote: true,
      createTimestamp: 1632221400000 // 2021-09-21T10:50:00.000Z
    };
    const owner = 'a6a38695-4847-48a2-846a-de6ef7ca8618';

    const result = transformUserNoteToNote(
      userNote,
      owner,
      'growth-group-456',
      false
    );

    expect(result).toEqual({
      content: 'Test note content',
      pinnedState: 'PINNED',
      parentType: 'MEETUP',
      parentId: 'growth-group-456',
      entityId: 'growth-group-456',
      createdAt: '2021-09-21T10:50:00.000Z',
      owner: 'a6a38695-4847-48a2-846a-de6ef7ca8618'
    });
  });

  it('should handle unpinned notes correctly', () => {
    const userNote: UserNote = {
      _id: new ObjectId(456),
      uuid: 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd',
      entityType: 'GROWTH_GROUP',
      entityId: 'growth-group-789',
      subEntityId: 'sub-012',
      content: 'Unpinned note',
      pinned: false,
      notePhotos: {},
      textNote: true,
      timeCode: 0,
      createTimestamp: 1632308400000 // 2021-09-22T11:00:00.000Z
    };
    const owner = 'a6a38695-4847-48a2-846a-de6ef7ca8618';

    const result = transformUserNoteToNote(
      userNote,
      owner,
      'growth-group-789',
      false
    );

    expect(result).toEqual({
      content: 'Unpinned note',
      pinnedState: 'UNPINNED',
      parentType: 'MEETUP',
      entityId: 'growth-group-789',
      parentId: 'growth-group-789',
      createdAt: '2021-09-22T11:00:00.000Z',
      owner: 'a6a38695-4847-48a2-846a-de6ef7ca8618'
    });
  });

  it('should handle unpinned notes correctly', () => {
    const userNote: UserNote = {
      _id: new ObjectId(456),
      uuid: 'a2640a0e-d7e6-49ef-902b-5ea3c8573bcd',
      entityType: 'GROWTH_GROUP',
      entityId: 'growth-group-789',
      subEntityId: 'sub-012',
      content: 'Unpinned note',
      pinned: false,
      notePhotos: {},
      textNote: true,
      timeCode: 0,
      createTimestamp: 1632308400000 // 2021-09-22T11:00:00.000Z
    };
    const owner = 'a6a38695-4847-48a2-846a-de6ef7ca8618';

    const result = transformUserNoteToNote(
      userNote,
      owner,
      'workshop-789',
      true
    );

    expect(result).toEqual({
      content: 'Unpinned note',
      pinnedState: 'UNPINNED',
      parentType: 'ENTITY',
      entityId: 'workshop-789',
      entityType: 'EVENT',
      parentId: 'workshop-789',
      createdAt: '2021-09-22T11:00:00.000Z',
      owner: 'a6a38695-4847-48a2-846a-de6ef7ca8618'
    });
  });
});
