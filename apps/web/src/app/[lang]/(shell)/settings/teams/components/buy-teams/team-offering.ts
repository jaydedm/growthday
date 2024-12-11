import { TeamOffering } from '../../api/read/query-options';

export function getTeamStripePriceId(offering: TeamOffering) {
  return offering.products?.at(0)?.product?.priceId || '';
}
