import { toEntityFromDbItem, toInt, toUserId } from './mapping';
import { Entity, EntityType } from '../types';
import { AttributeValue } from 'aws-lambda/trigger/dynamodb-stream';

const USER_ID = 'a4a85458-1071-70cc-3973-9ec837a7f4ac';

const dbItem = {
  id: { S: 'entity-id' },
  entityType: { S: EntityType.REPLAY },
  title: { S: 'Title' },
  tags: { L: [{ S: 'tag1' }, { S: 'tag2' }, { S: 'tag3' }] },
  createdAt: { S: '2024-04-05' },
  updatedAt: { S: '2024-04-06' },
  publishAt: { S: '2024-04-07' }
};

describe('toEntityFromDbItem', () => {
  it('creates Entity object from dbItem', () => {
    const expectedEntity: Entity = {
      id: 'entity-id',
      entityType: 'REPLAY',
      title: 'Title',
      tags: 'tag1|tag2|tag3',
      createdAt: '2024-04-05',
      updatedAt: '2024-04-06',
      publishAt: '2024-04-07'
    };

    expect(toEntityFromDbItem(dbItem)).toMatchObject(expectedEntity);
  });

  it('returns null if dbItem is undefined', () => {
    expect(toEntityFromDbItem(undefined)).toBeNull();
  });

  it('sets publishAt to null if unpublish flag is true', () => {
    const result = toEntityFromDbItem(dbItem, true);
    expect(result?.publishAt).toBeNull();
  });
});

describe('toUserId', () => {
  test.each([
    { owner: `${USER_ID}::${USER_ID}`, expected: USER_ID },
    { owner: USER_ID, expected: USER_ID },
    { owner: 'a', expected: 'a' },
    { owner: '', expected: null }
  ])('converts $owner to $expected', async ({ owner, expected }) => {
    expect(toUserId(owner)).toBe(expected);
  });
});

describe('toInt', () => {
  test.each([
    { value: '10', expected: 10 },
    { value: '10.4', expected: 10 },
    { value: undefined, expected: null },
    { value: 'abc', expected: null }
  ])('converts $value to $expected', async ({ value, expected }) => {
    const dbImage: { [key: string]: AttributeValue } = { score: { N: value } };
    expect(toInt(dbImage, 'score')).toBe(expected);
  });
});
