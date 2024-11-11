import jsCookie from 'js-cookie';
import { Offering } from './api/types';

export function isFreeCampaign(offering?: Offering | null) {
  // TODO: Add more conditions to free offerings
  return Boolean(offering?.overrides?.skipCreditCard);
}

export function skipOnboarding() {
  jsCookie.set('skip-onboarding', 'true');
}
