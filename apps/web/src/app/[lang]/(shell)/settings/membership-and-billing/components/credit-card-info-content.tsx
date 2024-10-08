'use client';

import { getPaymentMethodQuery } from '@/api/payments/get';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import upperFirst from 'lodash-es/upperFirst';
import { Button, Stack } from '@mui/material';
import Typography from '@mui/material/Typography';
import AddOutlined from '@mui/icons-material/AddOutlined';
import { useSuspenseQuery } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { PaymentIcon, PaymentType } from 'react-svg-credit-card-payment-icons';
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

export function CreditCardInfoContent() {
  const popupState = usePopupState({
    variant: 'dialog'
  });
  const graphqlClient = useGraphqlClient();
  const userId = authStore.useTracked.userId() ?? '';
  const { data } = useSuspenseQuery(
    getPaymentMethodQuery(graphqlClient, userId)
  );

  if (!data) {
    return (
      <>
        {popupState.isOpen && (
          <PaymentMethodUpdateDialog {...bindDialog(popupState)} />
        )}
        <Stack alignItems="center" spacing={2}>
          <PaymentIcon type="Generic" format="flatRounded" width={40} />
          <Button
            {...bindTrigger(popupState)}
            startIcon={<AddOutlined sx={{ mr: -0.5 }} />}
            variant="text"
          >
            <Trans id="settings.membership-and-billing.cardAdd">
              Add new card
            </Trans>
          </Button>
        </Stack>
      </>
    );
  }

  const cardType = upperFirst(data.brand) as PaymentType;
  const cardLastFour = `${data.last4}`;
  const cardExpiry = `${data.expMonth}/${data.expYear}`;

  return (
    <>
      {popupState.isOpen && (
        <PaymentMethodUpdateDialog
          {...bindDialog(popupState)}
          paymentMethod={data}
        />
      )}
      <Stack alignItems="center" spacing={2}>
        <PaymentIcon type={cardType} format="flatRounded" width={40} />
        <Typography fontWeight={500}>
          <Trans id="settings.membership-and-billing.cardEnding">
            {cardType} ending in{' '}
            <Typography
              component="span"
              variant="inherit"
              color="text.secondary"
              fontWeight="normal"
            >
              {cardLastFour}
            </Typography>
          </Trans>
        </Typography>
      </Stack>
      <Stack flexGrow={1} alignItems="center">
        <Typography fontWeight={500}>
          <Trans id="settings.membership-and-billing.cardExpires">
            Expires{' '}
            <Typography
              component="span"
              variant="inherit"
              color="text.secondary"
              fontWeight="normal"
            >
              {cardExpiry}
            </Typography>
          </Trans>
        </Typography>
      </Stack>
      <Button {...bindTrigger(popupState)} variant="text">
        <Trans id="settings.membership-and-billing.cardUpdate">Update</Trans>
      </Button>
    </>
  );
}
