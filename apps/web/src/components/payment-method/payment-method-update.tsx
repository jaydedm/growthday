import { useCreatePaymentMethod } from '@/api/payments/create';
import { PaymentMethod } from '@/api/payments/types';
import { useUpdatePaymentMethod } from '@/api/payments/update';
import { PhoneNumberElement } from '@/components/forms/phone-number-element';
import useStableCallback from '@/hooks/use-stable-callback';
import { useUpdatedValue } from '@/hooks/use-updated-value';
import { StripeProvider } from '@/libs/stripe/stripe-provider';
import { authStore } from '@/stores/auth-store';
import { UserInfoAddress } from '@/types';
import { safeJsonParse } from '@/utils/safe-json';
import { I18n } from '@lingui/core';
import { useLingui } from '@lingui/react';
import Stack from '@mui/material/Stack';
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { StripeElementChangeEvent, StripeError } from '@stripe/stripe-js';
import {
  Ref,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState
} from 'react';
import { TextFieldElement, useFormContext } from 'react-hook-form-mui';
import * as yup from 'yup';
import { MuiCardElement } from './mui-card-element';

export type PaymentMethodRef = {
  submit(): Promise<PaymentMethod | undefined | null>;
  validate(skipUserCheck?: boolean): boolean;
};

export type CardFormValues = {
  name: string;
  phoneNumber: string;
};

export type PaymentMethodUpdateProps = {
  existingPaymentMethod?: PaymentMethod | null;
  showOnlyCard?: boolean;
  paymentMethodRef: Ref<PaymentMethodRef>;
};

export function paymentMethodValidationSchema(i18n: I18n) {
  return yup.object().shape({
    name: yup.string().required(i18n.t('validations.required')),
    phoneNumber: yup
      .string()
      .required(i18n.t('validations.required'))
      .phone(i18n.t('validations.invalid-phone-number'))
  }) as yup.ObjectSchema<CardFormValues>;
}

function PaymentMethodForm({
  paymentMethodRef,
  showOnlyCard,
  existingPaymentMethod
}: PaymentMethodUpdateProps) {
  const { i18n } = useLingui();
  const { mutateAsync: createPaymentMethod } = useCreatePaymentMethod();
  const { mutateAsync: updatePaymentMethod } = useUpdatePaymentMethod();
  const user = authStore.useTracked.user();
  const userRef = useUpdatedValue(user);
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<
    StripeElementChangeEvent['error'] | StripeError
  >();
  const [cardComplete, setCardComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const formContext = useFormContext<CardFormValues>();

  const address = useMemo(
    () => safeJsonParse<UserInfoAddress>(user?.address?.formatted ?? ''),
    [user]
  );

  const handleValidate = useCallback(
    (skipUserCheck?: boolean) => {
      if ((!skipUserCheck && !userRef.current) || !stripe || !elements) {
        return false;
      }

      const card = elements.getElement(CardElement);

      if (!card || error || !cardComplete) {
        card?.focus();
        return false;
      }

      return true;
    },
    [cardComplete, elements, error, stripe, userRef]
  );

  const handleSubmit = useCallback(async () => {
    if (!handleValidate()) {
      return;
    }

    const card = elements?.getElement(CardElement);

    if (card && stripe && !isLoading) {
      setIsLoading(true);

      const payload = await stripe.createPaymentMethod({
        type: 'card',
        card,
        billing_details: {
          email: userRef.current?.email ?? '',
          name: formContext.getValues('name') ?? '',
          phone: formContext.getValues('phoneNumber') ?? ''
        }
      });

      setIsLoading(false);

      if (payload.error) {
        setError(payload.error);
      } else {
        const stripeCard = payload.paymentMethod;
        let paymentMethod: PaymentMethod | undefined | null;
        if (existingPaymentMethod) {
          paymentMethod = await updatePaymentMethod({
            paymentMethodId: stripeCard.id
          });
        } else {
          paymentMethod = await createPaymentMethod({
            paymentMethodId: stripeCard.id
          });
        }
        return paymentMethod;
      }
    }
  }, [
    handleValidate,
    userRef,
    stripe,
    elements,
    isLoading,
    formContext,
    existingPaymentMethod,
    createPaymentMethod,
    updatePaymentMethod
  ]);

  const stableHandleSubmit = useStableCallback(handleSubmit);
  const stableValidate = useStableCallback(handleValidate);

  useImperativeHandle(paymentMethodRef, () => ({
    submit: stableHandleSubmit,
    validate: stableValidate
  }));

  return (
    <Stack direction="column" spacing={2}>
      {!showOnlyCard && (
        <TextFieldElement
          placeholder={i18n.t({
            id: 'paymentMethod.namePlaceholder',
            message: 'Name'
          })}
          name="name"
        />
      )}
      <MuiCardElement
        options={{ value: { postalCode: address?.zipcode ?? '' } }}
        error={error}
        onChange={(event) => {
          setError(event.error);
          setCardComplete(event.complete);
        }}
      />
      {!showOnlyCard && (
        <PhoneNumberElement
          placeholder={i18n.t({
            id: 'paymentMethod.phoneNumberPlaceholder',
            message: 'Phone Number'
          })}
          name="phoneNumber"
        />
      )}
    </Stack>
  );
}

export function PaymentMethodUpdate(props: PaymentMethodUpdateProps) {
  return (
    <StripeProvider>
      <PaymentMethodForm {...props} />
    </StripeProvider>
  );
}
