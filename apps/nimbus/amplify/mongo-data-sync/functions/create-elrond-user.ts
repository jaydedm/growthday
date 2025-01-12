import { env } from '$amplify/env/create-elrond-user';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AttributeType } from '@aws-sdk/client-cognito-identity-provider';
import { Context, Handler } from 'aws-lambda';
import { parseFullName, upsertUserProfile } from '../../functions/auth/utils';
import { appsyncClient } from '../../functions/utils/appsync-client';
import {
  createUser,
  findUserByEmail,
  updateUserAttributes
} from '../../functions/utils/cognito';
import { upsertExternalIdentifier } from '../../functions/utils/external-identifiers';
import { getEnvVarBySuffix } from '../../utils/get-env-var-by-suffix';
import { formatPhoneNumber } from '../utils/formatPhoneNumber';
import { retryWithBackoff } from '../utils/retryWithBackoff';

const USER_POOL_ID = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');
const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const CDN_URL = process.env.CDN_URL || 'https://d2e4f6qtfbb8d8.cloudfront.net';
const UPDATE_EXISTING_USERS = process.env.UPDATE_EXISTING_USERS || 'false';

export const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'create-user'
});

/**
 * Migrates an existing user from Mongo to Elrond
 * 1. Create a new Cognito user an complete the user attributes based
 * 2. Migrate firstPromoterId or create a new FirstPromoter account
 * 3. Update UserProfile from the Mongo
 * 4. Create CDN Image for the user profile and cover images(background)
 * 5. Create the user in RC and Braze
 */
