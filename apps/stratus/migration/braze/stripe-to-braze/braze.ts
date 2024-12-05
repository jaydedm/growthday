import { getEntitlementsWithCache } from '../../common/entitlements';
import { splitName } from '../../common/utils';
import { getMembershipStatusWithCache } from './utils/membership-status';

export async function buildBrazeAttributes(
  userDataMap: any,
  uuid: string,
  customerId: string,
  config
) {
  const userData = userDataMap.get(uuid);
  if (!userData) return {};

  const [activeEntitlements, membershipStatus] = await Promise.all([
    getEntitlementsWithCache(uuid, config),
    getMembershipStatusWithCache(uuid, customerId)
  ]);

  // Split the full name into first and last name
  const { firstName, lastName } = splitName(userData.fullName);

  return {
    external_id: uuid,
    email: userData.email,
    first_name: firstName,
    last_name: lastName,
    phone: userData.phone,
    active_entitlement_ids: activeEntitlements,
    gd_membership_status: membershipStatus,
    stripe_customer_id: customerId
  };
}
