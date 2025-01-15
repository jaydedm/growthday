import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { setupFirstpromoterAccount } from '../../auth/utils';
import { getUserAttributes } from '../../utils/cognito';
import { getExternalIdentifierQuery } from '../../utils/external-identifiers';

const userPoolId = getEnvVarBySuffix(process.env, 'AUTH_USERPOOL_ID');

export async function upsertReferralProfile(
  {
    username,
    paypalEmail,
    referralCode
  }: {
    username: string;
    paypalEmail?: string | null;
    referralCode?: string | null;
  },
  logger: Logger
) {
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

  const existingFirstPromoterId = externalIdentifiers?.[0]?.externalIdentifier;

  let {
    'custom:uuid': customUuid,
    email,
    given_name = '',
    family_name = ''
  } = userAttributes;

  const uuid = customUuid || username;

  const firstPromoterUser = await setupFirstpromoterAccount(
    {
      firstPromoterId: existingFirstPromoterId,
      email,
      userName: username,
      customUuid: uuid,
      lastName: family_name,
      firstName: given_name,
      paypalEmail,
      referralCode
    },
    logger
  );

  if (!firstPromoterUser) {
    logger.error('Referral program cannot be joined/updated right now');
    throw new Error('REFERRAL_UPDATE_ERROR');
  }

  const result = {
    referralCode: firstPromoterUser.default_ref_id,
    paypalEmail: firstPromoterUser.profile?.paypal_email || paypalEmail || null
  };

  logger.info('Handler completed successfully', {
    referralCode: result.referralCode
  });

  return result;
}
