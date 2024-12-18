import { isMembershipProduct } from '@/api/purchase/utils';
import { isFreeOffering } from '@/app/[lang]/(setup)/campaign/[slug]/utils';
import { AnalyticsProps, Nullable } from '@/types';
import { useEffect, useMemo } from 'react';
import { Product } from '@/api/payments/types';
import { StyledRadio } from '@/components/styled-radio';
import { RenderHTML } from '@/libs/editor/html';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
import { OfferingMedia } from '@/entitlements/components/offerings/offering-media';
import { Trans } from '@lingui/macro';
import { Button } from '@mui/material';
import Box from '@mui/material/Box';
import { OfferingGql } from '../../api/types';

export type OfferingUpsellProps = AnalyticsProps & {
  offering: OfferingGql;
  onNext?: (offeringId?: string, selectedProduct?: Product) => void;
};

export function OfferingUpsell({
  offering,
  onNext,
  analyticsParentId,
  analyticsContext
}: OfferingUpsellProps) {
  const filteredProducts = useMemo(
    () =>
      offering?.products?.items?.filter(
        (offeringProduct) => offeringProduct.product
      ),
    [offering]
  );

  const [selectedProduct, setSelectedProduct] = useState(
    filteredProducts?.[0]?.product
  );

  useEffect(() => {
    analytics.track('Element Visible', {
      element_id: 'upsell-offering',
      type: 'CARD',
      parent_id: analyticsParentId,
      context: {
        ...analyticsContext,
        offeringId: offering.id,
        offeringName: offering.readableTitle,
        offeringType: isFreeOffering(offering) ? 'FREE' : 'PAID',
        products:
          filteredProducts?.map((item) => ({
            priceId: item.product.priceId,
            name: item.product.name,
            description: item.product.description,
            productNamespace: item.product.productNamespace,
            isMembership: isMembershipProduct(item.product)
          })) ?? []
      }
    });
  }, [analyticsContext, analyticsParentId, filteredProducts, offering]);

  const handleProductSelect = (product: Product) => {
    analytics.track('Click', {
      element_id: 'upsell-product-option',
      type: 'RADIO_BUTTONS',
      parent_id: analyticsParentId,
      context: {
        ...analyticsContext,
        offeringId: offering.id,
        offeringName: offering.readableTitle,
        offeringType: isFreeOffering(offering) ? 'FREE' : 'PAID',
        selectedProductName: product.name,
        selectedProductDescription: product.description,
        selectedProductNamespace: product.productNamespace,
        selectedProductPriceId: product.priceId,
        selectedProductIsMembership: isMembershipProduct(product)
      }
    });
    setSelectedProduct(product);
  };

  const handleResponse = (accept: boolean) => {
    analytics.track('Click', {
      element_id: accept ? 'upsell-accept-button' : 'upsell-decline-button',
      type: 'BUTTON',
      parent_id: analyticsParentId,
      context: {
        ...analyticsContext,
        offeringId: offering.id,
        offeringName: offering.readableTitle,
        offeringType: isFreeOffering(offering) ? 'FREE' : 'PAID',
        response: accept ? 'ACCEPTED' : 'DECLINED',
        selectedProductName: selectedProduct?.name,
        selectedProductDescription: selectedProduct?.description,
        selectedProductNamespace: selectedProduct?.productNamespace,
        selectedProductPriceId: selectedProduct?.priceId,
        selectedProductIsMembership: isMembershipProduct(selectedProduct)
      }
    });

    if (accept) {
      onNext?.(offering.id, selectedProduct);
    } else {
      onNext?.();
    }
  };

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
      {filteredProducts.length > 1 && (
        <Stack direction="column">
          {filteredProducts.map((offeringProduct) => (
            <StyledRadio
              checked={selectedProduct?.id === offeringProduct.product.id}
              value={offeringProduct.product.id}
              onChange={() => handleProductSelect(offeringProduct.product)}
              name={offering.id}
              key={offeringProduct.product.id}
              label={offeringProduct.product.name}
            />
          ))}
        </Stack>
      )}
      {offering.description && <RenderHTML>{offering.description}</RenderHTML>}
      <Button size="large" onClick={() => handleResponse(true)}>
        {offering.cta}
      </Button>
      <Button size="large" variant="text" onClick={() => handleResponse(false)}>
        <Trans id="campaign.offering.noThanks">No, Thanks</Trans>
      </Button>
    </Box>
  );
}
