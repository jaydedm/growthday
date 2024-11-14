import { getPaymentMethodQuery } from '@/api/payments/get';
import { usePurchaseProducts } from '@/api/payments/purchase';
import { entitlementsStore } from '@/entitlements/store/entitlement-store';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import dynamic from 'next/dynamic';
import { OfferingImage } from '../offerings/offering-image';
import { RenderHTML } from '@/libs/editor/html';
import { snackbarStore } from '@/stores/snackbar-store';
import LoadingButton from '@mui/lab/LoadingButton';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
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
  const { i18n } = useLingui();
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

  const paymentMethodId = user?.['custom:stripe_payment_id'];
  const graphqlClient = useGraphqlClient();
  const { data: paymentMethod } = useQuery({
    ...getPaymentMethodQuery(graphqlClient, user?.id ?? '', paymentMethodId),
    enabled: Boolean(paymentMethodId && offering)
  });

  const purchaseProducts = usePurchaseProducts();

  const [selectedProduct, setSelectedProduct] = useState(
    offering?.products?.[0]?.product
  );

  const handleClose = () => entitlementsStore.set.upsellOfferingModalId('');

  const handleSubmit = async () => {
    if (!paymentMethod) {
      paymentDialogState.open();
      return;
    }
    startLoading();
    if (selectedProduct) {
      try {
        await purchaseProducts([{ offeringId, product: selectedProduct }]);
        handleClose();
      } catch (e) {
        snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));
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
          <OfferingImage image={offering.image} heading={offering.heading} />
          {offering.description && (
            <RenderHTML>{offering.description}</RenderHTML>
          )}
          {offering.products.length > 1 && (
            <Stack>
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
          <LoadingButton onClick={handleSubmit} size="large" loading={loading}>
            {offering.cta}
          </LoadingButton>
        </Box>
      </DialogContent>
    </>
  );
}
