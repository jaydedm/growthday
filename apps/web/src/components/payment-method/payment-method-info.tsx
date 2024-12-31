import { PaymentMethod } from '@/api/payments/types';
import { PaymentMethodRef } from '@/components/payment-method/payment-method-update';
import { AnalyticsProps } from '@/types';
import Box from '@mui/material/Box';
import { Ref, useImperativeHandle, useRef } from 'react';
import { PaymentMethodUpdateDialog } from './payment-method-update-dialog';
import { Trans } from '@lingui/macro';
import { Button, Stack } from '@mui/material';
import Typography from '@mui/material/Typography';
import upperFirst from 'lodash-es/upperFirst';
import {
  bindDialog,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { PaymentIcon, PaymentType } from 'react-svg-credit-card-payment-icons';

export type PaymentMethodInfoProps = AnalyticsProps & {
  paymentMethod: PaymentMethod;
  paymentMethodRef?: Ref<PaymentMethodRef>;
};

export function PaymentMethodInfo({
  paymentMethod,
  analyticsParentId,
  analyticsContext,
  paymentMethodRef
}: PaymentMethodInfoProps) {
  const internalRef = useRef<PaymentMethodRef>(null);
  const popupState = usePopupState({
    variant: 'dialog'
  });
  const cardType = upperFirst(paymentMethod.brand) as PaymentType;
  const cardLastFour = `${paymentMethod.last4}`;
  const cardExpiry = `${paymentMethod.expMonth}/${paymentMethod.expYear}`;

  const ref = paymentMethodRef || internalRef;

  useImperativeHandle(
    ref,
    () => ({
      submit: async () => paymentMethod?.id,
      validate: () => !!paymentMethod
    }),
    [paymentMethod]
  );

  return (
    <>
      {popupState.isOpen && (
        <PaymentMethodUpdateDialog
          {...bindDialog(popupState)}
          analyticsParentId={analyticsParentId}
          analyticsContext={analyticsContext}
          paymentMethod={paymentMethod}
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
          <PaymentIcon type={cardType} format="flatRounded" width={40} />
          <Typography fontWeight={500}>
            <Trans id="paymentMethod.cardEnding">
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
            <Trans id="paymentMethod.cardExpires">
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
        <Button
          {...bindTrigger(popupState)}
          sx={{ lineHeight: '20px' }}
          variant="text"
        >
          <Trans id="paymentMethod.cardUpdate">Update</Trans>
        </Button>
      </Box>
    </>
  );
}
