import { Offering } from '@/entitlements/types';
import { Nullable } from '@/types';
import { Trans } from '@lingui/macro';
import { OfferingMain, OfferingMainProps } from './offerings/offering-main';
import { OfferingOrderBump } from './offerings/offering-order-bump';
import Typography from '@mui/material/Typography';

export type CampaignStep2Props = OfferingMainProps & {
  orderBump: Nullable<Offering>;
  setIsOrderBumpSelected: (selected: boolean) => void;
};

export function CampaignStep2({
  orderBump,
  setIsOrderBumpSelected,
  ...props
}: CampaignStep2Props) {
  const title = props.isFree ? (
    <Trans id="campaign.offering.freeAccess">Get Free Access</Trans>
  ) : (
    <Trans id="campaign.offering.confirmOrder">Confirm your order</Trans>
  );

  return (
    <>
      <Typography variant="h6" textAlign="center">
        {title}
      </Typography>
      <OfferingMain {...props}>
        {orderBump && (
          <OfferingOrderBump
            offering={orderBump}
            onSelect={setIsOrderBumpSelected}
          />
        )}
      </OfferingMain>
    </>
  );
}
