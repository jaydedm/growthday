import * as cdk from 'aws-cdk-lib';
import * as stepfunctions from 'aws-cdk-lib/aws-stepfunctions';

type CsvInputPayloadType = {
  [key: string]: ReturnType<typeof stepfunctions.JsonPath.stringAt>;
};

// Define the CSV input payload for all CSV fields listed in CSV_MAP_PARAMETERS
export const CSV_INPUT_PAYLOAD: CsvInputPayloadType = {
  id: stepfunctions.JsonPath.stringAt('$.id'),
  createTimestamp: stepfunctions.JsonPath.stringAt('$.createTimestamp'),
  updateTimestamp: stepfunctions.JsonPath.stringAt('$.updateTimestamp'),
  deleteTimestamp: stepfunctions.JsonPath.stringAt('$.deleteTimestamp'),
  uuid: stepfunctions.JsonPath.stringAt('$.uuid'),
  email: stepfunctions.JsonPath.stringAt('$.email'),
  fullName: stepfunctions.JsonPath.stringAt('$.fullName'),
  phoneNumber: stepfunctions.JsonPath.stringAt('$.phoneNumber'),
  countryCode: stepfunctions.JsonPath.stringAt('$.countryCode'),
  currentCoinCount: stepfunctions.JsonPath.stringAt('$.currentCoinCount'),
  iso2: stepfunctions.JsonPath.stringAt('$.iso2'),
  region: stepfunctions.JsonPath.stringAt('$.region'),
  country: stepfunctions.JsonPath.stringAt('$.country'),
  profileImageKey: stepfunctions.JsonPath.stringAt('$.profileImageKey'),
  stripePriceId: stepfunctions.JsonPath.stringAt('$.stripePriceId'),
  stripeCustomerId: stepfunctions.JsonPath.stringAt('$.stripeCustomerId'),
  stripeSubscriptionId: stepfunctions.JsonPath.stringAt(
    '$.stripeSubscriptionId'
  ),
  paymentSystem: stepfunctions.JsonPath.stringAt('$.paymentSystem'),
  firstPromoterCustomerId: stepfunctions.JsonPath.stringAt(
    '$.firstPromoterCustomerId'
  ),
  firstPromoterAuthKey: stepfunctions.JsonPath.stringAt(
    '$.firstPromoterAuthKey'
  ),
  subscriptionPlanName: stepfunctions.JsonPath.stringAt(
    '$.subscriptionPlanName'
  ),
  level: stepfunctions.JsonPath.stringAt('$.level'),
  paypalEmail: stepfunctions.JsonPath.stringAt('$.paypalEmail'),
  keycloakUserUuid: stepfunctions.JsonPath.stringAt('$.keycloakUserUuid'),
  demoUser: stepfunctions.JsonPath.stringAt('$.demoUser'),
  ianaTimezone: stepfunctions.JsonPath.stringAt('$.ianaTimezone'),
  zipCode: stepfunctions.JsonPath.stringAt('$.zipCode'),
  appleSubscriptionId: stepfunctions.JsonPath.stringAt('$.appleSubscriptionId'),
  applePlanId: stepfunctions.JsonPath.stringAt('$.applePlanId'),
  subscriptionExpiry: stepfunctions.JsonPath.stringAt('$.subscriptionExpiry'),
  planFrequency: stepfunctions.JsonPath.stringAt('$.planFrequency'),
  kajabiUser: stepfunctions.JsonPath.stringAt('$.kajabiUser'),
  trialPeriodEnd: stepfunctions.JsonPath.stringAt('$.trialPeriodEnd'),
  signupOfferId: stepfunctions.JsonPath.stringAt('$.signupOfferId'),
  signupOfferName: stepfunctions.JsonPath.stringAt('$.signupOfferName'),
  'profile.backgroundImageKey': stepfunctions.JsonPath.stringAt(
    '$.profile.backgroundImageKey'
  ),
  subscriptionPlatform: stepfunctions.JsonPath.stringAt(
    '$.subscriptionPlatform'
  ),
  giftSubscriptionBuyerEmail: stepfunctions.JsonPath.stringAt(
    '$.giftSubscriptionBuyerEmail'
  ),
  giftSubscriptionSignupToken: stepfunctions.JsonPath.stringAt(
    '$.giftSubscriptionSignupToken'
  ),
  signupType: stepfunctions.JsonPath.stringAt('$.signupType'),
  signupId: stepfunctions.JsonPath.stringAt('$.signupId'),
  campaignId: stepfunctions.JsonPath.stringAt('$.campaignId'),
  ipAddress: stepfunctions.JsonPath.stringAt('$.ipAddress'),
  currentBadgeCount: stepfunctions.JsonPath.stringAt('$.currentBadgeCount'),
  currentCertificateCount: stepfunctions.JsonPath.stringAt(
    '$.currentCertificateCount'
  ),
  enterpriseUser: stepfunctions.JsonPath.stringAt('$.enterpriseUser'),
  flowId: stepfunctions.JsonPath.stringAt('$.flowId'),
  partnerId: stepfunctions.JsonPath.stringAt('$.partnerId'),
  partnerSku: stepfunctions.JsonPath.stringAt('$.partnerSku'),
  partnerRenewalSku: stepfunctions.JsonPath.stringAt('$.partnerRenewalSku'),
  partnerSubscriptionId: stepfunctions.JsonPath.stringAt(
    '$.partnerSubscriptionId'
  ),
  partnerSubscriptionPlanId: stepfunctions.JsonPath.stringAt(
    '$.partnerSubscriptionPlanId'
  ),
  partnerSubscriptionStart: stepfunctions.JsonPath.stringAt(
    '$.partnerSubscriptionStart'
  ),
  partnerSubscriptionRenewed: stepfunctions.JsonPath.stringAt(
    '$.partnerSubscriptionRenewed'
  ),
  teamId: stepfunctions.JsonPath.stringAt('$.teamId'),
  isSubscriptionCancelled: stepfunctions.JsonPath.stringAt(
    '$.isSubscriptionCancelled'
  ),
  isPartnerUser: stepfunctions.JsonPath.stringAt('$.isPartnerUser'),
  isTeamUser: stepfunctions.JsonPath.stringAt('$.isTeamUser')
};

