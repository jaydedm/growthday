import { updateUserProfile } from '../../common/mutations/update-user-profile';
import { addUserBadges } from './user-profile';
import { RevenueCatEvent } from '../../common/types/types-revenue-cat';
import { BrazeTrackEvent } from '../../common/types/types-braze';
import { getUserIdsByUserUuid } from '../../common/queries/get-user-id';

jest.mock('../../common/mutations/update-user-profile', () => {
  return {
    updateUserProfile: jest.fn()
  };
});

jest.mock('../../common/queries/get-user-id', () => {
  return {
    getUserIdsByUserUuid: jest.fn().mockResolvedValue(['user-id'])
  };
});

jest.mock('../../common/queries/get-user-profile', () => {
  return {
    getUserProfile: jest.fn().mockResolvedValue({
      owner: 'user-id',
      badges: {
        chpc: false,
        growthday: true,
        ultra: null
      }
    })
  };
});

describe('addUserBadges', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test.each([
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      entitlements: ['03_CHPC_ACTIVE'],
      expectedChpc: true,
      expectedUltra: false
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      entitlements: ['03_CHPC_ACTIVE', '06_ULTRA'],
      expectedChpc: true,
      expectedUltra: true
    },
    {
      rcEventType: 'EXPIRATION',
      entitlements: ['03_CHPC_ACTIVE', '06_ULTRA'],
      expectedChpc: true,
      expectedUltra: true
    },
    {
      rcEventType: 'EXPIRATION',
      entitlements: [],
      expectedChpc: false,
      expectedUltra: false
    }
  ])(
    'should set badges for $rcEventType chpc:$expectedChpc ultra:$expectedUltra',
    async ({ rcEventType, entitlements, expectedChpc, expectedUltra }) => {
      const event: RevenueCatEvent = mockRevenueCatEvent(rcEventType, [
        '03_CHPC_ACTIVE'
      ]);

      const brazeTrackEvents = [mockBrazeTrackEvent(entitlements)];

      await addUserBadges(event, brazeTrackEvents);

      expect(updateUserProfile).toHaveBeenCalledWith({
        owner: 'user-id',
        badges: {
          chpc: expectedChpc,
          growthday: true,
          ultra: expectedUltra
        }
      });
    }
  );

  it('should update badges for all users linked to user UUID', async () => {
    (
      getUserIdsByUserUuid as jest.MockedFunction<typeof getUserIdsByUserUuid>
    ).mockResolvedValue(['user-id-01', 'user-id-02']);

    const event: RevenueCatEvent = mockRevenueCatEvent(
      'NON_RENEWING_PURCHASE',
      ['03_CHPC_ACTIVE']
    );

    const brazeTrackEvents = [mockBrazeTrackEvent(['03_CHPC_ACTIVE'])];

    await addUserBadges(event, brazeTrackEvents);

    expect(updateUserProfile).toHaveBeenCalledWith({
      owner: 'user-id-01',
      badges: { chpc: true, growthday: true, ultra: false }
    });
    expect(updateUserProfile).toHaveBeenCalledWith({
      owner: 'user-id-02',
      badges: { chpc: true, growthday: true, ultra: false }
    });
  });

  test.each([
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      entitlementIds: ['03_CHPC_ACTIVE'],
      store: 'APP_STORE',
      title: 'not a PROMOTIONAL store'
    },
    {
      rcEventType: 'EXPIRATION',
      entitlementIds: ['03_CHPC_ACTIVE'],
      store: 'APP_STORE',
      title: 'active CHCP but not a PROMOTIONAL store'
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      entitlementIds: ['MASTERY'],
      store: 'PROMOTIONAL',
      title: 'no active CHPC or ULTRA entitlement'
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      entitlementIds: [],
      store: 'PROMOTIONAL',
      title: 'no active entitlement'
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      entitlementIds: null,
      store: 'PROMOTIONAL',
      title: 'the list of active entitlements is null'
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      entitlementIds: ['03_CHPC_NEW'],
      store: 'PROMOTIONAL',
      title: 'active CHPC entitlement is 03_CHPC_NEW'
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      entitlementIds: ['03_CHPC_CHARGE'],
      store: 'PROMOTIONAL',
      title: 'active CHPC entitlement is 03_CHPC_CHARGE'
    }
  ])(
    'should not set badges $title',
    async ({ rcEventType, entitlementIds, store }) => {
      const event: RevenueCatEvent = mockRevenueCatEvent(
        rcEventType,
        entitlementIds,
        store
      );

      const brazeTrackEvents = [
        mockBrazeTrackEvent(['03_CHPC_ACTIVE', '06_ULTRA'])
      ];

      await addUserBadges(event, brazeTrackEvents);

      expect(updateUserProfile).not.toHaveBeenCalled();
    }
  );
});

function mockRevenueCatEvent(
  event: string,
  entitlementIds: string[] | null,
  store: string = 'PROMOTIONAL'
): RevenueCatEvent {
  return {
    event,
    messageId: 'message-id',
    originalTimestamp: '',
    properties: {
      aliases: [],
      appId: 'app-id',
      appUserId: 'user-uuid',
      entitlementIds,
      id: '',
      store
    },
    receivedAt: '2025-01-01T00:00:00.000Z',
    sentAt: '2025-01-01T00:00:00.000Z',
    timestamp: '2025-01-01T00:00:00.000Z',
    type: 'track',
    userId: 'user-uuid'
  };
}

function mockBrazeTrackEvent(entitlementIds: string[]): BrazeTrackEvent {
  return {
    attributes: {
      external_id: 'user-uuid',
      active_entitlement_ids: entitlementIds
    },
    event: null,
    purchase: null
  };
}
