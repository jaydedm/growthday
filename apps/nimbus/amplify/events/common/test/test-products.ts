export const BODI_MASTERY = {
  billingInterval: 'MONTH',
  businessUnit: 'BODI',
  id: 'product-dynamo-id',
  entitlements: [
    {
      identifier: '01_MASTERY',
      revenueCatEntitlementId: ''
    }
  ],
  name: 'BODi Mastery monthly',
  priceId: null,
  productCategory: 'CORE_APP_SUBSCRIPTION',
  productId: 'MDUSGDAYALL301',
  productNamespace: '01_Mastery',
  store: 'BODI'
};

export const STRIPE_MASTERY = {
  billingInterval: 'MONTH',
  businessUnit: 'GD',
  id: 'product-dynamo-id',
  entitlements: [
    {
      identifier: '01_MASTERY',
      revenueCatEntitlementId: ''
    }
  ],
  name: 'GrowthDay Mastery Monthly',
  priceId: 'price_1NqK73FBHm5Si8uCWdib7qiV',
  productCategory: 'CORE_APP_SUBSCRIPTION',
  productId: 'prod_OdbFXaTjkcFwLF',
  productNamespace: '01_Mastery',
  store: 'STRIPE_GROWTHDAYINC'
};

/** 02_PRODUCTIVITY_MASTERCLASS */
export const PRODUCTIVITY_MASTERCLASS = {
  billingInterval: 'ONE_TIME',
  businessUnit: 'GD',
  id: 'product-dynamo-id',
  entitlements: [
    {
      identifier: '02_PRODUCTIVITY_MASTERCLASS',
      revenueCatEntitlementId: ''
    }
  ],
  name: 'Productivity Masterclass',
  priceId: 'price_1LS5D3FBHm5Si8uCw1IkjxIO',
  productCategory: 'COURSES',
  productId: 'prod_M6bMCrzBWvDyvj',
  productNamespace: '02_ProductivityMasterclass',
  store: 'STRIPE_GROWTHDAYINC'
};
