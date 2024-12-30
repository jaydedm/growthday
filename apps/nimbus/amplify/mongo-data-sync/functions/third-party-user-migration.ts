import { env } from '$amplify/env/third-party-user-migration';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Context, Handler } from 'aws-lambda';
import { setupFirstpromoterAccount } from '../../functions/auth/utils';
import {
  SyncBrazeUserAttributes,
  syncBrazeUserAttributes
} from '../../functions/utils/braze';
import {
  createExternalIdentifierQuery,
  getExternalIdentifierQuery
} from '../../functions/utils/external-identifiers';
import {
  getCustomerInfo,
  RevenueCatAttribute,
  RevenueCatAttributes,
  updateSubscriberAttributes
} from '../../functions/utils/revenue-cat';
import { getEnvVarBySuffix } from '../../utils/get-env-var-by-suffix';
import { retryWithBackoff } from '../utils/retryWithBackoff';

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const USER_POOL_ID = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');
const BRAZE_API_KEY = process.env.BRAZE_API_KEY; //await getSSMParameter(`/shared/braze/api-key`);

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'third-party-user-migration'
});

// Migrate the user to RevenueCat and Braze.
export const handler: Handler<any, any> = async (
  event: any,
  context: Context
) => {
  logger.info('Received event', { event, context });
  // Get all the values from the input
  const {
    cognitoUserId,
    createTimestamp,
    given_name,
    family_name,
    name,
    uuid,
    email,
    phone_number,
    iso2,
    region,
    country,
    ianaTimezone,
    zipCode
  } = event;

  if (!uuid || !cognitoUserId) {
    // Skip empty user
    logger.warn('User missing skipping invocatation');
    return {};
  }

  await updateRevenueCat(uuid, email, name, phone_number);
  await migrateFirstPromoterId(
    cognitoUserId,
    email,
    given_name,
    family_name,
    uuid
  );

  const attributes: SyncBrazeUserAttributes = {
    external_id: uuid,
    email: email,
    date_of_first_session: new Date(Number(createTimestamp)).toISOString()
  };

  if (phone_number && phone_number.trim().length > 3) {
    attributes.phone = phone_number;
  }

  if (given_name && given_name.trim().length > 0) {
    attributes.first_name = given_name;
  }

  if (family_name && family_name.trim().length > 0) {
    attributes.last_name = family_name;
  }

  if (ianaTimezone && ianaTimezone.trim().length > 0) {
    attributes.time_zone = ianaTimezone;
  }

  // Retrieve the Braze User
  await syncBrazeUserAttributes(attributes, BRAZE_API_KEY ?? '', logger);
  return {};
};

async function migrateFirstPromoterId(
  cognitoUserId: any,
  email: any,
  given_name: any,
  family_name: any,
  uuid: any
) {
  const externalIdentifiers = await retryWithBackoff(
    () =>
      getExternalIdentifierQuery(
        { owner: cognitoUserId, type: { eq: 'FIRST_PROMOTER' } },
        logger
      ),
    logger
  );

  let firstPromoterId = externalIdentifiers?.[0]?.externalIdentifier;

  // Check if 'firstPromoterId' exists in external identifiers
  if (!firstPromoterId) {
    logger.info('firstPromoterId not found in external identifiers');

    // Set First Promoter
    const firstPromoterUser = await setupFirstpromoterAccount(
      {
        email,
        firstName: given_name,
        lastName: family_name,
        customUuid: uuid,
        userName: cognitoUserId
      },
      logger
    );

    firstPromoterId = firstPromoterUser?.id?.toString?.();

    if (firstPromoterId) {
      logger.info('FP: Setting First Promoter ID', { firstPromoterId });
      await retryWithBackoff(
        () =>
          createExternalIdentifierQuery(
            {
              externalIdentifier: firstPromoterId!,
              owner: cognitoUserId,
              type: 'FIRST_PROMOTER'
            },
            logger
          ),
        logger
      );
    }
  }
  return firstPromoterId;
}

async function updateRevenueCat(
  uuid: string,
  email: string,
  name: string,
  phoneNumber: string
) {
  try {
    const rcUser = await getCustomerInfo(uuid);

    logger.info('getCustomerInfo response', { rcUser });
    let attributes: Record<
      RevenueCatAttributes | string,
      RevenueCatAttribute | null
    > = {};

    if (name) {
      attributes[RevenueCatAttributes.DISPLAY_NAME] = { value: name };
    }

    if (email) {
      attributes[RevenueCatAttributes.EMAIL] = { value: email };
    }

    if (phoneNumber) {
      attributes[RevenueCatAttributes.PHONE_NUMBER] = { value: phoneNumber };
    }

    logger.info('update rc attributes', { attributes });
    // Update the RC user with new attributes
    const res = await updateSubscriberAttributes(uuid, attributes);

    logger.info('RC attribute response', { response: res });
  } catch (error) {
    logger.info('error updating user from RevenueCat', { error });
  }
}
