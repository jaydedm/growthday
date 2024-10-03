import {flattenKeywords} from './flatten-keywords';

describe('flattenKeywords', () => {
  it('flattens keyword groups', () => {
    const keywordGroups = [
      {
        id: 1,
        name: 'group-with-various-casing',
        keywords: ['keyword-a', 'keyword-b', 'keyword-c']
      },
      {
        id: 2,
        name: 'group-with-duplicates',
        keywords: ['keyword-A', 'KEYWORD-b', 'KEYWORD-d EF']
      },
      {
        id: 3,
        name: 'group-empty',
        keywords: []
      },
      {
        id: 4,
        name: 'group-null',
        keywords: null
      }
    ];

    expect(flattenKeywords(keywordGroups)).toEqual([
      'keyword-a',
      'keyword-b',
      'keyword-c',
      'keyword-d ef'
    ]);
  });

  it('flattens empty array', () => {
    expect(flattenKeywords([])).toEqual([]);
  });

  it('flattens null keyword groups', () => {
    expect(flattenKeywords(null)).toEqual([]);
  });
});
