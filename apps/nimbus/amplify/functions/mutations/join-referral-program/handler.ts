import { env } from '$amplify/env/join-referral-program';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { setupFirstpromoterAccount } from '../../auth/utils';
import { getUserAttributes } from '../../utils/cognito';
import { getExternalIdentifierQuery } from '../../utils/external-identifiers';
import { assertAuthValidation } from '../../utils/validations';

const logger = new Logger({
  serviceName: 'JoinReferralProgramHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

/**
 * Lambda handler for joining the referral program.
 *
 * @param event - The event object containing the arguments for joining the referral program.
 * @returns The referral profile including the referral code and PayPal email.
 * @throws Will throw an error if the API key is not found, the user is unauthenticated, required parameters are missing, or the referral program is already joined.
 */
export const handler: Schema['joinReferralProgram']['functionHandler'] = async (
  event
) => {
  logger.info('JoinReferralProgram handler started');

  try {
    assertAuthValidation(event);

    const { paypalEmail } = event.arguments;

    if (!paypalEmail) {
      logger.error('PayPal email is required');
      throw new Error('PAYPAL_EMAIL_REQUIRED');
    }

    const { username } = event.identity as AppSyncIdentityCognito;

    logger.debug('Fetching user attributes', { username, userPoolId });

    const [userAttributes, externalIdentifiers] = await Promise.all([
      getUserAttributes({
        userPoolId,
        username
      }),
      getExternalIdentifierQuery(
        {
          owner: username,
          type: { eq: 'FIRST_PROMOTER' }
        },
        logger
      )
    ]);

    const firstPromoterId = externalIdentifiers?.[0]?.externalIdentifier;

    if (firstPromoterId) {
      logger.error('Referral program already joined', { firstPromoterId });
      throw new Error('REFERRAL_ID_EXISTS');
    }

    let {
      'custom:uuid': customUuid,
      email,
      given_name = '',
      family_name = ''
    } = userAttributes;

    const firstPromoterUser = await setupFirstpromoterAccount(
      {
        email,
        userName: username,
        customUuid,
        firstName: given_name,
        lastName: family_name
      },
      logger
    );

    if (!firstPromoterUser) {
      logger.error('Referral program cannot be joined right now');
      throw new Error('REFERRAL_JOIN_ERROR');
    }

    const result = {
      referralCode: firstPromoterUser.default_ref_id,
      paypalEmail: firstPromoterUser.profile?.paypal_email ?? ''
    };

    logger.info('Handler completed successfully', {
      referralCode: result.referralCode
    });
    return result;
  } catch (error) {
    logger.error('Error in JoinReferralProgram handler', { error });
    throw error;
  }
};
