import { StyledRadio } from './styled-radio';
import { RenderHTML } from '@/libs/editor/html';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
import { OfferingImage } from './offering-image';
import { Trans } from '@lingui/macro';
import { Button } from '@mui/material';
import Box from '@mui/material/Box';
import { Offering } from '../../api/types';

export type OfferingUpsellProps = {
  offering: Offering;
  onNext?: (selected: boolean) => void;
};

export function OfferingUpsell({ offering, onNext }: OfferingUpsellProps) {
  const [productId, setProductId] = useState(
    offering.products?.[0]?.product.id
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
      <OfferingImage image={offering.image} heading={offering.heading} />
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
      {offering.description && <RenderHTML>{offering.description}</RenderHTML>}
      <Button size="large" onClick={() => onNext?.(true)}>
        {offering.cta}
      </Button>
      <Button size="large" variant="text" onClick={() => onNext?.(false)}>
        <Trans id="campaign.offering.noThanks">No, Thanks</Trans>
      </Button>
    </Box>
  );
}
