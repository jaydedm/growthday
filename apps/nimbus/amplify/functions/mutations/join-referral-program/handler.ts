import { env } from '$amplify/env/join-referral-program';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../data/resource';
import { assertAuthValidation } from '../../utils/validations';
import { upsertReferralProfile } from '../update-referral-profile/utils';

const logger = new Logger({
  serviceName: 'JoinReferralProgramHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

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

    return upsertReferralProfile({ username, paypalEmail }, logger);
  } catch (error) {
    logger.error('Error in JoinReferralProgram handler', { error });
    throw error;
  }
};
