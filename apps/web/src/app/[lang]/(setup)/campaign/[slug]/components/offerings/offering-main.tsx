import { Product } from '@/api/payments/types';
import useStableCallback from '@/hooks/use-stable-callback';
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
import { OfferingMedia } from '@/entitlements/components/offerings/offering-media';
import { Offering } from '../../api/types';

export type OfferingMainProps = {
  offering: Offering;
  isFree: boolean;
  children?: ReactNode;
  afterSubmit?: (offeringId: string, product: Product) => void;
};

const formId = 'campaign-form';

export function OfferingMain({
  offering,
  isFree,
  children,
  afterSubmit
}: OfferingMainProps) {
  const loading = campaignStore.useTracked.loading();
  const [selectedProduct, setSelectedProduct] = useState(
    offering.products?.[0]?.product
  );

  const ctaButton = (
    <LoadingButton size="large" form={formId} type="submit" loading={loading}>
      {offering.cta}
    </LoadingButton>
  );

  const handleAfterSubmit = useStableCallback(() =>
    afterSubmit?.(offering.id, selectedProduct)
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
      <OfferingMedia
        id={offering.id}
        image={offering.image}
        heading={offering.heading}
        media={offering.media}
      />
      <CampaignForm
        skipPaymentMethod={isFree}
        afterSubmit={handleAfterSubmit}
        formId={formId}
      />
      {offering.products.length > 1 && (
        <Stack direction="column">
          {offering.products.map((offeringProduct) => (
            <StyledRadio
              checked={selectedProduct?.id === offeringProduct.product.id}
              value={offeringProduct.product.id}
              onChange={() => setSelectedProduct(offeringProduct.product)}
              name={offering.id}
              key={offeringProduct.product.id}
              label={offeringProduct.product.title}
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
