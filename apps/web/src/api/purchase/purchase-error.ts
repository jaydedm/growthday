import { getPaymentMethodError } from '@/api/payments/payment-method-error';
import { I18n } from '@lingui/core';

export function getPurchaseErrorMessage({
  i18n,
  error,
  defaultMessage
}: {
  i18n: I18n;
  error: any;
  defaultMessage?: string;
}) {
  // Handle known error types from our system
  switch (error?.message) {
    case 'UNAUTHORIZED':
      return i18n.t('purchase.errors.unauthorized');

    case 'NO_PRODUCTS':
      return i18n.t('purchase.errors.no-products');

    case 'STRIPE_NOT_INITIALIZED':
      return i18n.t('purchase.errors.stripe-not-initialized');

    case 'PAYMENT_VERIFICATION_FAILED':
      return i18n.t('purchase.errors.payment-verification-failed');
  }

  const paymentError = getPaymentMethodError({
    i18n,
    error,
    defaultMessage
  });

  if (paymentError) {
    return paymentError;
  }

  // Handle Stripe error types
  // Reference: https://stripe.com/docs/error-codes
  if (error instanceof Error && error.message) {
    if (error.message.includes('payment_method_not_available')) {
      return i18n.t('purchase.errors.payment-method-not-available');
    }
    if (error.message.includes('payment_method_invalid')) {
      return i18n.t('purchase.errors.payment-method-invalid');
    }
    if (error.message.includes('payment_method_missing')) {
      return i18n.t('purchase.errors.payment-method-missing');
    }

    if (error.message.includes('card_declined')) {
      return i18n.t('purchase.errors.card-declined');
    }
    if (error.message.includes('expired_card')) {
      return i18n.t('purchase.errors.expired-card');
    }
    if (error.message.includes('incorrect_cvc')) {
      return i18n.t('purchase.errors.incorrect-cvc');
    }
    if (error.message.includes('incorrect_number')) {
      return i18n.t('purchase.errors.incorrect-card-number');
    }
    if (error.message.includes('processing_error')) {
      return i18n.t('purchase.errors.processing-error');
    }
    if (error.message.includes('insufficient_funds')) {
      return i18n.t('purchase.errors.insufficient-funds');
    }

    if (error.message.includes('authentication_required')) {
      return i18n.t('purchase.errors.authentication-required');
    }
    if (error.message.includes('requires_action')) {
      return i18n.t('purchase.errors.requires-action');
    }
    if (error.message.includes('requires_payment_method')) {
      return i18n.t('purchase.errors.requires-payment-method');
    }

    if (error.message.includes('rate_limit')) {
      return i18n.t('purchase.errors.rate-limit');
    }

    if (error.message.includes('setup_intent_authentication_failure')) {
      return i18n.t('purchase.errors.sca-authentication-failed');
    }
    if (error.message.includes('payment_intent_authentication_failure')) {
      return i18n.t('purchase.errors.sca-authentication-failed');
    }

    if (error.message.includes('api_connection_error')) {
      return i18n.t('purchase.errors.connection-error');
    }
    if (error.message.includes('api_error')) {
      return i18n.t('purchase.errors.api-error');
    }
  }

  return defaultMessage;
}
