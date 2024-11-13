import axios from 'axios';
import { getSSMParameter } from '../utils';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';

interface Paginated<T> {
  items: T[];
  next_page: string | null;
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

  //If needed we might add additional call to retrieve subscriptions
  return {
    activeEntitlementIds: activeEntitlements.map((it) => it.entitlement_id)
  };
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
