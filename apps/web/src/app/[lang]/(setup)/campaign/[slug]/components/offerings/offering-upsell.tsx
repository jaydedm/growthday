import { Product } from '@/api/payments/types';
import { StyledRadio } from './styled-radio';
import { RenderHTML } from '@/libs/editor/html';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
import { OfferingMedia } from '@/entitlements/components/offerings/offering-media';
import { Trans } from '@lingui/macro';
import { Button } from '@mui/material';
import Box from '@mui/material/Box';
import { OfferingGql } from '../../api/types';

export type OfferingUpsellProps = {
  offering: OfferingGql;
  onNext?: (offeringId?: string, selectedProduct?: Product) => void;
};

export function OfferingUpsell({ offering, onNext }: OfferingUpsellProps) {
  const [selectedProduct, setSelectedProduct] = useState(
    offering.products?.items?.[0]?.product
  );
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: 1.5, sm: 2, md: 3 },
        maxWidth: 560,
        marginX: 'auto',
        width: '100%',
        pb: 4
      }}
    >
      <OfferingMedia
        id={offering.id}
        image={offering.image}
        heading={offering.heading}
        media={offering.media}
      />
      {!!offering.products?.items?.length && (
        <Stack direction="column">
          {offering.products.items.map((offeringProduct) => (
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
      {offering.description && <RenderHTML>{offering.description}</RenderHTML>}
      <Button
        size="large"
        onClick={() => onNext?.(offering.id, selectedProduct)}
      >
        {offering.cta}
      </Button>
      <Button size="large" variant="text" onClick={() => onNext?.()}>
        <Trans id="campaign.offering.noThanks">No, Thanks</Trans>
      </Button>
    </Box>
  );
}
