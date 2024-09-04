import { env } from '$amplify/env/join-referral-program';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { getUserAttributes, updateUserAttributes } from '../../utils/cognito';
import { firstPromoterAxios } from '../../utils/first-promoter';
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
    // Step 1: Validate authentication & arguments

    assertAuthValidation(event);

    const { paypalEmail } = event.arguments;

    if (!paypalEmail) {
      logger.error('PayPal email is required');
      throw new Error('PAYPAL_EMAIL_REQUIRED');
    }

    const { username } = event.identity as AppSyncIdentityCognito;

    logger.debug('Fetching user attributes', { username, userPoolId });

    // Step 2: Fetch user attributes from Cognito and check if user has already joined the referral program

    const userAttributes = await getUserAttributes({
      userPoolId,
      username
    });

    let {
      'custom:first_promoter_id': firstPromoterId,
      'custom:uuid': customUuid,
      email,
      given_name = '',
      family_name = ''
    } = userAttributes;

    if (firstPromoterId) {
      logger.error('Referral program already joined', { firstPromoterId });
      throw new Error('REFERRAL_ID_EXISTS');
    }

    let firstPromoterUser: any;

    try {
      // Step 3: Attempt to find existing promoter with the user's email
      logger.debug('Attempting to find existing promoter with email');
      const { data: existingUser } = await firstPromoterAxios.get(
        '/promoters/show',
        {
          params: { promoter_email: email }
        }
      );
      firstPromoterUser = existingUser;
    } catch {}

    if (firstPromoterUser) {
      // Step 4: If promoter exists, update their PayPal email
      logger.debug(
        'Email already exists in firstpromoter, updating with new paypal email'
      );
      const { data: updatedUser } = await firstPromoterAxios.put(
        '/promoters/update',
        {
          id: firstPromoterUser.id,
          paypal_email: paypalEmail,
          first_name: given_name,
          last_name: family_name,
          ...(!firstPromoterUser.cust_id ? { new_cust_id: customUuid } : {})
        }
      );

      firstPromoterUser = updatedUser;
    } else {
      // Step 5: If promoter doesn't exist, create a new promoter user
      logger.debug('Creating new user in firstpromoter');
      const { data: newUser } = await firstPromoterAxios.post(
        '/promoters/create',
        {
          cust_id: customUuid,
          email,
          paypal_email: paypalEmail,
          first_name: given_name,
          last_name: family_name
        }
      );
      firstPromoterUser = newUser;
    }

    if (!firstPromoterUser) {
      logger.error('Referral program cannot be joined right now');
      throw new Error('REFERRAL_JOIN_ERROR');
    }

    // Step 6: Update user attributes in Cognito with new promoter ID
    logger.debug('Updating user attributes in Cognito');
    await updateUserAttributes(
      { userPoolId, username },
      {
        'custom:first_promoter_id': firstPromoterUser.id.toString()
      }
    );

    const result = {
      referralCode: firstPromoterUser.default_ref_id,
      paypalEmail: firstPromoterUser.profile.paypal_email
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
