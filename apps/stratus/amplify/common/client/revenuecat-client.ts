import axios from 'axios';
import { getSSMParameter } from '../utils/ssm-utils';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import Keyv from 'keyv';

export interface RcPaginated<T> {
  items: T[];
  next_page: string | null;
}

interface RcEntitlement {
  id: string;
  lookup_key: string;
  display_name: string;
}

interface RcActiveEntitlement {
  entitlement_id: string;
  expires_at: string;
}

/**
 * Enum representing subscription `auto-renewal-status` on RevenueCat v2 API.
 *
 * Note: All possible values are listed here, however only `WILL_RENEW` and
 * WILL_NOT_RENEW are used.
 */
// noinspection JSUnusedGlobalSymbols
export enum RcAutoRenewalStatus {
  // active, set to automatically renew
  WILL_RENEW = 'will_renew',
  // active, set to expire at the end of period
  WILL_NOT_RENEW = 'will_not_renew',
  // active, set to change product at the end of period
  WILL_CHANGE_PRODUCT = 'will_change_product',
  // active, set to pause at the end of period
  WILL_PAUSE = 'will_pause',
  // active, set to expire unless the customer consents to the price increase
  REQUIRES_PRICE_INCREASE_CONSENT = 'requires_price_increase_consent',
  // active, user has been charged for the upcoming renewal
  HAS_ALREADY_RENEWED = 'has_already_renewed'
}

/**
 * Enum representing subscription `status` on RevenueCat v2 API.
 */
export enum RcSubscriptionStatus {
  // active, free trial period
  TRIALING = 'trialing',
  // active, in a paid period
  ACTIVE = 'active',
  // expired, no longer active
  EXPIRED = 'expired',
  // grace_period, past its regular expiry date
  IN_GRACE_PERIOD = 'in_grace_period',
  // grace_period, billing issues
  IN_BILLING_RETRY = 'in_billing_retry',
  // available on Google Play
  PAUSED = 'paused',
  // unknown state
  UNKNOWN = 'unknown',
  // incomplete state
  INCOMPLETE = 'incomplete'
}

/**
 * Enum representing subscription `store` on RevenueCat v2 API.
 */
// noinspection JSUnusedGlobalSymbols
export enum RcStore {
  AMAZON = 'amazon',
  APP_STORE = 'app_store',
  MAC_APP_STORE = 'mac_app_store',
  PLAY_STORE = 'play_store',
  PROMOTIONAL = 'promotional',
  STRIPE = 'stripe',
  RC_BILLING = 'rc_billing'
}

export interface RcSubscription {
  auto_renewal_status?: RcAutoRenewalStatus;
  current_period_ends_at: number;
  current_period_starts_at: number;
  customer_id: string;
  entitlements: RcPaginated<RcEntitlement>;
  ownership?: string;
  product_id: string;
  pending_changes?: string;
  pending_payment?: string;
  status: RcSubscriptionStatus;
  store: RcStore;
}

interface RcParams {
  host: string;
  apiKey: string;
  projectId: string;
}

interface RcCustomer {
  activeEntitlementIds: string[];
  subscriptions: RcSubscription[];
}

const logger = new Logger({
  serviceName: 'RevenueCatClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

const ONE_MINUTE = 60 * 1000;
const CACHE_ENTITLEMENTS = 'entitlements';

const cache = new Keyv<Record<string, string>>({ ttl: ONE_MINUTE });

/**
 * Retrieves the customer "full-picture" from RevenueCat.
 * Note: all RC v2 endpoints are paginated
 */
export async function getRcCustomer(userId: string): Promise<RcCustomer> {
  const rcParams = await getRcParams();

  const [activeEntitlements, subscriptions, allEntitlements] =
    await Promise.all([
      fetchAll<RcActiveEntitlement>(
        `customers/${userId}/active_entitlements`,
        rcParams
      ),
      fetchAll<RcSubscription>(`customers/${userId}/subscriptions`, rcParams),
      getAllEntitlements()
    ]);

  return {
    activeEntitlementIds: activeEntitlements
      .map((it) => allEntitlements[it.entitlement_id])
      .filter((it) => it),
    subscriptions
  };
}

/**
 * Retrieves customer subscriptions from RevenueCat.
 * Note: all RC v2 endpoints are paginated
 */
export async function getRcSubscriptions(
  userId: string,
  rcParams: RcParams
): Promise<RcSubscription[]> {
  return await fetchAll<RcSubscription>(
    `customers/${userId}/subscriptions`,
    rcParams
  );
}

/**
 * Retrieves active entitlements from RevenueCat.
 * Note: all RC v2 endpoints are paginated
 */
export async function getActiveEntitlements(userId: string): Promise<string[]> {
  const rcParams = await getRcParams();

  const [activeEntitlements, allEntitlements] = await Promise.all([
    fetchAll<RcActiveEntitlement>(
      `customers/${userId}/active_entitlements`,
      rcParams
    ),
    getAllEntitlements()
  ]);

  return activeEntitlements
    .map((it) => allEntitlements[it.entitlement_id])
    .filter((it) => it);
}

/**
 * Retrieves all entitlements from RevenueCat and cache for 1 min.
 * Unfortunately, RC v2 API returns internal IDs on customer API,
 * and we need to map internal IDs to our representation.
 */
export async function getAllEntitlements(): Promise<Record<string, string>> {
  const entitlements = await cache.get(CACHE_ENTITLEMENTS);

  if (entitlements && Object.keys(entitlements).length > 0) {
    logger.info('Using cached entitlements');
    return entitlements;
  }

  const rcParams = await getRcParams();
  // Increasing limit to 50, default is 20.
  // Currently, we have around 23 entitlements
  const response: RcEntitlement[] = await fetchAll(
    `entitlements?limit=50`,
    rcParams,
    (it) => {
      return {
        lookup_key: it.lookup_key
      };
    }
  );
  const newEntitlements = response.reduce(
    (acc, item) => {
      acc[item.id] = item.lookup_key;
      return acc;
    },
    {} as Record<string, string>
  );

  await cache.set(CACHE_ENTITLEMENTS, newEntitlements);
  return newEntitlements;
}

async function fetchAll<T>(
  url: string,
  rcParams: RcParams,
  logMapFn: (it: T) => any = (it: T): T => it
): Promise<T[]> {
  const allItems: T[] = [];
  let nextPageUrl: string | null =
    `${rcParams.host}/v2/projects/${rcParams.projectId}/${url}`;

  try {
    while (nextPageUrl) {
      logger.info(`GET ${nextPageUrl}`);

      const response = await axios.get<RcPaginated<T>>(nextPageUrl, {
        headers: {
          Authorization: `Bearer ${rcParams.apiKey}`
        }
      });

      const { items, next_page } = response.data;
      allItems.push(...items);
      nextPageUrl = next_page;
    }

    logger.info(`Fetched ${allItems.length} items for path /${url}`, {
      items: JSON.stringify(
        allItems.map((it) => logMapFn(it)),
        null,
        2
      )
    });
    return allItems;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        logger.info(`Not found ${url}`);
        return [];
      }
    }

    logger.error(
      `Error while fetching from ${nextPageUrl} ${error.message}`,
      error
    );
    throw error;
  }
}

async function getRcParams(): Promise<RcParams> {
  return {
    host: await getSSMParameter(`/shared/revenuecat/host`),
    apiKey: await getSSMParameter(`/shared/revenuecat/v2-api-key-read`),
    projectId: await getSSMParameter(`/shared/revenuecat/project-id`)
  };
}
