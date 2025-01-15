import { env } from '$amplify/env/update-referral-profile';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { assertAuthValidation } from '../../utils/validations';
import { upsertReferralProfile } from './utils';

const logger = new Logger({
  serviceName: 'UpdateReferralProfileHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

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

      const { paypalEmail, referralCode } = event.arguments;

      if (!paypalEmail && !referralCode) {
        logger.error(
          `Missing parameters: ${!paypalEmail ? 'paypalEmail ' : ''}${
            !referralCode ? 'referralCode' : ''
          }`
        );
        throw new Error('MISSING_PARAMETERS');
      }

      const { username } = event.identity as AppSyncIdentityCognito;

      return upsertReferralProfile(
        { username, paypalEmail, referralCode },
        logger
      );
    } catch (error) {
      logger.error('Error in UpdateReferralProfile handler', { error });
      throw error;
    }
  };
