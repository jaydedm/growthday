import { isVideoOrAudioProduct } from './entitlements';
import { BillingInterval, NimbusProduct } from './client/nimbus-client';
import { BrazeStore } from './types/types-braze';

describe('isVideoOrAudioProduct', () => {
  test.each([
    { entitlements: ['11_AUDIO_COURSES'], expected: true },
    { entitlements: ['11_VIDEO_COURSES'], expected: true },
    { entitlements: ['01_PRO'], expected: false },
    { entitlements: ['01_MASTERY'], expected: false }
  ])(
    'should return $expected for $entitlement',
    ({ entitlements, expected }) => {
      const product: NimbusProduct = {
        id: 'product-dynamo-id',
        billingInterval: BillingInterval.MONTH,
        businessUnit: 'GD',
        entitlements: entitlements.map((it) => {
          return {
            identifier: it,
            revenueCatEntitlementId: `${it.toLowerCase()}-id`
          };
        }),
        name: 'Product Name',
        priceId: 'price-id',
        productId: 'product-id',
        productCategory: 'APP_SUBSCRIPTION',
        productNamespace: 'product-namespace',
        store: BrazeStore.APP_STORE
      };

      expect(isVideoOrAudioProduct(product)).toBe(expected);
    }
  );
});
