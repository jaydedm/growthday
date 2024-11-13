import axios from 'axios';
import { getSSMParameter } from '../utils';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import Keyv from 'keyv';

interface Paginated<T> {
  items: T[];
  next_page: string | null;
}

interface Entitlement {
  id: string;
  lookup_key: string;
  display_name: string;
}

interface ActiveEntitlement {
  entitlement_id: string;
  expires_at: string;
}

interface RcParams {
  host: string;
  apiKey: string;
  projectId: string;
}

interface RcCustomer {
  activeEntitlementIds: string[];
}

const logger = new Logger({
  serviceName: 'RevenueCatClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

const THIRTY_SECONDS = 60 * 1000;
const CACHE_ENTITLEMENTS = 'entitlements';

const cache = new Keyv<Record<string, string>>({ ttl: THIRTY_SECONDS });

/**
 * Retrieves the customer "full-picture" from RevenueCat.
 *
 * Currently, we retrieve active entitlements only. We might need to include
 * subscription info as well.
 *
 * Note: all RC v2 endpoints are paginated
 */
export async function getRcCustomer(userId: string): Promise<RcCustomer> {
  const rcParams = await getRcParams();

  const activeEntitlements: ActiveEntitlement[] = await fetchAll(
    `customers/${userId}/active_entitlements`,
    rcParams
  );

  const allEntitlements = await getAllEntitlements();

  //If needed we might add additional call to retrieve subscriptions
  return {
    activeEntitlementIds: activeEntitlements
      .map((it) => allEntitlements[it.entitlement_id])
      .filter((it) => it)
  };
}

/**
 * Retrieves all entitlements from RevenueCat and cache for 1 min.
 * Unfortunately, RC v2 API returns internal IDs on customer API,
 * and we need to map internal IDs to our representation.
 */
export async function getAllEntitlements(): Promise<Record<string, string>> {
  const entitlements = await cache.get(CACHE_ENTITLEMENTS);

  if (entitlements && Object.keys(entitlements).length > 0) {
    return entitlements;
  }

  const rcParams = await getRcParams();
  const response: Entitlement[] = await fetchAll(`entitlements`, rcParams);

  const newEntitlements = response.reduce(
    (acc, item) => {
      acc[item.id] = item.display_name;
      return acc;
    },
    {} as Record<string, string>
  );

  await cache.set(CACHE_ENTITLEMENTS, newEntitlements);
  return newEntitlements;
}

async function fetchAll<T>(url: string, rcParams: RcParams): Promise<T[]> {
  const allItems: T[] = [];
  let nextPageUrl: string | null =
    `${rcParams.host}/v2/projects/${rcParams.projectId}/${url}`;

  try {
    while (nextPageUrl) {
      logger.info(`GET ${nextPageUrl}`);

      const response = await axios.get<Paginated<T>>(nextPageUrl, {
        headers: {
          Authorization: `Bearer ${rcParams.apiKey}`
        }
      });

      const { items, next_page } = response.data;
      allItems.push(...items);
      nextPageUrl = next_page;
    }

    logger.info('Fetched all items', { items: allItems });
    return allItems;
  } catch (error: any) {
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
