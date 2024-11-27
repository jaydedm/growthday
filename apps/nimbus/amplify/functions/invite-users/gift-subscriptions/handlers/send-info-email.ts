import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Handler } from 'aws-lambda';
import { brazeAxios } from '../../../utils/braze';

const {
  APP_URL = 'http://localhost:3000',
  APP_ID,
  INFO_EMAIL_TEMPLATE_ID,
  EMAIL_FROM
} = process.env;

export interface SendInfoEmailInput {
  Username: string;
  UserAttributes: {
    Name: string;
    Value: string;
  }[];
}

export interface SendInfoEmailOutput {
  success: boolean;
}

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'send-info-email'
});

export const handler: Handler<SendInfoEmailInput, SendInfoEmailOutput> = async (
  event,
  context
) => {
  logger.addContext(context);
  logger.info('Received event', { event });

  const { Username, UserAttributes } = event;
  const email = UserAttributes.find((attr) => attr.Name === 'email')?.Value;
  const customUuid = UserAttributes.find(
    (attr) => attr.Name === 'custom:uuid'
  )?.Value;

  if (!email || !customUuid) {
    logger.error('Missing email or customUuid', { Username, UserAttributes });
    throw new Error('Missing email or customUuid');
  }

  logger.info(`Send Braze information email for userId: ${customUuid}`);

  const loginLink = `${APP_URL}/sign-in`;

  const body = {
    external_user_ids: [customUuid],
    messages: {
      email: {
        app_id: APP_ID,
        email_template_id: INFO_EMAIL_TEMPLATE_ID,
        from: EMAIL_FROM,
        email_type: 'transactional',
        trigger_properties: {
          loginLink
        }
      }
    }
  };

  try {
    const response = await brazeAxios.post('/messages/send', body);

    logger.info(`Successfully sent information email to userId: ${customUuid}`);
    logger.debug('Braze response', { response: response.data });

    return { success: true };
  } catch (error: any) {
    logger.error('Error sending Braze information email', {
      errorMessage: error.message,
      errorStack: error.stack,
      customUuid,
      body
    });
    throw error;
  }
};
