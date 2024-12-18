import { Handler } from 'aws-lambda';
import type { Recipient } from './purchase-gift';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Logger } from '@aws-lambda-powertools/logger';
import { EmailTemplatesEnum, sendBrazeEmail } from '../../../utils/email';

export interface SendPurchaseFailureEmailInput {
  recipient: Recipient;
  buyerUuid: string | null | undefined;
}

export interface SendPurchaseFailureEmailOutput {
  success: boolean;
}

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'send-purchase-failure-email'
});

export const handler: Handler<
  SendPurchaseFailureEmailInput,
  SendPurchaseFailureEmailOutput
> = async (event) => {
  const {
    buyerUuid: customUuid,
    recipient: { email }
  } = event;

  if (!customUuid) {
    logger.error('Missing customUuid', { customUuid });
    throw new Error('Missing customUuid');
  }

  logger.info(
    `Send Braze purchase failure email for userId: ${customUuid}, invited email: ${email}`
  );

  await sendBrazeEmail({
    templateName: EmailTemplatesEnum['01_GIFT_PURCHASE_FAILURE'],
    customUuid,
    properties: { email },
    logger
  });

  return { success: true };
};
