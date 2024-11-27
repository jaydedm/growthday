import { keyBy } from './key-by';

describe('keyBy', () => {
  const users = [
    { id: 'a1', name: 'Alice', role: 'admin' },
    { id: 'b2', name: 'Bob', role: 'user' }
  ];

  it('uses id property by default', () => {
    expect(keyBy(users)).toEqual({
      a1: { id: 'a1', name: 'Alice', role: 'admin' },
      b2: { id: 'b2', name: 'Bob', role: 'user' }
    });
  });

  it('uses specified property', () => {
    expect(keyBy(users, 'name')).toEqual({
      Alice: { id: 'a1', name: 'Alice', role: 'admin' },
      Bob: { id: 'b2', name: 'Bob', role: 'user' }
    });
  });

  it('uses key function', () => {
    expect(keyBy(users, (user) => user.role)).toEqual({
      admin: { id: 'a1', name: 'Alice', role: 'admin' },
      user: { id: 'b2', name: 'Bob', role: 'user' }
    });
  });

  it('transforms values with mapFn', () => {
    expect(
      keyBy(users, 'id', (user) => ({
        ...user,
        verified: true
      }))
    ).toEqual({
      a1: { id: 'a1', name: 'Alice', role: 'admin', verified: true },
      b2: { id: 'b2', name: 'Bob', role: 'user', verified: true }
    });
  });
});
