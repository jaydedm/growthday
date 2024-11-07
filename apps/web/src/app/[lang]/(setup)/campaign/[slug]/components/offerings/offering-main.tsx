import Stack from '@mui/material/Stack';
import { StyledRadio } from './styled-radio';
import { RenderHTML } from '@/libs/editor/html';
import { campaignStore } from '../../store/campaign-store';
import { Trans } from '@lingui/macro';
import LoadingButton from '@mui/lab/LoadingButton';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ReactNode, useState } from 'react';
import { CampaignForm } from '../campaign-form';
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
  const [productId, setProductId] = useState(
    offering.products?.[0]?.product.id
  );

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
        gap: { xs: 1.5, sm: 2, md: 3 },
        maxWidth: 560,
        marginX: 'auto',
        pb: 4
      }}
    >
      <Typography variant="h6" textAlign="center">
        <Trans id="campaign.offering.confirmOrder">Confirm your order</Trans>
      </Typography>
      <OfferingImage image={offering.image} heading={offering.heading} />
      <CampaignForm
        skipPaymentMethod={isFree}
        afterSubmit={afterSubmit}
        formId={formId}
      />
      {offering.products.length > 1 && (
        <Stack direction="column">
          {offering.products.map((product) => (
            <StyledRadio
              checked={productId === product.product.id}
              value={product.product.id}
              onChange={(event) => setProductId(event.target.value)}
              name={offering.id}
              key={product.product.id}
              label={product.product.title}
            />
          ))}
        </Stack>
      )}
      {isFree && ctaButton}
      {offering.description && <RenderHTML>{offering.description}</RenderHTML>}
      {children}
      {!isFree && ctaButton}
    </Box>
  );
}
