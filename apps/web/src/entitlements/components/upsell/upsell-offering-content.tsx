import { useListStripePrices } from '@/api/payments/client';
import { Product } from '@/api/payments/types';
import { isMembershipProduct } from '@/api/purchase/utils';
import { isFreeOffering } from '@/app/[lang]/(setup)/campaign/[slug]/utils';
import { StripePrice } from '@/entitlements/components/stripe-price';
import compact from 'lodash-es/compact';
import { usePurchaseProducts } from '../../../api/purchase';
import { entitlementsStore } from '@/entitlements/store/entitlement-store';
import { useAuthStore } from '@/stores/auth-store-provider';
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
import { useRouter } from '@/hooks/use-router';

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

const analyticsParentId = 'Upsell Modal';

export function UpsellOfferingContent({
  offeringId
}: UpsellOfferingContentProps) {
  const authStore = useAuthStore();
  const user = authStore.useTracked.user();
  const {
    value: loading,
    setTrue: startLoading,
    setFalse: stopLoading
  } = useBoolean();
  const router = useRouter();
  const paymentDialogState = usePopupState({
    variant: 'dialog'
  });
  const { data: offering } = useStreamGetOffering(offeringId);

  const paymentMethodId = user?.['custom:stripe_payment_id'];

  const stripePriceIds = compact(
    offering?.products?.map(
      (offeringProduct) => offeringProduct.product?.priceId
    )
  );

  const priceIdsMap = useListStripePrices(stripePriceIds);

  const filteredProducts = useMemo(
    () =>
      offering?.products?.filter(
        (offeringProduct) => offeringProduct.product
      ) ?? [],
    [offering]
  );

  const [selectedProduct, setSelectedProduct] = useState(
    filteredProducts?.[0]?.product
  );

  const analyticsContext: Record<string, any> = useMemo(
    () => ({
      offeringId: offering?.id,
      offeringName: offering?.readableTitle,
      offeringType: isFreeOffering(offering) ? 'FREE' : 'PAID',
      products: filteredProducts?.map((item) => ({
        priceId: item.product.priceId,
        name: item.product.name,
        description: item.product.description,
        productNamespace: item.product.productNamespace,
        isMembership: isMembershipProduct(item.product)
      }))
    }),
    [offering, filteredProducts]
  );

  const purchaseProducts = usePurchaseProducts({
    analyticsParentId,
    analyticsContext,
    canDowngrade: true
  });

  useEffect(() => {
    if (offering) {
      analytics.track('Element Visible', {
        element_id: 'upsell-offering-modal',
        type: 'MODAL',
        parent_id: analyticsParentId,
        context: {
          ...analyticsContext,
          hasPaymentMethod: !!paymentMethodId
        }
      });
    }
  }, [offering, paymentMethodId, analyticsContext]);

  const handleClose = () => {
    if (offering) {
      analytics.track('Click', {
        element_id: 'upsell-modal-close',
        type: 'BUTTON',
        parent_id: analyticsParentId,
        context: analyticsContext
      });
    }
    entitlementsStore.set.upsellOfferingModalId('');
  };

  const handleProductSelect = (product: Product) => {
    if (offering) {
      analytics.track('Click', {
        element_id: 'upsell-product-option',
        type: 'RADIO_BUTTONS',
        parent_id: analyticsParentId,
        context: {
          ...analyticsContext,
          productId: product.id,
          productName: product.name,
          productDescription: product.description,
          productNamespace: product.productNamespace,
          priceId: product.priceId
        }
      });
    }
    setSelectedProduct(product);
  };

  const handleSubmit = async (stripePaymentMethodId?: string | undefined) => {
    if (!stripePaymentMethodId) {
      const latestUser = authStore.get.user();
      const paymentMethodId = latestUser?.['custom:stripe_payment_id'];
      if (!paymentMethodId) {
        if (offering) {
          analytics.track('Click', {
            element_id: 'add-payment-method-button',
            type: 'BUTTON',
            parent_id: analyticsParentId,
            context: {
              ...analyticsContext,
              selectedProductName: selectedProduct?.name ?? '',
              selectedProductDescription: selectedProduct?.description ?? '',
              selectedProductNamespace: selectedProduct?.productNamespace ?? '',
              selectedPriceId: selectedProduct?.priceId ?? '',
              selectedProductIsMembership: isMembershipProduct(selectedProduct)
            }
          });
        }
        paymentDialogState.open();
        return;
      }
    }
    startLoading();
    if (offering && selectedProduct) {
      try {
        analytics.track('Click', {
          element_id: 'upsell-purchase-button',
          type: 'BUTTON',
          parent_id: analyticsParentId,
          context: {
            ...analyticsContext,
            selectedProductName: selectedProduct?.name ?? '',
            selectedProductDescription: selectedProduct?.description ?? '',
            selectedProductNamespace: selectedProduct?.productNamespace ?? '',
            selectedPriceId: selectedProduct?.priceId ?? '',
            selectedProductIsMembership: isMembershipProduct(selectedProduct)
          }
        });
        await purchaseProducts(
          [{ offeringId, product: selectedProduct }],
          undefined,
          stripePaymentMethodId
        );
        entitlementsStore.set.upsellOfferingModalId('');
        const redirectUrl = offering.redirectUrl;
        if (redirectUrl) {
          router.replace(redirectUrl);
        }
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
        <PaymentMethodUpdateDialog
          onComplete={(stripePaymentMethod) =>
            handleSubmit(stripePaymentMethod.id)
          }
          analyticsParentId={analyticsParentId}
          analyticsContext={analyticsContext}
          {...bindDialog(paymentDialogState)}
        />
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
          {filteredProducts.length > 1 && (
            <Stack>
              {filteredProducts.map((offeringProduct) => {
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
          <LoadingButton
            onClick={() => handleSubmit()}
            size="large"
            loading={loading}
          >
            {offering.cta}
          </LoadingButton>
        </Box>
      </DialogContent>
    </>
  );
}
