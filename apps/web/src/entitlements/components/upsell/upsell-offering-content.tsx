import {
  useGetPaymentMethod,
  useListStripePrices
} from '@/api/payments/client';
import { Product } from '@/api/payments/types';
import { StripePrice } from '@/entitlements/components/stripe-price';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { keyBy } from 'lodash-es';
import compact from 'lodash-es/compact';
import { usePurchaseProducts } from '../../../api/purchase';
import { entitlementsStore } from '@/entitlements/store/entitlement-store';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import dynamic from 'next/dynamic';
import { OfferingMedia } from '../offerings/offering-media';
import { RenderHTML } from '@/libs/editor/html';
import LoadingButton from '@mui/lab/LoadingButton';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useEffect, useMemo, useState } from 'react';
import { useBoolean } from 'usehooks-ts';
import { StyledRadio } from './styled-radio';
import { useStreamGetOffering } from '@/entitlements/api/get';

export type UpsellOfferingContentProps = {
  offeringId: string;
};

const PaymentMethodUpdateDialog = dynamic(
  () =>
    import('@/components/payment-method/payment-method-update-dialog').then(
      (mod) => mod.PaymentMethodUpdateDialog
    ),
  { ssr: false }
);

export function UpsellOfferingContent({
  offeringId
}: UpsellOfferingContentProps) {
  const user = authStore.useTracked.user();
  const {
    value: loading,
    setTrue: startLoading,
    setFalse: stopLoading
  } = useBoolean();
  const paymentDialogState = usePopupState({
    variant: 'dialog'
  });
  const { data: offering } = useStreamGetOffering(offeringId);
  const formatCurrency = useFormatCurrency();

  const paymentMethodId = user?.['custom:stripe_payment_id'];
  const { data: paymentMethod, isLoading } = useGetPaymentMethod({
    enabled: Boolean(paymentMethodId && offering)
  });

  const purchaseProducts = usePurchaseProducts({ parent_id: 'Upsell Modal' });

  const stripePriceIds = compact(
    offering?.products?.map(
      (offeringProduct) => offeringProduct.product?.priceId
    )
  );

  const priceIdsMap = useListStripePrices(stripePriceIds);

  const [selectedProduct, setSelectedProduct] = useState(
    offering?.products?.[0]?.product
  );

  useEffect(() => {
    if (offering && !isLoading) {
      analytics.track('Element Visible', {
        element_id: 'upsell-offering-modal',
        type: 'MODAL',
        parent_id: 'Upsell Modal',
        context: {
          offeringId: offering.id,
          offeringName: offering.readableTitle,
          products: offering.products.map((item) => ({
            id: item.product.id,
            priceId: item.product.priceId,
            name: item.product.name
          })),
          hasPaymentMethod: !!paymentMethod
        }
      });
    }
  }, [offering, isLoading, paymentMethod]);

  const handleClose = () => {
    if (offering) {
      analytics.track('Click', {
        element_id: 'upsell-modal-close',
        type: 'BUTTON',
        parent_id: 'Upsell Modal',
        context: {
          offeringId: offering.id,
          offeringName: offering.readableTitle,
          products: offering.products.map((item) => ({
            id: item.product.id,
            priceId: item.product.priceId,
            name: item.product.name
          }))
        }
      });
    }
    entitlementsStore.set.upsellOfferingModalId('');
  };

  const handleProductSelect = (product: Product) => {
    if (offering) {
      analytics.track('Click', {
        element_id: 'upsell-product-option',
        type: 'RADIO_BUTTONS',
        parent_id: 'Upsell Modal',
        context: {
          offeringId: offering.id,
          offeringName: offering.readableTitle,
          productId: product.id,
          productName: product.name,
          priceId: product.priceId
        }
      });
    }
    setSelectedProduct(product);
  };

  const handleSubmit = async () => {
    if (!paymentMethod) {
      if (offering) {
        analytics.track('Click', {
          element_id: 'add-payment-method-button',
          type: 'BUTTON',
          parent_id: 'Upsell Modal',
          context: {
            offeringId: offering.id,
            offeringName: offering.readableTitle,
            selectedProductId: selectedProduct?.id ?? '',
            selectedProductName: selectedProduct?.name ?? '',
            selectedPriceId: selectedProduct?.priceId ?? ''
          }
        });
      }
      paymentDialogState.open();
      return;
    }
    startLoading();
    if (offering && selectedProduct) {
      try {
        analytics.track('Click', {
          element_id: 'upsell-purchase-button',
          type: 'BUTTON',
          parent_id: 'Upsell Modal',
          context: {
            offeringId: offering.id,
            offeringName: offering.readableTitle,
            selectedProductId: selectedProduct.id,
            selectedProductName: selectedProduct.name,
            selectedPriceId: selectedProduct.priceId
          }
        });
        await purchaseProducts([{ offeringId, product: selectedProduct }]);
        entitlementsStore.set.upsellOfferingModalId('');
      } catch (e) {
        stopLoading();
      }
    }
  };

  if (!offering) {
    return (
      <>
        <DialogTitle>
          <Typography variant="h6">
            <Trans id="upsell.modal.title">
              Sorry! This Offering is Unavailable
            </Trans>
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography>
            <Trans id="upsell.modal.description">
              It seems the upgrade or feature you&apos;re looking for is not
              available at the moment. Please check back later or contact
              support if you have any questions.
            </Trans>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="text" color="inherit" onClick={handleClose}>
            <Trans id="upsell.modal.close">Close</Trans>
          </Button>
        </DialogActions>
      </>
    );
  }

  return (
    <>
      {paymentDialogState.isOpen && (
        <PaymentMethodUpdateDialog {...bindDialog(paymentDialogState)} />
      )}
      <DialogContent>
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
          <OfferingMedia
            id={offering.id}
            image={offering.image}
            heading={offering.heading}
            media={offering.media}
          />
          {offering.description && (
            <RenderHTML>{offering.description}</RenderHTML>
          )}
          {offering.products.length > 1 && (
            <Stack>
              {offering.products.map((offeringProduct) => {
                const stripePriceData = offeringProduct.product.priceId
                  ? priceIdsMap[offeringProduct.product.priceId]
                  : undefined;

                return (
                  <StyledRadio
                    checked={selectedProduct?.id === offeringProduct.product.id}
                    value={offeringProduct.product.id}
                    onChange={() =>
                      handleProductSelect(offeringProduct.product)
                    }
                    name={offering.id}
                    key={offeringProduct.product.id}
                    label={offeringProduct.product.name}
                    subLabel={
                      <StripePrice
                        stripePrice={stripePriceData?.data}
                        isLoading={stripePriceData?.isLoading}
                      />
                    }
                  />
                );
              })}
            </Stack>
          )}
          <LoadingButton onClick={handleSubmit} size="large" loading={loading}>
            {offering.cta}
          </LoadingButton>
        </Box>
      </DialogContent>
    </>
  );
}
