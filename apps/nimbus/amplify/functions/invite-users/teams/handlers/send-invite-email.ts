import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Handler } from 'aws-lambda';
import { brazeAxios } from '../../../utils/braze';
import { Buffer } from 'buffer';

const {
  APP_URL = 'http://localhost:3000',
  APP_ID,
  EMAIL_TEMPLATE_ID,
  EMAIL_FROM
} = process.env;

export interface SendEmailInput {
  uuid: string;
  email: string;
}

export interface SendEmailOutput {
  success: boolean;
}

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'send-email'
});

export const handler: Handler<SendEmailInput, SendEmailOutput> = async (
  event,
  context
) => {
  logger.addContext(context);
  logger.info('Received event', { event });

  const { email, uuid: customUuid } = event;

  logger.info(`Send Braze invite email for userId: ${customUuid}`);

  const token = Buffer.from(email, 'binary').toString('base64');
  const inviteLink = `${APP_URL}/invite?token=${token}`;

  const body = {
    external_user_ids: [customUuid],
    messages: {
      email: {
        app_id: APP_ID,
        email_template_id: EMAIL_TEMPLATE_ID,
        from: EMAIL_FROM,
        email_type: 'transactional',
        trigger_properties: {
          inviteLink
        }
      }
    }
  };

  try {
    const response = await brazeAxios.post('/messages/send', body);

    logger.info(`Successfully send email to userId: ${customUuid}`);
    logger.debug('Braze response', { response: response.data });

    return { success: true };
  } catch (error: any) {
    logger.error('Error setting Braze user attributes', {
      errorMessage: error.message,
      errorStack: error.stack,
      customUuid,
      body
    });
    throw error;
  }
};
