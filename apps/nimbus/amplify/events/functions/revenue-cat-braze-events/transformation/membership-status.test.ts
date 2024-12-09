import { RevenueCatEvent } from '../../../common/types/types-revenue-cat';
import { deepCopy, RC_EVENT } from '../../../common/test/test-utils';
import { getMembershipStatus } from './membership-status';

describe('getMembershipStatus', () => {
  test.each([
    { eventName: 'initial_purchase', status: 'active' },
    { eventName: 'trial_started', status: 'trial' },
    { eventName: 'trial_converted', status: 'active' },
    { eventName: 'trial_cancelled', status: 'cancelled_trial' },
    { eventName: 'renewal', status: 'active' },
    { eventName: 'cancellation', status: 'cancelled' },
    { eventName: 'uncancellation', status: 'active' },
    { eventName: 'non_subscription_purchase', status: undefined },
    { eventName: 'subscription_paused', status: 'paused' },
    { eventName: 'subscription_paused', status: 'paused' },
    { eventName: 'expiration', status: 'expired' },
    { eventName: 'product_change', status: 'active' },
    { eventName: 'promo_granted', status: undefined }
  ])('should return $status for $eventName', ({ eventName, status }) => {
    expect(getMembershipStatus(RC_EVENT, eventName)).toEqual(status);
  });

  describe.each([
    { productId: 'com.growthday.app.audiobooksupgrade.recurring' },
    { productId: 'com.growthday.app.gdcourses.recurring' }
  ])('$productId', ({ productId }) => {
    const rcEvent: RevenueCatEvent = deepCopy(RC_EVENT);
    rcEvent.properties.productId = productId;

    test.each([
      { eventName: 'initial_purchase' },
      { eventName: 'non_subscription_purchase' }
    ])('should not update status for $eventName', ({ eventName }) => {
      expect(getMembershipStatus(rcEvent, eventName)).toBeUndefined();
    });
  });
});
