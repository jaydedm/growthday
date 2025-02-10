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
import { useSwiper, useSwiperSlide } from 'swiper/react';
import { OfferingGql } from '../../api/types';

export type OfferingUpsellProps = AnalyticsProps & {
  offering: OfferingGql;
  onNext?: (selectedProduct?: Product) => void;
  disabled?: boolean;
};

export function OfferingUpsell({
  offering,
  onNext,
  analyticsParentId,
  analyticsContext = {},
  disabled
}: OfferingUpsellProps) {
  const swiper = useSwiper();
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
    analytics.track(
      'Element Visible',
      {
        element_id: 'upsell-offering',
        type: 'CARD',
        parent_id: analyticsParentId,
        campaign_id: analyticsContext.campaign_id,
        offering_id: offering.id,
        email: analyticsContext.email,
        context: {
          ...analyticsContext,
          offering_id: offering.id,
          offering_name: offering.readableTitle,
          offering_type: isFreeOffering(offering) ? 'FREE' : 'PAID',
          products:
            filteredProducts?.map((item) => ({
              price_id: item.product.priceId,
              name: item.product.name,
              description: item.product.description,
              product_namespace: item.product.productNamespace,
              is_membership: isMembershipProduct(item.product)
            })) ?? []
        }
      },
      analyticsContext.campaign_data
    );
  }, [analyticsContext, analyticsParentId, filteredProducts, offering]);

  const handleProductSelect = (product: Product) => {
    analytics.track(
      'Click',
      {
        element_id: 'upsell-product-option',
        type: 'RADIO_BUTTONS',
        parent_id: analyticsParentId,
        campaign_id: analyticsContext.campaign_id,
        offering_id: offering.id,
        email: analyticsContext.email,
        context: {
          ...analyticsContext,
          offering_id: offering.id,
          offering_name: offering.readableTitle,
          offering_type: isFreeOffering(offering) ? 'FREE' : 'PAID',
          selected_product_name: product.name,
          selected_product_description: product.description,
          selected_product_namespace: product.productNamespace,
          selected_product_price_id: product.priceId,
          selected_product_is_membership: isMembershipProduct(product)
        }
      },
      analyticsContext.campaign_data
    );
    setSelectedProduct(product);
  };

  const handleResponse = (accept: boolean) => {
    const trackingData = {
      element_id: accept ? 'upsell-accept-button' : 'upsell-decline-button',
      type: 'BUTTON',
      parent_id: analyticsParentId,
      campaign_id: analyticsContext.campaign_id,
      offering_id: offering.id,
      content_name: offering.readableTitle,
      slide_index: swiper.activeIndex,
      email: analyticsContext.email,
      context: {
        ...analyticsContext,
        offering_id: offering.id,
        offering_name: offering.readableTitle,
        offering_type: isFreeOffering(offering) ? 'FREE' : 'PAID',
        response: accept ? 'ACCEPTED' : 'DECLINED',
        selected_product_name: selectedProduct?.name,
        selected_product_description: selectedProduct?.description,
        selected_product_namespace: selectedProduct?.productNamespace,
        selected_product_price_id: selectedProduct?.priceId,
        selected_product_is_membership: isMembershipProduct(selectedProduct)
      }
    };

    analytics.track('Click', trackingData, analyticsContext.campaign_data);

    if (accept) {
      analytics.track(
        'Upsell Accept',
        trackingData,
        analyticsContext.campaign_data
      );
      onNext?.(selectedProduct);
    } else {
      analytics.track(
        'Upsell Decline',
        trackingData,
        analyticsContext.campaign_data
      );
      onNext?.();
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: 1, sm: 2 },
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
      <Button
        disabled={disabled}
        size="large"
        onClick={() => handleResponse(true)}
      >
        {offering.cta}
      </Button>
      <Button
        disabled={disabled}
        size="large"
        variant="text"
        onClick={() => handleResponse(false)}
      >
        <Trans id="campaign.offering.noThanks">No, Thanks</Trans>
      </Button>
    </Box>
  );
}
