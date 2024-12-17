export interface AppleConfig {
  APP_ID: string;
  APPLE_ISSUER_ID: string;
  APPLE_KEY_ID: string;
  APPLE_BUNDLE_ID: string;
  APPLE_CERT_PATH: string;
  RC_HOST: string;
  RC_V2_KEY: string;
  RC_PROJECT_ID: '625793d6';
  BRAZE_API_KEY: string;
  BRAZE_API_ENDPOINT: string;
  BRAZE_APPLE_APP_ID: string;
}

export interface AppleUser {
  uuid: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  transactionId: string;
}

export interface ProcessedTransaction {
  uuid: string;
  transactionId: string;
  processedAt: string;
}

export interface AppleTransaction {
  transactionId: string;
  originalTransactionId: string;
  webOrderLineItemId: string;
  bundleId: string;
  productId: string;
  subscriptionGroupIdentifier: string;
  purchaseDate: number;
  originalPurchaseDate: number;
  expiresDate: number;
  quantity: number;
  type: string;
  inAppOwnershipType: string;
  signedDate: number;
  offerType: number;
  revocationReason?: number | undefined | null;
  revocationDate?: number | undefined | null;
  environment: string;
  transactionReason: string;
  storefront: string;
  storefrontId: string;
  price: number;
  currency: string;
  offerDiscountType: string;
}
