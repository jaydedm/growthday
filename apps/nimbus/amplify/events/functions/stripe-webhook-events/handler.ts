import { Logger } from '@aws-lambda-powertools/logger';
import { SQSEvent, SQSRecord } from 'aws-lambda';
import { processStripeWebhook } from './stripe';

export const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'StripeWebhookHandler'
});

export const handler = async (event: SQSEvent) => {
  logger.info(`Received ${event.Records.length} records`);
  logger.debug('SQS event', event as any);

  try {
    const results = await Promise.all(
      event.Records.map((record) => processSingleRecord(record))
    );

    const failedMessageIds = results.filter(
      (messageId): messageId is string => messageId !== null
    );

    if (failedMessageIds.length > 0) {
      logger.warn('Some records failed processing', {
        failedCount: failedMessageIds.length,
        totalCount: event.Records.length
      });

      return {
        statusCode: 207,
        body: JSON.stringify({
          message: `Processed ${event.Records.length} records with ${failedMessageIds.length} failures`
        }),
        batchItemFailures: failedMessageIds.map((messageId) => ({
          itemIdentifier: messageId
        }))
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `Successfully processed ${event.Records.length} records`
      })
    };
  } catch (error) {
    logger.error('Error processing batch', { error });
    throw error;
  }
};

async function processSingleRecord(record: SQSRecord): Promise<string | null> {
  try {
    logger.info('Processing record', {
      messageId: record.messageId,
      recordBody: record.body
    });

    const webhookEvent = JSON.parse(record.body) as any;
    await processStripeWebhook(webhookEvent);

    logger.info('Successfully processed record', {
      messageId: record.messageId
    });
    return null;
  } catch (error) {
    logger.error('Error processing record', {
      error,
      messageId: record.messageId
    });
    return record.messageId;
  }
}
