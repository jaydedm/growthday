import { I18n } from '@lingui/core';

export function getPaymentMethodError({
  i18n,
  error,
  defaultMessage
}: {
  i18n: I18n;
  error: any;
  defaultMessage?: string;
}) {
  const errorMessage = error.message?.toLowerCase() ?? '';
  if (errorMessage) {
    if (
      errorMessage.includes('invalid_tax_location') ||
      errorMessage.includes('customer_tax_location_invalid')
    ) {
      return i18n.t('payment-method.errors.invalid-tax-location');
    }
    if (errorMessage.includes('payment_method_not_available')) {
      return i18n.t('payment-method.errors.payment-method-not-available');
    }
    if (errorMessage.includes('payment_method_invalid')) {
      return i18n.t('payment-method.errors.payment-method-invalid');
    }
    if (errorMessage.includes('card_declined')) {
      return i18n.t('payment-method.errors.card-declined');
    }
    if (errorMessage.includes('expired_card')) {
      return i18n.t('payment-method.errors.expired-card');
    }
    if (errorMessage.includes('incorrect_cvc')) {
      return i18n.t('payment-method.errors.incorrect-cvc');
    }
    if (errorMessage.includes('incorrect_number')) {
      return i18n.t('payment-method.errors.incorrect-card-number');
    }
    if (errorMessage.includes('processing_error')) {
      return i18n.t('payment-method.errors.processing-error');
    }
    if (errorMessage.includes('insufficient_funds')) {
      return i18n.t('payment-method.errors.insufficient-funds');
    }

    if (errorMessage.includes('rate_limit')) {
      return i18n.t('payment-method.errors.rate-limit');
    }

    if (errorMessage.includes('payment_method_attach_failed')) {
      return i18n.t('payment-method.errors.attach-failed');
    }
    if (errorMessage.includes('payment_method_detach_failed')) {
      return i18n.t('payment-method.errors.detach-failed');
    }
    if (errorMessage.includes('payment_method_update_failed')) {
      return i18n.t('payment-method.errors.update-failed');
    }
    if (errorMessage.includes('payment_method_create_failed')) {
      return i18n.t('payment-method.errors.create-failed');
    }
  }

  return defaultMessage;
}
