import { Product } from '@/api/payments/types';
import { OfferingMedia } from '@/entitlements/components/offerings/offering-media';
import { RenderHTML } from '@/libs/editor/html';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import Stack from '@mui/material/Stack';
import { ReactNode, useEffect, useState } from 'react';
import { Offering } from '../../api/types';
import { campaignStore } from '../../store/campaign-store';
import { CampaignForm } from '../campaign-form';
import { StyledRadio } from './styled-radio';

export type OfferingMainProps = {
  email?: string;
  offering: Offering;
  isFree: boolean;
  children?: ReactNode;
  formId: string;
  afterSubmit?: (offeringId: string, product: Product) => void;
};

export function OfferingMain({
  email,
  offering,
  isFree,
  children,
  formId,
  afterSubmit
}: OfferingMainProps) {
  const { i18n } = useLingui();
  const loading = campaignStore.useTracked.loading();
  const [selectedProduct, setSelectedProduct] = useState(
    offering.products?.[0]?.product
  );

  useEffect(() => {
    analytics.track('Element Visible', {
      element_id: 'main-offering',
      type: 'CARD',
      parent_id: 'Campaign Page',
      context: {
        offeringId: offering.id,
        offeringName: offering.readableTitle,
        offeringType: isFree ? 'FREE' : 'PAID',
        products: offering.products.map((item) => ({
          id: item.product.id,
          priceId: item.product.stripePriceId,
          title: item.product.title
        }))
      }
    });
  }, [offering, isFree]);

  const handleProductSelect = (product: Product) => {
    analytics.track('Click', {
      element_id: 'main-product-option',
      type: 'RADIO_BUTTONS',
      parent_id: 'Campaign Page',
      context: {
        offeringId: offering.id,
        offeringName: offering.readableTitle,
        productId: product.id,
        productTitle: product.title,
        priceId: product.stripePriceId
      }
    });
    setSelectedProduct(product);
  };

  const handleSubmit = async () => {
    analytics.track('Click', {
      element_id: 'main-offering-submit',
      type: 'BUTTON',
      parent_id: 'Campaign Page',
      context: {
        offeringId: offering.id,
        offeringName: offering.readableTitle,
        offeringType: isFree ? 'FREE' : 'PAID',
        selectedProductId: selectedProduct?.id,
        selectedProductTitle: selectedProduct?.title,
        selectedPriceId: selectedProduct?.stripePriceId
      }
    });
  };

  const ctaButton = (
    <LoadingButton
      id="main-offering-submit"
      size="large"
      form={formId}
      type="submit"
      loading={loading}
      onClick={handleSubmit}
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
        email={email}
        skipPaymentMethod={isFree}
        afterSubmit={() => afterSubmit?.(offering.id, selectedProduct)}
        formId={formId}
      />
      {offering.products.length > 1 && (
        <Stack direction="column">
          {offering.products.map((offeringProduct) => (
            <StyledRadio
              checked={selectedProduct?.id === offeringProduct.product.id}
              value={offeringProduct.product.id}
              onChange={() => handleProductSelect(offeringProduct.product)}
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
    </>
  );
}
