import { useCreatePaymentMethod } from '@/api/payments/create';
import { PaymentMethod } from '@/api/payments/types';
import { useUpdatePaymentMethod } from '@/api/payments/update';
import { PhoneNumberElement } from '@/components/forms/phone-number-element';
import useStableCallback from '@/hooks/use-stable-callback';
import { StripeProvider } from '@/libs/stripe/stripe-provider';
import { useAuthStore } from '@/stores/auth-store-provider';
import { AnalyticsProps, UserInfoAddress } from '@/types';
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
  submit(skipAddUpdateInBackend?: boolean): Promise<string | undefined | null>;
  validate(skipUserCheck?: boolean): boolean;
};

export type CardFormValues = {
  name: string;
  phoneNumber: string;
};

export type PaymentMethodUpdateProps = AnalyticsProps & {
  existingPaymentMethod?: PaymentMethod | null;
  showOnlyCard?: boolean;
  isLoading?: boolean;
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
  isLoading: isLoadingProp,
  existingPaymentMethod,
  analyticsContext = {},
  analyticsParentId = 'Payment Method'
}: PaymentMethodUpdateProps) {
  const authStore = useAuthStore();
  const { i18n } = useLingui();
  const { mutateAsync: createPaymentMethod } = useCreatePaymentMethod();
  const { mutateAsync: updatePaymentMethod } = useUpdatePaymentMethod();
  const user = authStore.useTracked.user();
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
      const latestUser = authStore.get.user();
      if ((!skipUserCheck && !latestUser) || !stripe || !elements) {
        return false;
      }

      const card = elements.getElement(CardElement);

      if (!card || error || !cardComplete) {
        card?.focus();
        return false;
      }

      return true;
    },
    [authStore.get, cardComplete, elements, error, stripe]
  );

  const handleSubmit = useCallback(
    async (skipAddUpdateInBackend?: boolean) => {
      if (!handleValidate()) {
        return;
      }

      const card = elements?.getElement(CardElement);

      const latestUser = authStore.get.user();

      if (card && stripe && !isLoading && latestUser) {
        setIsLoading(true);

        analytics.track(
          'Click',
          {
            element_id: 'payment-method-submit',
            type: 'BUTTON',
            parent_id: analyticsParentId,
            campaign_id: analyticsContext.campaign_id,
            context: {
              ...analyticsContext,
              is_update: !!existingPaymentMethod
            }
          },
          analyticsContext.campaign_data
        );

        const payload = await stripe.createPaymentMethod({
          type: 'card',
          card,
          billing_details: {
            email: latestUser.email,
            name: formContext.getValues('name') ?? '',
            phone: formContext.getValues('phoneNumber') ?? ''
          }
        });

        setIsLoading(false);

        if (payload.error) {
          setError(payload.error);
          return;
        }

        const stripeCard = payload.paymentMethod;

        if (stripeCard) {
          if (existingPaymentMethod) {
            if (!skipAddUpdateInBackend) {
              await updatePaymentMethod({
                paymentMethodId: stripeCard.id,
                email: latestUser.email
              });
            }
            analytics.track(
              'Payment Method Updated',
              {
                element_id: 'payment-method-form',
                type: 'FORM',
                parent_id: analyticsParentId,
                campaign_id: analyticsContext.campaign_id,
                context: {
                  ...analyticsContext,
                  brand: stripeCard.card?.brand
                }
              },
              analyticsContext.campaign_data
            );
          } else {
            if (!skipAddUpdateInBackend) {
              await createPaymentMethod({
                paymentMethodId: stripeCard.id,
                email: latestUser.email
              });
            }
            analytics.track(
              'Payment Method Created',
              {
                element_id: 'payment-method-form',
                type: 'FORM',
                parent_id: analyticsParentId,
                campaign_id: analyticsContext.campaign_id,
                context: {
                  ...analyticsContext,
                  brand: stripeCard.card?.brand
                }
              },
              analyticsContext.campaign_data
            );
          }
        }

        return stripeCard.id;
      }
    },
    [
      handleValidate,
      elements,
      authStore.get,
      stripe,
      isLoading,
      analyticsParentId,
      analyticsContext,
      existingPaymentMethod,
      formContext,
      updatePaymentMethod,
      createPaymentMethod
    ]
  );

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
          onClick={() => {
            analytics.track('Click', {
              element_id: 'payment-name-input',
              type: 'INPUT',
              parent_id: analyticsParentId,
              campaign_id: analyticsContext.campaign_id,
              context: analyticsContext
            });
          }}
        />
      )}
      <MuiCardElement
        options={{ value: { postalCode: address?.zipcode ?? '' } }}
        error={error}
        onChange={(event) => {
          setError(event.error);
          setCardComplete(event.complete);
        }}
        isLoading={isLoadingProp || isLoading}
        onFocus={() => {
          analytics.track('Click', {
            element_id: 'card-element-input',
            type: 'TEXT',
            parent_id: analyticsParentId,
            campaign_id: analyticsContext.campaign_id,
            context: analyticsContext
          });
        }}
      />
      {!showOnlyCard && (
        <PhoneNumberElement
          placeholder={i18n.t({
            id: 'paymentMethod.phoneNumberPlaceholder',
            message: 'Phone Number'
          })}
          name="phoneNumber"
          onClick={() => {
            analytics.track('Click', {
              element_id: 'payment-phone-input',
              type: 'TEXT',
              parent_id: analyticsParentId,
              campaign_id: analyticsContext.campaign_id,
              context: analyticsContext
            });
          }}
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
