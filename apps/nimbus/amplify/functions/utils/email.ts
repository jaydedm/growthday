import { Logger } from '@aws-lambda-powertools/logger';
import { brazeAxios } from './braze';
import { getDynamicConfig } from './statsig';

export enum EmailTemplatesEnum {
  '05_TEAMS_INVITE_NEW_USER' = '05_TEAMS_INVITE_NEW_USER',
  '05_TEAMS_INVITE_EXISTING_USER' = '05_TEAMS_INVITE_EXISTING_USER',
  '01_OTP_VERIFY' = '01_OTP_VERIFY',
  '01_RESET_PASSWORD' = '01_RESET_PASSWORD',
  '01_GIFT_INVITE' = '01_GIFT_INVITE',
  '01_GIFT_INVITE_EXISTING_USER' = '01_GIFT_INVITE_EXISTING_USER',
  '01_GIFT_PURCHASE_FAILURE' = '01_GIFT_PURCHASE_FAILURE',
  '01_GIFT_PURCHASE_SUMMARY' = '01_GIFT_PURCHASE_SUMMARY'
}

export async function getEmailTemplatesMapping(customUuid: string) {
  const { value } = await getDynamicConfig(
    { userID: customUuid },
    'braze_email_templates_mapping'
  );

  return value as Record<string, string>;
}

export async function sendBrazeEmail({
  templateName,
  properties,
  customUuid,
  logger
}: {
  templateName: EmailTemplatesEnum;
  customUuid: string;
  properties: Record<string, string | number | string[] | number[]>;
  logger: Logger;
}) {
  const emailTemplates = await getEmailTemplatesMapping(customUuid);
  const campaignId = emailTemplates[templateName as unknown as string];

  if (!campaignId) {
    logger.error('Braze template id not found in statsig config', {
      templateName,
      campaignId,
      customUuid,
      properties
    });
    throw new Error('MISSING_TEMPLATE_ID_IN_STATSIG');
  }

  const brazePayload = {
    campaign_id: campaignId,
    recipients: [
      {
        external_user_id: customUuid,
        trigger_properties: properties
      }
    ]
  };

  logger.debug('Sending email via Braze', {
    templateName,
    campaignId,
    customUuid,
    properties
  });

  try {
    const { data, status } = await brazeAxios.post(
      '/campaigns/trigger/send',
      brazePayload
    );

    logger.info('Successfully sent email', {
      templateName,
      campaignId,
      customUuid,
      properties
    });

    logger.debug('Braze API response', {
      status,
      responseData: data
    });
  } catch (error: any) {
    const { message, response: errorResponse } = error;

    logger.error('Failed to email via Braze', {
      templateName,
      errorMessage: message,
      customUuid,
      campaignId,
      properties,
      statusCode: errorResponse?.status
    });
    throw new Error('Failed to send email');
  }
}