export const CSV_MAP_PARAMETERS: { [key: string]: string } = {
  'id.$': '$$.Map.Item.Value.id',
  'createTimestamp.$': '$$.Map.Item.Value.createTimestamp',
  'updateTimestamp.$': '$$.Map.Item.Value.updateTimestamp',
  'deleteTimestamp.$': '$$.Map.Item.Value.deleteTimestamp',
  'uuid.$': '$$.Map.Item.Value.uuid',
  'email.$': '$$.Map.Item.Value.email',
  'fullName.$': '$$.Map.Item.Value.fullName',
  'phoneNumber.$': '$$.Map.Item.Value.phoneNumber',
  'countryCode.$': '$$.Map.Item.Value.countryCode',
  'currentCoinCount.$': '$$.Map.Item.Value.currentCoinCount',
  'iso2.$': '$$.Map.Item.Value.iso2',
  'region.$': '$$.Map.Item.Value.region',
  'country.$': '$$.Map.Item.Value.country',
  'profileImageKey.$': '$$.Map.Item.Value.profileImageKey',
  'stripePriceId.$': '$$.Map.Item.Value.stripePriceId',
  'stripeCustomerId.$': '$$.Map.Item.Value.stripeCustomerId',
  'stripeSubscriptionId.$': '$$.Map.Item.Value.stripeSubscriptionId',
  'paymentSystem.$': '$$.Map.Item.Value.paymentSystem',
  'firstPromoterCustomerId.$': '$$.Map.Item.Value.firstPromoterCustomerId',
  'firstPromoterAuthKey.$': '$$.Map.Item.Value.firstPromoterAuthKey',
  'subscriptionPlanName.$': '$$.Map.Item.Value.subscriptionPlanName',
  'level.$': '$$.Map.Item.Value.level',
  'paypalEmail.$': '$$.Map.Item.Value.paypalEmail',
  'keycloakUserUuid.$': '$$.Map.Item.Value.keycloakUserUuid',
  'demoUser.$': '$$.Map.Item.Value.demoUser',
  'ianaTimezone.$': '$$.Map.Item.Value.ianaTimezone',
  'zipCode.$': '$$.Map.Item.Value.zipCode',
  'appleSubscriptionId.$': '$$.Map.Item.Value.appleSubscriptionId',
  'applePlanId.$': '$$.Map.Item.Value.applePlanId',
  'subscriptionExpiry.$': '$$.Map.Item.Value.subscriptionExpiry',
  'planFrequency.$': '$$.Map.Item.Value.planFrequency',
  'kajabiUser.$': '$$.Map.Item.Value.kajabiUser',
  'trialPeriodEnd.$': '$$.Map.Item.Value.trialPeriodEnd',
  'signupOfferId.$': '$$.Map.Item.Value.signupOfferId',
  'signupOfferName.$': '$$.Map.Item.Value.signupOfferName',
  'profile.backgroundImageKey.$':
    '$$.Map.Item.Value.profile.backgroundImageKey',
  'subscriptionPlatform.$': '$$.Map.Item.Value.subscriptionPlatform',
  'giftSubscriptionBuyerEmail.$':
    '$$.Map.Item.Value.giftSubscriptionBuyerEmail',
  'giftSubscriptionSignupToken.$':
    '$$.Map.Item.Value.giftSubscriptionSignupToken',
  'signupType.$': '$$.Map.Item.Value.signupType',
  'signupId.$': '$$.Map.Item.Value.signupId',
  'campaignId.$': '$$.Map.Item.Value.campaignId',
  'ipAddress.$': '$$.Map.Item.Value.ipAddress',
  'currentBadgeCount.$': '$$.Map.Item.Value.currentBadgeCount',
  'currentCertificateCount.$': '$$.Map.Item.Value.currentCertificateCount',
  'enterpriseUser.$': '$$.Map.Item.Value.enterpriseUser',
  'flowId.$': '$$.Map.Item.Value.flowId',
  'partnerId.$': '$$.Map.Item.Value.partnerId',
  'partnerSku.$': '$$.Map.Item.Value.partnerSku',
  'partnerRenewalSku.$': '$$.Map.Item.Value.partnerRenewalSku',
  'partnerSubscriptionId.$': '$$.Map.Item.Value.partnerSubscriptionId',
  'partnerSubscriptionPlanId.$': '$$.Map.Item.Value.partnerSubscriptionPlanId',
  'partnerSubscriptionStart.$': '$$.Map.Item.Value.partnerSubscriptionStart',
  'partnerSubscriptionRenewed.$':
    '$$.Map.Item.Value.partnerSubscriptionRenewed',
  'teamId.$': '$$.Map.Item.Value.teamId',
  'isSubscriptionCancelled.$': '$$.Map.Item.Value.isSubscriptionCancelled',
  'isPartnerUser.$': '$$.Map.Item.Value.isPartnerUser',
  'isTeamUser.$': '$$.Map.Item.Value.isTeamUser'
};

export const STEP_RETRY_CONFIG = {
  errors: [
    'Lambda.ServiceException',
    'Lambda.AWSLambdaException',
    'Lambda.SdkClientException',
    'Lambda.TooManyRequestsException'
  ],
  interval: cdk.Duration.seconds(120),
  maxAttempts: 1,
  backoffRate: 2
};
