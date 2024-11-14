import {
  RadioGroup,
  FormControlLabel,
  styled,
  FormHelperText,
  Radio,
  Unstable_Grid2 as Grid,
  Skeleton
} from '@mui/material';
import { Control, useController } from 'react-hook-form-mui';
import { GiftSubscriptionFormValues } from './gift-subscription-form';
import { useMemo } from 'react';
import { useStreamGiftSubscriptionOfferings } from '../api/read-client';

const StyledFormControlLabel = styled(FormControlLabel)(({ theme }) => ({
  padding: theme.spacing(2),
  width: '100%',
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  margin: 0
}));

const StyledRadio = styled(Radio)(() => ({
  '& .MuiSvgIcon-root': {
    fontSize: 32
  },
  // Font size: 24px, inner dot: 10px
  '& .MuiSvgIcon-root:nth-of-type(2)': {
    fontSize: 42,
    top: -5,
    left: -5
  }
}));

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
        id: product.stripePriceId,
        label: product.readableTitle
      })),
    [data]
  );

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
          {offerings?.map(({ id, label }) => (
            <Grid key={id} xs={12} lg={6}>
              <StyledFormControlLabel
                value={id}
                control={<StyledRadio color="secondary" />}
                label={label}
              />
            </Grid>
          ))}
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
