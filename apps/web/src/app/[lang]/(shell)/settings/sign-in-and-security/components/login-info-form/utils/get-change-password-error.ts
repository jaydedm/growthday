import type { I18n } from '@lingui/core';
import { CognitoIdentityProviderServiceException } from '@aws-sdk/client-cognito-identity-provider';

/**
 * Get error message for change password email flow
 * @param error - Error raised by the mutation
 * @param i18n - i18n api for translating the error messages
 */
export function getChangePasswordError(error: unknown, i18n: I18n) {
  console.log(error, error instanceof CognitoIdentityProviderServiceException);
  if (error instanceof CognitoIdentityProviderServiceException) {
    switch (error.name) {
      case 'ForbiddenException': {
        return i18n.t('auth-errors.forbidden-error');
      }
      case 'InternalErrorException': {
        return i18n.t('auth-errors.internal-error-exception');
      }
      case 'NotAuthorizedException': {
        return i18n.t('auth-errors.incorrect-password');
      }
      default: {
        return i18n.t('error.something-went-wrong');
      }
    }
  } else {
    return i18n.t('error.something-went-wrong');
  }
}
