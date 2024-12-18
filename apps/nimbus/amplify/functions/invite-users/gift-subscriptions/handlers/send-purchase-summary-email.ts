import { Handler } from 'aws-lambda';
import type { Recipient } from './purchase-gift';
import { EmailTemplatesEnum, sendBrazeEmail } from '../../../utils/email';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';

type MapResult = {
  user?: {
    email: string;
    firstName: string;
    lastName: string;
    uuid: string;
    subscriptionId: string;
  };
  recipient: Recipient;
  error?: {
    cause: string;
  };
};

export type SendPurchaseSummaryEmailInput = {
  mapResults: MapResult[];
  buyerUuid: string;
};

export type SendPurchaseSummaryEmailOutput = {
  successful_invites: string[];
  failed_invites: string[];
};

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'send-purchase-summary-email'
});

// Handler
export const handler: Handler<
  SendPurchaseSummaryEmailInput,
  SendPurchaseSummaryEmailOutput
> = async (event, context) => {
  logger.addContext(context);

  logger.debug("Recieved event", {event});
  const { mapResults, buyerUuid: customUuid } = event;

  // Process and filter invitations
  const successfulInvites: string[] = mapResults
    .filter((result) => !result.error)
    .map((result) => result.user?.email ?? '');

  const failedInvites: string[] = mapResults
    .filter((result) => result.error)
    .map((result) => result.user?.email ?? '');

    logger.info("Grouped invites", {successfulInvites, failedInvites});

  // Generate summary
  const summary: SendPurchaseSummaryEmailOutput = {
    successful_invites: successfulInvites,
    failed_invites: failedInvites
  };

  await sendBrazeEmail({
    customUuid,
    properties: summary,
    logger,
    templateName: EmailTemplatesEnum['01_GIFT_PURCHASE_SUMMARY']
  });

  return summary;
};
