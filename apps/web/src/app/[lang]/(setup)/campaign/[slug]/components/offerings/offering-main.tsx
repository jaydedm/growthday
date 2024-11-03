import { campaignStore } from '../../store/campaign-store';
import { Trans } from '@lingui/macro';
import LoadingButton from '@mui/lab/LoadingButton';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ReactNode } from 'react';
import { CampaignForm } from '../campaign-form';
import { OfferingFeatures } from './offering-features';
import { OfferingImage } from './offering-image';
import { Offering } from '../../api/types';

export type OfferingMainProps = {
  offering: Offering;
  isFree: boolean;
  children?: ReactNode;
  afterSubmit?: () => void;
};

const formId = 'campaign-form';

export function OfferingMain({
  offering,
  isFree,
  children,
  afterSubmit
}: OfferingMainProps) {
  const loading = campaignStore.useTracked.loading();

  const ctaButton = (
    <LoadingButton size="large" form={formId} type="submit" loading={loading}>
      {offering.cta}
    </LoadingButton>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        maxWidth: 560,
        marginX: 'auto',
        pb: 4
      }}
    >
      <Typography variant="h6" textAlign="center">
        <Trans id="campaign.offering.confirmOrder">Confirm your order</Trans>
      </Typography>
      <OfferingImage
        image={offering.image}
        description={offering.description}
      />
      <CampaignForm
        skipPaymentMethod={isFree}
        afterSubmit={afterSubmit}
        formId={formId}
      />
      {isFree && ctaButton}
      <OfferingFeatures features={offering.features} />
      {children}
      {!isFree && ctaButton}
    </Box>
  );
}
