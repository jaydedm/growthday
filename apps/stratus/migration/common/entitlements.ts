import { entitlements } from '../braze/strapi-products/entitlement';
import axios from 'axios';

// In mem cache
const entitlementsCache = new Map<string, string[]>();

/**
 * The map of entitlements synced from Product Catalog in Airtable.
 * For more details check `strapi-products` migration script.
 */
export const ENTITLEMENT_MAP: Map<string, string> = new Map(
  Object.keys(entitlements).map((it) => [
    entitlements[it].revenueCatEntitlementId,
    entitlements[it].identifier
  ])
);

export async function getEntitlementsWithCache(
  uuid: string,
  config: { RC_V2_KEY: string }
): Promise<string[]> {
  if (entitlementsCache.has(uuid)) {
    return entitlementsCache.get(uuid) ?? [];
  }
  const data = await getActiveEntitlements(uuid, config);
  entitlementsCache.set(uuid, data);
  return data;
}

async function getActiveEntitlements(
  uuid: string,
  config: {
    RC_V2_KEY: string;
  }
): Promise<string[]> {
  try {
    const response = await axios.get(
      `https://api.revenuecat.com/v2/projects/625793d6/customers/${uuid}/active_entitlements`,
      {
        headers: {
          Authorization: `Bearer ${config.RC_V2_KEY}`
        }
      }
    );

    return response.data.items
      .map((item) => ENTITLEMENT_MAP.get(item.entitlement_id))
      .filter(Boolean);
  } catch (error: any) {
    console.error(
      `Failed to fetch active entitlements for UUID ${uuid}:`,
      error.message
    );
    return [];
  }
}
