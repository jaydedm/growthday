import { Offering } from '../api/types';

export function isMembershipCampaign(offering?: Offering | null) {
  // TODO: Find if this is membership purchase campaign, to skip or start onboarding after completing flow
  return Boolean(offering?.readableTitle?.includes('Mastery'));
}
