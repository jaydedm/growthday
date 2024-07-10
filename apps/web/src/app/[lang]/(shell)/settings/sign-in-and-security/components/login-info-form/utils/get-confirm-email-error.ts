import type { I18n } from '@lingui/core';
import { CognitoIdentityProviderServiceException } from '@aws-sdk/client-cognito-identity-provider';

/**
 * Get error message for confirm email flow
 * @param error - Error raised by the mutation
 * @param i18n - i18n api for translating the error messages
 */
export function getConfirmEmailError(error: unknown, i18n: I18n) {
  if (error instanceof CognitoIdentityProviderServiceException) {
    switch (error.name) {
      case 'AliasExistsException': {
        return i18n.t('auth-errors.account-exists-error');
      }
      case 'CodeMismatchException': {
        return i18n.t('auth-errors.code-mismatch-error');
      }
      case 'ExpiredCodeException': {
        return i18n.t('auth-errors.code-expired-error');
      }
      case 'ForbiddenException': {
        return i18n.t('auth-errors.forbidden-error');
      }
      case 'InternalErrorException': {
        return i18n.t('auth-errors.internal-error-exception');
      }
      case 'NotAuthorizedException': {
        return i18n.t('auth-errors.not-authorized-error');
      }
      default: {
        return i18n.t('error.something-went-wrong');
      }
    }
  } else {
    return i18n.t('error.something-went-wrong');
  }
}
