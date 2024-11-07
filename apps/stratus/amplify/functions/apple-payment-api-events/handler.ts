import { Logger } from '@aws-lambda-powertools/logger';
import { SQSEvent, SQSRecord } from 'aws-lambda';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'AppleWebhookHandler'
});

const APPLE_WEBHOOK_URL = 'https://api.growthday.com/appleIap/webhook';

interface DetailProperties {
  detail: {
    properties: Record<string, unknown>;
  };
}

interface APIResponse {
  statusCode: number;
  body: string;
  batchItemFailures?: { itemIdentifier: string }[];
}

/**
 * Process a single SQS record
 * @param record - Individual SQS record to process
 * @returns Promise<string | null> - Returns messageId if failed, null if successful
 */
async function processSingleRecord(record: SQSRecord): Promise<string | null> {
  try {
    // Log the complete record at the start of processing
    logger.info('Processing record', {
      messageId: record.messageId,
      recordBody: record.body, // Log complete raw body
      parsedBody: JSON.parse(record.body) // Log parsed body
    });

    const parsedBody = JSON.parse(record.body) as DetailProperties;
    const originalEvent = parsedBody.detail.properties;

    await processAppleWebhook(originalEvent);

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

/**
 * Forwards the Apple webhook events received through SQS to API 2.0
 * @param event - The SQS event containing the webhook data
 * @returns Promise<APIResponse> - Response with status code and message
 */
export const handler = async (event: SQSEvent): Promise<APIResponse> => {
  logger.info('Received event with multiple records', {
    recordCount: event.Records.length
  });

  try {
    // Process all records in parallel and collect failed message IDs
    const results = await Promise.all(
      event.Records.map((record) => processSingleRecord(record))
    );

    // Filter out null results to get failed message IDs
    const failedMessageIds = results.filter(
      (messageId): messageId is string => messageId !== null
    );

    // If there are any failures, return them in the response
    if (failedMessageIds.length > 0) {
      logger.warn('Some records failed processing', {
        failedCount: failedMessageIds.length,
        totalCount: event.Records.length
      });

      return {
        statusCode: 207, // Partial Success
        body: JSON.stringify({
          message: `Processed ${event.Records.length} records with ${failedMessageIds.length} failures`
        }),
        batchItemFailures: failedMessageIds.map((messageId) => ({
          itemIdentifier: messageId
        }))
      };
    }

    // All records processed successfully
    logger.info('Successfully processed all records', {
      recordCount: event.Records.length
    });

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

/**
 * Sends webhook data to Apple's API endpoint.
 * @param eventData - The webhook event data to be processed
 */
async function processAppleWebhook(
  eventData: Record<string, unknown>
): Promise<void> {
  try {
    // Response is not JSON and sometime takes more than 30 sec to process
    await fetch(APPLE_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(eventData)
    });
  } catch (error) {
    logger.error('Error calling Apple webhook API', { error });
    throw error;
  }
}
