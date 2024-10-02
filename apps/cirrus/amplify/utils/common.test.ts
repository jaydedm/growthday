import { chunks, joinToString } from './common';

describe('chunks function', () => {
  it('splits an array into chunks', () => {
    const input = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    const res = [...chunks(input, 3)];
    expect(res).toEqual([['a', 'b', 'c'], ['d', 'e', 'f'], ['g']]);
  });

  it('handles empty input array', () => {
    const input: any[] = [];
    const res = [...chunks(input, 2)];
    expect(res).toEqual([]);
  });

  it('handles input array smaller than chunk size', () => {
    const input = ['a', 'b'];
    const res = [...chunks(input, 5)];
    expect(res).toEqual([['a', 'b']]);
  });

  it.each([0, -1, -10])(
    'throws error for chunk size $chunkSize',
    (chunkSize: number) => {
      const input = ['a', 'b'];
      expect(() => [...chunks(input, chunkSize)]).toThrow(Error);
    }
  );
});

describe('joinToString', () => {
  it('handles input array smaller than max size', () => {
    const input = ['a', 'bcd', 'ef'];
    const maxSize = 10;
    const res = joinToString(input, maxSize, '|');
    expect(res).toEqual('a|bcd|ef');
  });

  it('handles input array larger than max size', () => {
    const input = ['a', 'b', 'c', 'd', 'e', 'f'];
    const maxSize = 3;
    const res = joinToString(input, maxSize, '|');
    expect(res).toEqual('a');
  });

  it('joins empty input array', () => {
    const input: string[] = [];
    const maxSize = 10;
    const res = joinToString(input, maxSize, '|');
    expect(res).toEqual('');
  });
});
