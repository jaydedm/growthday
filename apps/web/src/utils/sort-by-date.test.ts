import { ModelSortDirection } from '@/__generated__/API';
import { sortByDate } from './sort-by-date';

type TestSortedInput = {
  createdAt: string,
  updatedAt: string;
}

describe('sortByDate', () => {
  const items: TestSortedInput[] = [
    { createdAt: '2023-08-10T00:00:00.000Z', updatedAt: '2023-08-12T00:00:00.000Z' },
    { createdAt: '2023-08-11T00:00:00.000Z', updatedAt: '2023-08-13T00:00:00.000Z' },
    { createdAt: '2023-08-09T00:00:00.000Z', updatedAt: '2023-08-11T00:00:00.000Z' },
  ];

  it('should sort by createdAt in descending order by default', () => {
    const sortedItems = sortByDate(items);
    if (sortedItems) {
      expect(sortedItems[0].createdAt).toBe('2023-08-11T00:00:00.000Z');
      expect(sortedItems[1].createdAt).toBe('2023-08-10T00:00:00.000Z');
      expect(sortedItems[2].createdAt).toBe('2023-08-09T00:00:00.000Z');
    } else {
      fail('sortByDate returned no results');
    }
  });

  it('should sort by createdAt in ascending order', () => {
    const sortedItems = sortByDate(items, 'createdAt', ModelSortDirection.ASC);
    if (sortedItems) {
      expect(sortedItems[0].createdAt).toBe('2023-08-09T00:00:00.000Z');
      expect(sortedItems[1].createdAt).toBe('2023-08-10T00:00:00.000Z');
      expect(sortedItems[2].createdAt).toBe('2023-08-11T00:00:00.000Z');
    } else {
      fail('sortByDate returned no results');
    }
  });

  it('should sort by updatedAt in descending order', () => {
    const sortedItems = sortByDate(items, 'updatedAt', ModelSortDirection.DESC);
    if (sortedItems) {
      expect(sortedItems[0].updatedAt).toBe('2023-08-13T00:00:00.000Z');
      expect(sortedItems[1].updatedAt).toBe('2023-08-12T00:00:00.000Z');
      expect(sortedItems[2].updatedAt).toBe('2023-08-11T00:00:00.000Z');
    } else {
      fail('sortByDate returned no results');
    }
  });

  it('should sort by updatedAt in ascending order', () => {
    const sortedItems = sortByDate(items, 'updatedAt', ModelSortDirection.ASC);
    if (sortedItems) {
      expect(sortedItems[0].updatedAt).toBe('2023-08-11T00:00:00.000Z');
      expect(sortedItems[1].updatedAt).toBe('2023-08-12T00:00:00.000Z');
      expect(sortedItems[2].updatedAt).toBe('2023-08-13T00:00:00.000Z');
    } else {
      fail('sortByDate returned no results');
    }
  });

  it('should handle empty array', () => {
    const sortedItems = sortByDate([]);
    expect(sortedItems).toEqual([]);
  });

  it('should return undefined if an error occurs', () => {
    const faultyItems = [
      { createdAt: 'invalid date', updatedAt: '2023-08-12T00:00:00.000Z' },
      { createdAt: 'invalid date', updatedAt: '2023-08-13T00:00:00.000Z' },
    ];

    const result = sortByDate(faultyItems);
    expect(result).toBeUndefined();
  });
});