// @ts-ignore
import { env } from '$amplify/env/join-referral-program';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { getUserAttributes } from '../../utils/cognito';
import { firstPromoterAxios } from '../../utils/first-promoter';
import { assertAuthValidation } from '../../utils/validations';

const logger = new Logger({
  serviceName: 'UpdateReferralProfileHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

/**
 * Lambda handler for updating the referral profile.
 *
 * @param event - The event object containing the arguments for updating the referral profile.
 * @returns The updated referral profile including the referral code and PayPal email.
 * @throws Will throw an error if the API key is not found, the user is unauthenticated, or required parameters are missing.
 */
export const handler: Schema['updateReferralProfile']['functionHandler'] =
  async (event) => {
    logger.info('UpdateReferralProfile handler started');

    try {
      assertAuthValidation(event);
      const { username } = event.identity as AppSyncIdentityCognito;

      logger.debug('Fetching user attributes', { username, userPoolId });

      const userAttributes = await getUserAttributes({
        userPoolId,
        username
      });

      const { 'custom:first_promoter_id': firstPromoterId } = userAttributes;

      if (!firstPromoterId) {
        logger.error('First promoter ID not found in user attributes');
        throw new Error('FIRST_PROMOTER_ID_NOT_FOUND');
      }

      const { paypalEmail, referralCode } = event.arguments;

      if (!paypalEmail && !referralCode) {
        logger.error(
          `Missing parameters: ${!paypalEmail ? 'paypalEmail ' : ''}${
            !referralCode ? 'referralCode' : ''
          }`
        );
        throw new Error('MISSING_PARAMETERS');
      }

      const params = {
        id: firstPromoterId,
        ...(paypalEmail ? { paypal_email: paypalEmail } : {}),
        ...(referralCode ? { new_ref_id: referralCode } : {})
      };

      logger.debug('Sending request to FirstPromoter API');

      const { data } = await firstPromoterAxios.put(
        '/promoters/update',
        params
      );

      const result = {
        referralCode: data.default_ref_id,
        paypalEmail: data.profile.paypal_email
      };
      logger.info('Handler completed successfully', {
        referralCode: result.referralCode
      });
      return result;
    } catch (error) {
      logger.error('Error in UpdateReferralProfile handler', { error });
      throw error;
    }
  };
