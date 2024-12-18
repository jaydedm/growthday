'use client';

import { useStreamingPaymentMethod } from '@/api/payments/client';
import { PaymentMethodInfo } from '@/components/payment-method/payment-method-info';
import { Trans } from '@lingui/macro';
import { Button, Stack } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import Box from '@mui/material/Box';
import dynamic from 'next/dynamic';
import { PaymentIcon } from 'react-svg-credit-card-payment-icons';
import {
  usePopupState,
  bindDialog,
  bindTrigger
} from 'material-ui-popup-state/hooks';

const PaymentMethodUpdateDialog = dynamic(
  () =>
    import('@/components/payment-method/payment-method-update-dialog').then(
      (mod) => mod.PaymentMethodUpdateDialog
    ),
  {
    ssr: false
  }
);

const analyticsParentId = 'Membership & Billing';

export function CreditCardInfoContent() {
  const popupState = usePopupState({
    variant: 'dialog'
  });
  const { data } = useStreamingPaymentMethod();

  if (!data) {
    return (
      <>
        {popupState.isOpen && (
          <PaymentMethodUpdateDialog
            {...bindDialog(popupState)}
            analyticsParentId={analyticsParentId}
          />
        )}
        <Box
          display="flex"
          alignItems="center"
          flexWrap="wrap"
          bgcolor="background.default"
          borderRadius={1}
          paddingX={2}
          paddingY={1.5}
          gap={{ xs: 1, sm: 2, md: 3 }}
        >
          <Stack alignItems="center" spacing={2}>
            <PaymentIcon type="Generic" format="flatRounded" width={40} />
            <Button
              {...bindTrigger(popupState)}
              sx={{ lineHeight: '20px' }}
              startIcon={<AddOutlined sx={{ mr: -0.5 }} />}
              variant="text"
            >
              <Trans id="settings.membership-and-billing.cardAdd">
                Add new card
              </Trans>
            </Button>
          </Stack>
        </Box>
      </>
    );
  }

  return (
    <PaymentMethodInfo
      paymentMethod={data}
      analyticsParentId={analyticsParentId}
    />
  );
}
