import {
  useGetPaymentMethod,
  useListStripePrices
} from '@/api/payments/client';
import {
  getStripeScheduledSubscriptionQueryKey,
  listStripeSubscriptionsQueryKey
} from '@/api/payments/query-options';
import { Product } from '@/api/payments/types';
import { isMembershipProduct } from '@/api/purchase/utils';
import { isFreeOffering } from '@/app/[lang]/(setup)/campaign/[slug]/utils';
import { StripePrice } from '@/entitlements/components/stripe-price';
import { Offering } from '@/entitlements/types';
import { useAuthStore } from '@/stores/auth-store-provider';
import { Nullable } from '@/types';
import { useIsFetching } from '@tanstack/react-query';
import compact from 'lodash-es/compact';
import { usePurchaseProducts } from '../../../api/purchase';
import { entitlementsStore } from '@/entitlements/store/entitlement-store';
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
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useBoolean } from 'usehooks-ts';
import { StyledRadio } from './styled-radio';
import { useStreamGetOffering } from '@/entitlements/api/get';
import { useRouter } from '@/hooks/use-router';
import growthdayLogoAnimation from '@/assets/animations/growthday-logo.json';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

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

function UpsellOfferingPurchaseContent({
  offering,
  analyticsContext,
  onSuccess
}: {
  offering: Offering;
  analyticsContext: Record<string, any>;
  onSuccess: () => void;
}) {
  const { data: paymentMethod, isLoading: isPaymentMethodLoading } =
    useGetPaymentMethod();

  const paymentDialogState = usePopupState({
    variant: 'dialog'
  });

  const {
    value: loading,
    setTrue: startLoading,
    setFalse: stopLoading
  } = useBoolean();

  const paymentMethodId = paymentMethod?.id;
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

  const purchaseProducts = usePurchaseProducts({
    analyticsParentId,
    analyticsContext
  });

  useEffect(() => {
    if (offering && !isPaymentMethodLoading) {
      analytics.track('Element Visible', {
        element_id: 'upsell-offering-modal',
        type: 'MODAL',
        parent_id: analyticsParentId,
        context: {
          ...analyticsContext,
          has_payment_method: !!paymentMethodId
        }
      });
    }
  }, [offering, isPaymentMethodLoading, paymentMethodId, analyticsContext]);

  const handleProductSelect = (product: Product) => {
    if (offering) {
      analytics.track('Click', {
        element_id: 'upsell-product-option',
        type: 'RADIO_BUTTONS',
        parent_id: analyticsParentId,
        context: {
          ...analyticsContext,
          product_id: product.id,
          product_name: product.name,
          product_description: product.description,
          product_namespace: product.productNamespace,
          price_id: product.priceId
        }
      });
    }
    setSelectedProduct(product);
  };

  const handleSubmit = async (
    newPaymentMethodId?: string | undefined | null
  ) => {
    const stripePaymentMethodId = newPaymentMethodId || paymentMethodId;

    if (!stripePaymentMethodId) {
      if (offering) {
        analytics.track('Click', {
          element_id: 'add-payment-method-button',
          type: 'BUTTON',
          parent_id: analyticsParentId,
          context: {
            ...analyticsContext,
            selected_product_name: selectedProduct?.name ?? '',
            selected_product_description: selectedProduct?.description ?? '',
            selected_product_namespace: selectedProduct?.productNamespace ?? '',
            selected_price_id: selectedProduct?.priceId ?? '',
            selected_product_is_membership: isMembershipProduct(selectedProduct)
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
          parent_id: analyticsParentId,
          context: {
            ...analyticsContext,
            selected_product_name: selectedProduct?.name ?? '',
            selected_product_description: selectedProduct?.description ?? '',
            selected_product_namespace: selectedProduct?.productNamespace ?? '',
            selected_price_id: selectedProduct?.priceId ?? '',
            selected_product_is_membership: isMembershipProduct(selectedProduct)
          }
        });
        await purchaseProducts({
          offeringProducts: [
            { offeringId: offering.id, product: selectedProduct }
          ],
          paymentMethodId: stripePaymentMethodId
        });
        onSuccess();
      } catch (e) {
        stopLoading();
      }
    }
  };

  return (
    <>
      {paymentDialogState.isOpen && (
        <PaymentMethodUpdateDialog
          onComplete={handleSubmit}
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
            disabled={isPaymentMethodLoading}
          >
            {offering.cta}
          </LoadingButton>
        </Box>
      </DialogContent>
    </>
  );
}

function UpsellOfferingSuccessContent({
  redirectUrl
}: {
  redirectUrl: Nullable<string>;
}) {
  const isRefreshingEntitlements =
    entitlementsStore.useTracked.isRefreshingEntitlements();
  const router = useRouter();
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId() ?? '';

  const isFetchingSubscriptions = useIsFetching({
    queryKey: listStripeSubscriptionsQueryKey(userId)
  });

  const isFetchingScheduledSubscriptions = useIsFetching({
    queryKey: getStripeScheduledSubscriptionQueryKey(userId)
  });

  const handleClose = useCallback(() => {
    entitlementsStore.set.upsellOfferingModalId('');
    if (redirectUrl) {
      router.replace(redirectUrl);
    }
  }, [redirectUrl, router]);

  const shouldClose =
    !isFetchingSubscriptions &&
    !isFetchingScheduledSubscriptions &&
    !isRefreshingEntitlements;

  useEffect(() => {
    if (shouldClose) {
      handleClose();
    }
  }, [handleClose, shouldClose]);

  return (
    <DialogContent>
      <Stack
        direction="column"
        spacing={3}
        alignItems="center"
        justifyContent="center"
        py={8}
      >
        <Box width={200}>
          <DotLottieReact data={growthdayLogoAnimation} loop autoplay />
        </Box>
        <Typography variant="h6">
          <Trans id="upsell.modal.updatingAccount">
            Finalizing your upgrade... Please wait a moment!
          </Trans>
        </Typography>
      </Stack>
    </DialogContent>
  );
}

function UpsellOfferingEmptyContent({ onClose }: { onClose: () => void }) {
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
            available at the moment. Please check back later or contact support
            if you have any questions.
          </Trans>
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button variant="text" color="inherit" onClick={onClose}>
          <Trans id="upsell.modal.close">Close</Trans>
        </Button>
      </DialogActions>
    </>
  );
}

export function UpsellOfferingContent({
  offeringId
}: UpsellOfferingContentProps) {
  const { data: offering } = useStreamGetOffering(offeringId);
  const { value: isSuccess, setTrue: setIsSuccess } = useBoolean(false);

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

  const analyticsContext: Record<string, any> = useMemo(() => {
    const filteredProducts =
      offering?.products?.filter(
        (offeringProduct) => offeringProduct.product
      ) ?? [];
    return {
      offering_id: offering?.id,
      offering_name: offering?.readableTitle,
      content_name: offering?.readableTitle,
      offering_type: isFreeOffering(offering) ? 'FREE' : 'PAID',
      products: filteredProducts?.map((item) => ({
        price_id: item.product.priceId,
        name: item.product.name,
        description: item.product.description,
        product_namespace: item.product.productNamespace,
        is_membership: isMembershipProduct(item.product)
      }))
    };
  }, [offering]);

  if (!offering) {
    return <UpsellOfferingEmptyContent onClose={handleClose} />;
  }

  if (isSuccess) {
    return <UpsellOfferingSuccessContent redirectUrl={offering.redirectUrl} />;
  }

  return (
    <UpsellOfferingPurchaseContent
      offering={offering}
      onSuccess={setIsSuccess}
      analyticsContext={analyticsContext}
    />
  );
}