export const handler: Handler<any, any> = async (
  event: any,
  context: Context
) => {
  logger.info('Received event', { event, context });
  // Get all the values from the input
  const {
    id,
    createTimestamp,
    updateTimestamp,
    deleteTimestamp,
    uuid,
    email,
    fullName,
    phoneNumber,
    countryCode,
    currentCoinCount,
    iso2,
    region,
    country,
    profileImageKey,
    stripePriceId,
    stripeCustomerId,
    stripeSubscriptionId,
    paymentSystem,
    firstPromoterCustomerId,
    firstPromoterAuthKey,
    subscriptionPlanName,
    level,
    paypalEmail,
    //keycloakUserUuid,
    demoUser,
    ianaTimezone,
    zipCode
    //appleSubscriptionId,
    //applePlanId,
    //subscriptionExpiry,
    //planFrequency,
    //kajabiUser,
    //trialPeriodEnd,
    //signupOfferId,
    //signupOfferName,
    //'profile.backgroundImageKey',
    //subscriptionPlatform,
    //giftSubscriptionBuyerEmail,
    //giftSubscriptionSignupToken,
    //signupType,
    //signupId,
    //campaignId,
    //ipAddress,
    //currentBadgeCount,
    //currentCertificateCount,
    //enterpriseUser,
    //flowId,
    //partnerId,
    //partnerSku,
    //partnerRenewalSku,
    //partnerSubscriptionId,
    //partnerSubscriptionPlanId,
    //partnerSubscriptionStart,
    //partnerSubscriptionRenewed,
    //teamId,
    //isSubscriptionCancelled,
    //isPartnerUser,
    //isTeamUser
  } = event;

  let backgroundImage: string = event['profile.backgroundImageKey'];
  logger.info('background Image', { backgroundImage });
  if (backgroundImage) {
    backgroundImage = backgroundImage.trim();
  }
  // Check for users that we want to throw out during migration because they are test accounts
  // or invalid users.  In these cases we log, but return successful so that they do not block
  // the migraion.
  // Validate email presence
  if (!isValidEmail(email)) {
    logger.warn('User does not have a valid email address', {
      uuid,
      email,
      event
    });
    return {
      email,
      message: `User does not have a valid email address  ${email}`
    };
  }
  // Skip test accounts
  if (
    email.includes('@yopmail') ||
    email.includes('@toptal') ||
    email.includes('@mailinator')
  ) {
    logger.warn('Skipping test email account', { uuid, email });
    return {
      email,
      message: 'Skipping test account'
    };
  }

  logger.info('Parsing name', { fullName });
  const { given_name, family_name, name } = parseFullName(fullName, logger);

  logger.info('Name', { given_name, family_name, name });
  // Collect various custom properties for Cognito
  let customUserProps: Record<string, string> = {};

  // Normalize and set phone number with country code
  const normalizedPhoneNumber = phoneNumber.trim();
  const normalizedCountryCode = countryCode.trim();
  if (normalizedPhoneNumber) {
    const phoneNum = formatPhoneNumber(
      normalizedPhoneNumber,
      normalizedCountryCode
    );

    if (phoneNum) {
      customUserProps['phone_number'] = phoneNum;
    }
  }

  let address: { [key: string]: string } = {};
  if (zipCode.trim().length > 0) {
    address['postal_code'] = zipCode.trim();
  }
  if (country.trim().length > 0) {
    address['country'] = country.trim();
  } else if (iso2.trim().length > 0) {
    address['country'] = iso2.trim();
  }

  let zoneinfo = ianaTimezone.trim();
  if (zoneinfo.length > 0) {
    customUserProps['zoneinfo'] = zoneinfo;
  }

  const userAttributes = {
    given_name,
    family_name,
    name,
    'custom:uuid': uuid,
    'custom:migrated_user': 'true',
    'custom:profile_completed': 'true',
    email,
    email_verified: 'true',
    ...customUserProps
  };

  logger.info('Mongo User Attributes', { userAttributes });
  // Looking for an existing User with this email address
  logger.info('findUserByEmail', { email, userPoolId: USER_POOL_ID });
  const existingUser = await retryWithBackoff(
    () => findUserByEmail({ email, userPoolId: USER_POOL_ID }),
    logger
  );

  logger.info('existingUser', { existingUser });

  let cognitoAttributes: AttributeType[] | undefined = [];
  let cognitoUserId = '';

  if (!existingUser) {
    // User does not exist in Cognito yet.
    logger.info('User not found for email, creating new user', {
      uuid,
      email,
      userAttributes
    });
    const newUser = await retryWithBackoff(
      () =>
        createUser(
          {
            email,
            userPoolId: USER_POOL_ID,
            createdAt: createTimestamp
          },
          userAttributes
        ),
      logger
    );

    logger.info('New User created.', { newUser });

    // Mark the users as confirmed

    if (newUser?.Username) {
      cognitoUserId = newUser?.Username;
    } else {
      logger.error('Unable to find Username for new user', {
        newUser
      });
      throw new Error('Unable to create the user!!');
    }
  } else if (UPDATE_EXISTING_USERS === 'true') {
    logger.info('Existing User found', { existingUser });
    if (existingUser?.Username) {
      cognitoUserId = existingUser?.Username;
      await retryWithBackoff(
        () =>
          updateUserAttributes(
            { userPoolId: USER_POOL_ID, username: cognitoUserId },
            userAttributes
          ),
        logger
      );
    } else {
      logger.error('Unable to find Username for user', {
        existingUser
      });
      throw new Error('Unable to find id for user!!');
    }
  }

  let badges = {};
  // If the user is a growthday account then grant the team badge
  if (email.includes('@growthday.com') || email.includes('@hpxlife.com')) {
    logger.info('Granting team badge to growthday user', { email });

    badges = {
      growthday: true
    };
  }

  logger.info('created timestamp', { createTimestamp });
  const createdDate = new Date(Number(createTimestamp)).toISOString();
  logger.info('created date ', { createdDate });

  let normalizedProfileImageKey = undefined;
  if (profileImageKey?.trim().length > 0) {
    normalizedProfileImageKey = profileImageKey.trim();
  }

  let normalizedBackgroundImage = undefined;
  if (backgroundImage?.trim().length > 0) {
    normalizedBackgroundImage = backgroundImage.trim();
  }

  logger.info('Profile Images', {
    normalizedProfileImageKey,
    normalizedBackgroundImage
  });

  // Create the initial UserProfile for the user in 3.0
  const profilePromise = upsertUserProfile(
    cognitoUserId,
    {
      badges,
      displayName: name,
      ...(normalizedProfileImageKey && {
        profileImage: {
          url: `${CDN_URL}/${encodeURIComponent(normalizedProfileImageKey)}`
        }
      }),
      ...(normalizedBackgroundImage && {
        cover: {
          url: `${CDN_URL}/${encodeURIComponent(normalizedBackgroundImage)}`
        }
      })
    },
    appsyncClient,
    logger,
    createdDate
  );

  const identifierPromises: Promise<void>[] = [
    upsertExternalIdentifier(cognitoUserId, 'UUID', uuid, logger),
    upsertExternalIdentifier(cognitoUserId, 'EMAIL', email, logger)
  ];

  // Add Stripe ID upsert if it exists
  const normalizedStripeId = stripeCustomerId.trim();
  if (normalizedStripeId) {
    logger.info('Stripe Id exists for user', { normalizedStripeId });
    identifierPromises.push(
      upsertExternalIdentifier(
        cognitoUserId,
        'STRIPE_GROWTHDAYINC',
        normalizedStripeId,
        logger
      )
    );
  }

  // Wait for the profile and external identifiers to be created
  await Promise.all([profilePromise, ...identifierPromises]);

  return {
    cognitoUserId,
    userPoolId: USER_POOL_ID,
    ...event,
    given_name,
    family_name,
    name,
    ...customUserProps
  };
};

/**
 */
export function isValidEmail(email: string): boolean {
  if (!email) {
    return false;
  }

  const disallowedCharacters = [
    ' ',
    '!',
    '#',
    '$',
    '%',
    '^',
    '&',
    '*',
    '(',
    ')',
    '=',
    '{',
    '}',
    '[',
    ']',
    '|',
    '\\',
    ';',
    ':',
    '"',
    "'",
    '<',
    '>',
    ',',
    '/',
    '?',
    '`',
    '~'
  ];

  for (const char of disallowedCharacters) {
    if (email.includes(char)) {
      return false;
    }
  }

  const emailRegex = /^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
}
