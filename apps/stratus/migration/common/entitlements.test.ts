import { ENTITLEMENT_MAP } from './entitlements';

describe('entitlementsMap', () => {
  test.each([
    { rcId: 'entl122ff218ed', expected: '01_MASTERY' },
    { rcId: 'entl4decbc2157', expected: '01_PRO' },
    { rcId: 'entla8c5d8662a', expected: '11_AUDIOBOOKS' },
    { rcId: 'entlff5a02bb91', expected: '11_VIDEO_COURSES' }
  ])(
    'should contain correct mapping $rcId into $expected',
    async ({ rcId, expected }) => {
      expect(ENTITLEMENT_MAP.get(rcId)).toBe(expected);
    }
  );
});
