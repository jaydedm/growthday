import type { DynamoDBStreamHandler, DynamoDBRecord } from 'aws-lambda';
import { createStreamHandler, getFieldId } from './createStreamHandler';
import { Logger } from '@aws-lambda-powertools/logger';
import { ensureSchedulerIsEnabled } from './view-sessions/scheduler-utils';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'ViewerCountHandler'
});

/**
 * The callback function to be executed when the DynamoDB stream processing
 * succeeds that the Watchdog's scheduler is enabled.
 *
 * @param {Logger} logger - The logger instance used for logging messages.
 * @returns {Promise<void>} A promise that resolves when the handler completes.
 */
async function onSuccess(logger: Logger): Promise<void> {
  logger.info('Starting onSuccess handler');
  const schedulerName = process.env.SCHEDULER_NAME!;

  if (typeof schedulerName !== 'string' || schedulerName.trim() === '') {
    logger.error(
      'SCHEDULER_NAME environment variable is not set or is invalid.'
    );
    return;
  }

  await ensureSchedulerIsEnabled(schedulerName, logger);
}

// Create the DynamoDB stream handler for processing viewer count updates
const viewerCountHandler = createStreamHandler(
  'viewerCount',
  'viewer-count-stream-handler',
  (record: DynamoDBRecord) => getFieldId(record, 'entityId'),
  onSuccess
);

export const handler: DynamoDBStreamHandler = viewerCountHandler;
