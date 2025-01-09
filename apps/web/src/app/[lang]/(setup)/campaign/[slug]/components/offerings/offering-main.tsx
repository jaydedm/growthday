import { Product } from '@/api/payments/types';
import { isMembershipProduct } from '@/api/purchase/utils';
import { OfferingMedia } from '@/entitlements/components/offerings/offering-media';
import { RenderHTML } from '@/libs/editor/html';
import { AnalyticsProps, Nullable } from '@/types';
import LoadingButton from '@mui/lab/LoadingButton';
import { Collapse } from '@mui/material';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { Offering } from '../../api/types';
import { campaignStore } from '../../store/campaign-store';
import { CampaignForm, CampaignFormInput } from '../campaign-form';
import { StyledRadio } from '../../../../../../../components/styled-radio';

export type OfferingMainProps = AnalyticsProps & {
  email?: string;
  offering: Offering;
  isOptedIn?: boolean;
  isFree: boolean;
  children?: ReactNode;
  formId: string;
  afterSubmit?: (
    stripePaymentMethodId: string,
    offeringId: string,
    product: Product
  ) => void;
  setIsOptedIn?: (email: string) => void;
};

export function OfferingMain({
  email,
  offering,
  isOptedIn,
  isFree,
  children,
  formId,
  afterSubmit,
  setIsOptedIn,
  analyticsParentId,
  analyticsContext
}: OfferingMainProps) {
  const loading = campaignStore.useTracked.loading();
  const filteredProducts = useMemo(
    () =>
      offering?.products?.filter((offeringProduct) => offeringProduct.product),
    [offering]
  );

  const [selectedProduct, setSelectedProduct] = useState(
    filteredProducts?.[0]?.product
  );

  useEffect(() => {
    analytics.track('Element Visible', {
      element_id: 'main-offering',
      type: 'CARD',
      parent_id: analyticsParentId,
      context: {
        ...analyticsContext,
        products:
          filteredProducts?.map((item) => ({
            price_id: item.product.priceId,
            name: item.product.name,
            description: item.product.description,
            product_namespace: item.product.productNamespace,
            is_membership: isMembershipProduct(item.product)
          })) ?? []
      }
    });
  }, [offering, isFree, analyticsContext, filteredProducts, analyticsParentId]);

  const handleProductSelect = (product: Product) => {
    analytics.track('Click', {
      element_id: 'main-product-option',
      type: 'RADIO_BUTTONS',
      parent_id: analyticsParentId,
      context: {
        ...analyticsContext,
        selected_product_name: product.name,
        selected_product_description: product.description,
        selected_product_namespace: product.productNamespace,
        selected_product_price_id: product.priceId,
        selected_product_is_membership: isMembershipProduct(product)
      }
    });
    setSelectedProduct(product);
  };

  const handleClick = async () => {
    if (isOptedIn) {
      analytics.track('Click', {
        element_id: 'main-offering-submit',
        type: 'BUTTON',
        parent_id: analyticsParentId,
        context: {
          ...analyticsContext,
          selected_product_name: selectedProduct?.name,
          selected_product_description: selectedProduct?.description,
          selected_product_namespace: selectedProduct?.productNamespace,
          selected_product_price_id: selectedProduct?.priceId,
          selected_product_is_membership: isMembershipProduct(selectedProduct)
        }
      });
    }
  };

  const handleOptIn = async (data: CampaignFormInput) => {
    if (!isOptedIn) {
      analytics.track('Email Opt-In', {
        element_id: 'email-open-in-button',
        type: 'FORM',
        parent_id: analyticsParentId,
        context: {
          ...analyticsContext,
          email: data.email
        }
      });
      setIsOptedIn?.(data.email);
    }
  };

  const ctaButton = (
    <LoadingButton
      id="main-offering-submit"
      size="large"
      form={formId}
      type="submit"
      loading={loading}
      onClick={handleClick}
    >
      {offering.cta}
    </LoadingButton>
  );

  return (
    <>
      <OfferingMedia
        id={offering.id}
        image={offering.image}
        heading={offering.heading}
        media={offering.media}
      />
      <CampaignForm
        analyticsParentId={analyticsParentId}
        analyticsContext={analyticsContext}
        email={email}
        skipPaymentMethod={!isOptedIn || isFree}
        onSubmit={!isOptedIn ? handleOptIn : undefined}
        afterSubmit={(stripePaymentMethodId) =>
          afterSubmit?.(stripePaymentMethodId, offering.id, selectedProduct)
        }
        formId={formId}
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
      {isFree && ctaButton}
      {(offering.description || children) && (
        <Collapse in={isOptedIn || isFree} mountOnEnter unmountOnExit>
          {offering.description && (
            <Box
              display="flex"
              flexDirection="column"
              gap={{ xs: 1.5, sm: 2, md: 3 }}
            >
              <RenderHTML>{offering.description}</RenderHTML>
              {children}
            </Box>
          )}
        </Collapse>
      )}
      {!isFree && ctaButton}
    </>
  );
}
