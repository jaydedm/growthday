import { handler } from './handler';

describe('handler', () => {
  it('should return empty greeting', async () => {
    const result = await handler('event');
    expect(result).toEqual('');
  });
});
