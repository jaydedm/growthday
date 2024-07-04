import { AuthError } from '@aws-amplify/auth';
import type { I18n } from '@lingui/core';

/**
 * Get error message for change password email flow
 * @param error - Error raised by the mutation
 * @param i18n - i18n api for translating the error messages
 */
export function getChangePasswordError(error: unknown, i18n: I18n) {
  if (error instanceof AuthError) {
    switch (error.name) {
      case 'InvalidPasswordException': {
        return i18n.t('auth-errors.incorrect-password');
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
