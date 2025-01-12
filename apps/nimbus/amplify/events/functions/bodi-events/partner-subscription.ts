import {
  createBrazeAttributes,
  createCustomEvent,
  createPurchaseEvent
} from './braze';
import { BrazeEventName, BrazeStore } from '../../common/types/types-braze';
import {
  grantEntitlement,
  updateCustomerAttributes
} from '../../common/client/revenuecat-v1-client';
import {
  createUserSubscription,
  createUserTransaction,
  fetchProduct,
  fetchUserIdByUuid,
  fetchUserSubscription,
  NimbusProduct,
  NimbusUserSubscription,
  updateUserSubscription,
  UserSubscriptionStatus,
  UserTransactionType
} from '../../common/client/nimbus-client';
import { postBrazeUserTrack } from '../../common/client/braze-client';
import {
  PartnerEvent,
  PartnerEventType,
  PartnerSyncEvent
} from '../../common/types/types-partner';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { BodiProduct, bodiProductsMap } from './product-prices';
import { calcSubscriptionExpiryOnRenewal } from './utils';
import { fetchUserProfileFromCognitoById } from '../../common/client/cognito-client';
import { MembershipStatus } from '../../common/types/types-revenue-cat';

const logger = new Logger({
  serviceName: 'BodiEventService',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

/**
 * Process CANCEL BODi event.
 *
 * In 2.0, the CANCEL event immediately ends the subscription. In 3.0,
 * the RC promotional API is used to grant both Stripe and BODi subscriptions.
 * Since we cannot differentiate between the Stripe and BODi grants,
 * revoking the grant may inadvertently revoke the Stripe subscription,
 * which could have been purchased in parallel. Therefore, we decided not to
 * revoke the grant in RC.
 */
export async function processCancel(event: PartnerEvent): Promise<void> {
  logger.info(`Processing CANCEL event for user: ${event.userUuid}`, {
    partnerEvent: JSON.stringify(event, null, 2)
  });

  const { userSubscription, product, bodiProduct } =
    await toSubscriptionAndProduct(event.subscriptionId);

  await cancelSubscription(userSubscription, event, product);

  const userProfile = await fetchUserProfileFromCognitoById(
    userSubscription.owner
  );

  const timestamp = new Date();

  // Send events to Braze
  await postBrazeUserTrack({
    attributes: [
      createBrazeAttributes(
        event.userUuid,
        event.userProfile?.email,
        MembershipStatus.CANCELLED
      )
    ],
    events: [
      createCustomEvent(
        event.userUuid,
        userProfile?.email,
        BrazeEventName.CANCELLATION,
        product,
        bodiProduct,
        timestamp
      )
    ]
  });
}

/**
 * Process RENEW BODi event.
 * This involves:
 * - granting (extending) subscription by `subscriptionStart` + subscription period
 * - sending Braze purchase and custom events with price 0
 */
export async function processRenewal(event: PartnerEvent): Promise<void> {
  logger.info(`Processing RENEW event for user: ${event.userUuid}`, {
    partnerEvent: JSON.stringify(event, null, 2)
  });

  if (!event.subscriptionStart) {
    throw new Error('Subscription start must be set for RENEWAL');
  }

  const { userSubscription, product, bodiProduct, entitlement } =
    await toSubscriptionAndProduct(event.subscriptionId);

  const expiryDate = calcSubscriptionExpiryOnRenewal(
    userSubscription.purchaseDate,
    userSubscription.renewalDate,
    toDate(event.subscriptionStart),
    product.billingInterval
  );

  await renewSubscription(
    userSubscription,
    event,
    expiryDate,
    product,
    bodiProduct
  );

  const userProfile = await fetchUserProfileFromCognitoById(
    userSubscription.owner
  );

  // Grant entitlement in RevenueCat
  await grantEntitlement(event.userUuid, entitlement, {
    endTime: expiryDate.getTime()
  });

  const timestamp = new Date();

  // Send events to Braze
  await postBrazeUserTrack({
    attributes: [
      createBrazeAttributes(
        event.userUuid,
        event.userProfile?.email,
        MembershipStatus.ACTIVE
      )
    ],
    events: [
      createCustomEvent(
        event.userUuid,
        userProfile?.email,
        BrazeEventName.RENEWAL,
        product,
        bodiProduct,
        timestamp
      )
    ],
    purchases: [
      createPurchaseEvent(
        event.userUuid,
        userProfile?.email,
        BrazeEventName.RENEWAL,
        product,
        bodiProduct,
        timestamp
      )
    ]
  });
}

export async function processSync(event: PartnerSyncEvent): Promise<void> {
  logger.info(`Processing ${event.type} event for user: ${event.userUuid}`, {
    partnerEvent: JSON.stringify(event, null, 2)
  });

  const product = await fetchProduct(BrazeStore.BODI, event.sku);
  const bodiProduct = toBodiProduct(product);
  const entitlement = product.entitlements[0].identifier;

  if (!entitlement) {
    throw new Error(`Product ${product.productId} is missing entitlement`);
  }

  const expiryDate = toDate(event.subscriptionEnd);

  // Grant entitlement in RevenueCat
  await grantEntitlement(event.userUuid, entitlement, {
    endTime: expiryDate.getTime()
  });

  // Update RC customer attributes
  const userProfile = event.userProfile;
  if (userProfile.updateAttributesInRc) {
    await updateCustomerAttributes({
      uuid: event.userUuid,
      givenName: userProfile.firstName,
      familyName: userProfile.lastName,
      email: userProfile.email,
      phoneNumber: userProfile.phoneNumber
    });
  }

  const membershipStatus = toMembershipStatus(event);

  await createSubscriptionForSync(
    event,
    product,
    bodiProduct,
    membershipStatus === MembershipStatus.EXPIRED ? 'EXPIRED' : 'ACTIVE'
  );

  const timestamp = toTransactionDate(event);

  // Send events to Braze
  await postBrazeUserTrack({
    // We set only `gd_membership_status`
    // User attributes are set by migration script and `active_entitlements`
    // are set by RC -> Braze integration lambda
    attributes: [
      createBrazeAttributes(
        event.userUuid,
        event.userProfile.email,
        membershipStatus
      )
    ],
    events: [
      createCustomEvent(
        event.userUuid,
        userProfile.email,
        toBrazeEvent(event),
        product,
        bodiProduct,
        timestamp
      )
    ],
    purchases: [
      createPurchaseEvent(
        event.userUuid,
        userProfile?.email,
        toBrazeEvent(event),
        product,
        bodiProduct,
        timestamp
      )
    ]
  });
}

/**
 * Updates `UserSubscription` and adds a new associated `UserTransaction` for `CANCEL`.
 */
async function cancelSubscription(
  userSub: NimbusUserSubscription,
  event: PartnerEvent,
  product: NimbusProduct
): Promise<void> {
  // Update `UserSubscription` with `CANCELLED` status
  // We do not update `expiryDate`, because we can't revoke promotion immediately in RC
  await updateUserSubscription({
    id: userSub.id,
    subscriptionId: event.subscriptionId,
    status: 'CANCELLED' as UserSubscriptionStatus
  });

  const transactionDate = new Date();

  await createUserTransaction({
    owner: userSub.owner,
    type: 'CANCELLATION',
    productId: product.id,
    store: product.store,
    userSubscriptionId: userSub.id,
    transactionDate: transactionDate.toISOString()
  });
}

/**
 * Updates `UserSubscription` and adds a new associated `UserTransaction` for `RENEWAL`.
 */
async function renewSubscription(
  userSub: NimbusUserSubscription,
  event: PartnerEvent,
  expiryDate: Date,
  product: NimbusProduct,
  bodiProduct: BodiProduct
): Promise<void> {
  await updateUserSubscription({
    id: userSub.id,
    subscriptionId: event.subscriptionId,
    renewalDate: event.subscriptionStart
      ? toDate(event.subscriptionStart).toISOString()
      : null,
    expirationDate: expiryDate.toISOString(),
    status: 'ACTIVE' as UserSubscriptionStatus
  });

  if (!userSub) {
    throw new Error(`Subscription for ${event.subscriptionId} not found`);
  }

  const transactionDate = userSub.purchaseDate
    ? new Date(userSub.purchaseDate)
    : new Date();

  await createUserTransaction({
    owner: userSub.owner,
    type: 'RENEWAL',
    currency: bodiProduct.currency,
    price: bodiProduct.price,
    productId: product.id,
    store: product.store,
    userSubscriptionId: userSub.id,
    transactionDate: transactionDate.toISOString()
  });
}

/**
 * Updates `UserSubscription` and adds a new associated `UserTransaction`.
 */
async function createSubscriptionForSync(
  event: PartnerSyncEvent,
  product: NimbusProduct,
  bodiProduct: BodiProduct,
  status: UserSubscriptionStatus
): Promise<void> {
  const userId = event.userProfile.userId
    ? event.userProfile.userId
    : (await fetchUserIdByUuid(event.userUuid)).owner;

  let userSub = await fetchUserSubscription(event.subscriptionId);

  if (userSub) {
    logger.info('UserSubscription already exists, updating');

    await updateUserSubscription({
      id: userSub.id,
      purchaseDate: toDate(event.subscriptionStart).toISOString(),
      renewalDate: event.subscriptionRenewed
        ? toDate(event.subscriptionRenewed).toISOString()
        : null,
      expirationDate: toDate(event.subscriptionEnd).toISOString(),
      subscriptionId: event.subscriptionId,
      status
    });
  } else {
    logger.info('Creating UserSubscription');
    userSub = await createUserSubscription({
      owner: userId,
      productId: product.id,
      subscriptionId: event.subscriptionId,
      purchaseDate: toDate(event.subscriptionStart).toISOString(),
      renewalDate: event.subscriptionRenewed
        ? toDate(event.subscriptionRenewed).toISOString()
        : null,
      expirationDate: toDate(event.subscriptionEnd).toISOString(),
      status
    });
  }

  await createUserTransaction({
    owner: userId,
    type: toUserTransactionType(event),
    currency: bodiProduct.currency,
    price: bodiProduct.price,
    productId: product.id,
    store: product.store,
    userSubscriptionId: userSub.id,
    transactionDate: toTransactionDate(event).toISOString()
  });
}

async function toSubscriptionAndProduct(subscriptionId: string): Promise<{
  userSubscription: NimbusUserSubscription;
  product: NimbusProduct;
  bodiProduct: BodiProduct;
  entitlement: string;
}> {
  const userSubscription = await fetchUserSubscription(subscriptionId);

  if (!userSubscription) {
    throw new Error(`User subscription for ${subscriptionId} not found.`);
  }

  const product = userSubscription.product;

  const entitlement = product.entitlements[0].identifier;
  if (!entitlement) {
    throw new Error(`Product ${product.productId} is missing entitlement`);
  }

  return {
    userSubscription,
    product,
    bodiProduct: toBodiProduct(product),
    entitlement
  };
}

function toMembershipStatus(event: PartnerSyncEvent): MembershipStatus {
  const now = new Date();
  const expiryDate = toDate(event.subscriptionEnd);
  return expiryDate < now ? MembershipStatus.EXPIRED : MembershipStatus.ACTIVE;
}

function toBrazeEvent(event: PartnerSyncEvent): BrazeEventName {
  return event.type === PartnerEventType.SYNC_PURCHASE
    ? event.subscriptionRenewed
      ? BrazeEventName.RENEWAL
      : BrazeEventName.INITIAL_PURCHASE
    : BrazeEventName.RENEWAL;
}

function toUserTransactionType(event: PartnerSyncEvent): UserTransactionType {
  return event.type === PartnerEventType.SYNC_PURCHASE
    ? event.subscriptionRenewed
      ? 'RENEWAL'
      : 'INITIAL_PURCHASE'
    : 'RENEWAL';
}

function toBodiProduct(product: NimbusProduct): BodiProduct {
  const bodiProduct = bodiProductsMap.get(product.productId);

  if (!bodiProduct) {
    throw new Error(
      `BODi product with prices not found for ${product.productId}`
    );
  }

  return bodiProduct;
}

function toTransactionDate(event: PartnerSyncEvent): Date {
  return event.subscriptionRenewed
    ? toDate(event.subscriptionRenewed)
    : toDate(event.subscriptionStart);
}

/** All timestamps from BODi API input are in seconds, not millis */
function toDate(timestamp: number): Date {
  return new Date(timestamp * 1000);
}
