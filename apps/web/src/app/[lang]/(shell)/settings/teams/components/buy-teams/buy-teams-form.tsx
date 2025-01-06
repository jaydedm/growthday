'use client';

import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Skeleton,
  Link,
  Chip
} from '@mui/material';
import { FormContainer, TextFieldElement, useForm } from 'react-hook-form-mui';
import LoadingButton from '@mui/lab/LoadingButton';
import { useBoolean } from 'usehooks-ts';
import { useStreamTeamOffering } from '../../api/read/read-client';
import { Suspense, useMemo, useRef } from 'react';
import useStableCallback from '@/hooks/use-stable-callback';
import { usePurchaseTeam } from '../../api/create';
import { snackbarStore } from '@/stores/snackbar-store';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from '@/hooks/use-router';
import { InlinePaymentMethod } from '@/components/payment-method/inline-payment-method';
import { PaymentMethodRef } from '@/components/payment-method/payment-method-update';
import { StripePrice } from '@/entitlements/components/stripe-price';
import { useListStripePrices } from '@/api/payments/client';
import { getTeamStripePriceId } from './team-offering';

export type BuyTeamsFormValues = {
  seats?: number;
};

const defaultValues: BuyTeamsFormValues = {};
export function BuyTeamsForm() {
  const paymentMethodRef = useRef<PaymentMethodRef>(null);
  const { data: offering } = useStreamTeamOffering();
  const priceId = getTeamStripePriceId(offering);
  const lingui = useLingui();
  const resolver = useMemo(() => {
    const schema: yup.ObjectSchema<BuyTeamsFormValues> = yup.object().shape({
      seats: yup
        .number()
        .required(lingui.i18n.t(`validations.required`))
        .min(
          10,
          lingui.i18n.t({
            id: 'teams.buy.min-seat',
            message: 'At least 10 seats required'
          })
        )
    });

    return yupResolver(schema);
  }, [lingui]);

  const formContext = useForm({
    defaultValues,
    resolver
  });

  const { value: submitLoading, setValue: setLoading } = useBoolean();

  const submitDisabled = !formContext.formState.isDirty;
  const { mutateAsync: buyTeams } = usePurchaseTeam();
  const router = useRouter();

  const handleSubmit = useStableCallback(async (values: BuyTeamsFormValues) => {
    const totalSeats = values.seats;

    if (!totalSeats) {
      return;
    }
    setLoading(true);
    let paymentMethodId = '';
    try {
      if (paymentMethodRef.current) {
        const isValid = paymentMethodRef.current.validate();
        if (!isValid) {
          setLoading(false);
          return;
        }
        const stripePaymentMethodId = await paymentMethodRef.current.submit();
        if (stripePaymentMethodId) {
          paymentMethodId = stripePaymentMethodId;
        } else {
          throw new Error('PAYMENT_METHOD_ERROR');
        }
      }
      await buyTeams({ totalSeats, priceId, paymentMethodId });
      router.refresh();
    } catch {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t(`error.something-went-wrong`)
      );
    }
    setLoading(false);
  });

  const priceIdsMap = useListStripePrices([priceId]);

  return (
    <FormContainer formContext={formContext} onSuccess={handleSubmit}>
      <Box
        mt={3}
        p={3}
        sx={(theme) => ({
          borderRadius: 2,
          background:
            theme.palette.mode === 'dark'
              ? theme.palette.background.paper
              : theme.palette.background.default
        })}
      >
        <Card>
          <CardContent>
            <Typography variant="body2" gutterBottom>
              <Trans id="settings.teams.buy.step-one">
                <strong>Step One:</strong> Choose how many people you want to
                purchase seats for:
              </Trans>
            </Typography>
            <Typography
              component="div"
              display={'flex'}
              alignItems={'center'}
            >
              <Trans id="settings.teams.buy.price">
                <StripePrice
                  stripePrice={priceIdsMap[priceId]?.data}
                  isLoading={priceIdsMap[priceId]?.isLoading}
                  skeletonStyles={{ display: 'inline-block', mr: 1 }}
                />{' '}
                per seat
              </Trans>
              <Chip
                color="secondary"
                sx={{
                  borderRadius: 0.5,
                  ml: 1,
                  height: 'auto'
                }}
                label={lingui.i18n.t({
                  id: `settings.teams.buy.teams-tag`,
                  message: 'GrowthDay Teams'
                })}
              />
            </Typography>
            <TextFieldElement
              name="seats"
              type="number"
              fullWidth
              helperText={
                <Trans id="settings.teams.buy.helper-text">
                  Questions? Reach out to us at{' '}
                  <Link href="mailto:teams@growthday.com">
                    teams@growthday.com
                  </Link>
                  .
                </Trans>
              }
              placeholder={lingui.i18n.t({
                id: 'settings.teams.buy.placeholder',
                message: 'Minimum 10'
              })}
              label={lingui.i18n.t({
                id: 'settings.teams.buy.label',
                message: 'Number of Seats'
              })}
            />
          </CardContent>
        </Card>
        <Box mt={2} p={2}>
          <Typography variant="caption" color="text.secondary">
            <Trans id="settings.teams.buy.card-label">Card Details</Trans>
          </Typography>
          <InlinePaymentMethod
            paymentMethodRef={paymentMethodRef}
            analyticsParentId="Teams Page"
          />
        </Box>
        <Box mt={2}>
          <Suspense fallback={<Skeleton variant="rounded" height={37} />}>
            <LoadingButton
              type="submit"
              fullWidth
              disabled={submitDisabled}
              loading={submitLoading}
            >
              {offering?.cta}
            </LoadingButton>
          </Suspense>
        </Box>
      </Box>
    </FormContainer>
  );
}
