import { useListStripePrices } from '@/api/payments/client';
import { StripePrice } from '@/entitlements/components/stripe-price';
import {
  RadioGroup,
  FormHelperText,
  Unstable_Grid2 as Grid,
  Skeleton
} from '@mui/material';
import compact from 'lodash-es/compact';
import { Control, useController } from 'react-hook-form-mui';
import { GiftSubscriptionFormValues } from './gift-subscription-form';
import { useMemo } from 'react';
import { useStreamGiftSubscriptionOfferings } from '../api/read-client';
import { StyledRadio } from '@/entitlements/components/upsell/styled-radio';

export type GiftSubscriptionOfferingsElementProps = {
  control: Control<GiftSubscriptionFormValues>;
};

export function GiftSubscriptionOfferingsElement({
  control
}: GiftSubscriptionOfferingsElementProps) {
  const { data } = useStreamGiftSubscriptionOfferings();

  const offerings = useMemo(
    () =>
      data?.products.flatMap(({ product }) => ({
        id: product.priceId,
        label: product.name
      })) ?? [],
    [data]
  );

  const stripePriceIds = compact(offerings.map((offering) => offering.id));
  const priceIdsMap = useListStripePrices(stripePriceIds);

  const { field, fieldState } = useController({
    name: 'stripePriceId',
    control
  });

  return (
    <>
      <RadioGroup
        name="stripePriceId"
        value={field.value}
        onChange={(_, value) => field.onChange(value)}
      >
        <Grid container spacing={1.5}>
          {offerings?.map(({ id, label }) => {
            const stripePriceData = id ? priceIdsMap[id] : undefined;

            return (
              <Grid key={id} xs={12} lg={6}>
                <StyledRadio
                  value={id}
                  label={label}
                  subLabel={
                    <StripePrice
                      stripePrice={stripePriceData?.data}
                      isLoading={stripePriceData?.isLoading}
                    />
                  }
                />
              </Grid>
            );
          })}
        </Grid>
      </RadioGroup>
      {fieldState.error?.message && (
        <FormHelperText error>{fieldState.error?.message}</FormHelperText>
      )}
    </>
  );
}

export function GiftSubscriptionOfferingsElementLoading() {
  return (
    <Grid container spacing={1.5}>
      <Grid xs={12} lg={6}>
        <Skeleton variant="rectangular" height={84} />
      </Grid>
      <Grid xs={12} lg={6}>
        <Skeleton variant="rectangular" height={84} />
      </Grid>
    </Grid>
  );
}
