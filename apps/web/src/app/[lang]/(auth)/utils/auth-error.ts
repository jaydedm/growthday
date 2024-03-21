import { I18n } from '@lingui/core';

export function getAuthErrorMessage({
  i18n,
  error,
  defaultMessage,
}: {
  i18n: I18n;
  error: any;
  defaultMessage?: string;
}) {
  switch (error?.name) {
    case 'AutoSignInException':
      return i18n.t('auth-errors.auto-sign-in-exception');
    case 'InternalErrorException':
      return i18n.t('auth-errors.internal-error-exception');
    case 'TooManyRequestsException':
      return i18n.t('auth-errors.too-many-requests-exception');
    case 'UsernameExistsException':
      return i18n.t('auth-errors.account-exists-error');
  }

  switch (true) {
    case error?.message.includes('CAPTCHA_MISSING_ERROR'):
      return i18n.t('auth-errors.captcha-missing-error');
    case error?.message.includes('CAPTCHA_VERIFICATION_ERROR'):
      return i18n.t('auth-errors.captcha-verification-error');
    case error?.message.includes('ACCOUNT_EXISTS_ERROR'):
      return i18n.t('auth-errors.account-exists-error');
  }

  return defaultMessage;
}
