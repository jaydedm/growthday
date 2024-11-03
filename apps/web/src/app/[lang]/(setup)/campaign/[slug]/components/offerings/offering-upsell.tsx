import { OfferingImage } from './offering-image';
import { Trans } from '@lingui/macro';
import { Button } from '@mui/material';
import Box from '@mui/material/Box';
import { OfferingFeatures } from './offering-features';
import { Offering } from '../../api/types';

export type OfferingUpsellProps = {
  offering: Offering;
  onNext?: (selected: boolean) => void;
};

export function OfferingUpsell({ offering, onNext }: OfferingUpsellProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        maxWidth: 560,
        marginX: 'auto',
        width: '100%',
        pb: 4
      }}
    >
      <OfferingImage
        image={offering.image}
        description={offering.description}
      />
      <OfferingFeatures features={offering.features} />
      <Button size="large" onClick={() => onNext?.(true)}>
        {offering.cta}
      </Button>
      <Button size="large" variant="text" onClick={() => onNext?.(false)}>
        <Trans id="campaign.offering.noThanks">No, Thanks</Trans>
      </Button>
    </Box>
  );
}
