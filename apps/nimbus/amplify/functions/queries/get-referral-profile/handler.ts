import { env } from '$amplify/env/get-referral-profile';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { getExternalIdentifierQuery } from '../../utils/external-identifiers';
import { firstPromoterAxios } from '../../utils/first-promoter';
import { assertAuthValidation } from '../../utils/validations';

const logger = new Logger({
  serviceName: 'GetReferralProfileHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

/**
 * Handler for retrieving referral profile information from FirstPromoter.
 *
 * @param event - The event object containing details about the request.
 * @returns An object containing the referral code and PayPal email.
 * @throws Will throw an error if the FirstPromoter API key is not found or if the request is unauthenticated.
 *
 */
export const handler: Schema['getReferralProfile']['functionHandler'] = async (
  event
) => {
  logger.info('GetReferralProfileHandler started');

  try {
    assertAuthValidation(event);
    const { username } = event.identity as AppSyncIdentityCognito;

    logger.debug('Fetching user attributes from Cognito', {
      username,
      userPoolId
    });

    const externalIdentifiers = await getExternalIdentifierQuery(
      {
        owner: username,
        type: { eq: 'FIRST_PROMOTER' }
      },
      logger
    );

    const firstPromoterId = externalIdentifiers?.[0]?.externalIdentifier;

    if (!firstPromoterId) {
      logger.error('First promoter ID not found in user attributes');
      throw new Error('FIRST_PROMOTER_ID_NOT_FOUND');
    }

    const params = { id: firstPromoterId };

    logger.debug('Sending request to FirstPromoter API');
    const { data } = await firstPromoterAxios.get('/promoters/show', {
      params
    });

    const result = {
      referralCode: data.default_ref_id,
      paypalEmail: data.profile.paypal_email
    };
    logger.info('Handler completed successfully', {
      referralCode: result.referralCode
    });
    return result;
  } catch (error) {
    logger.error('Error in GetReferralProfile handler', { error });
    throw error;
  }
};
