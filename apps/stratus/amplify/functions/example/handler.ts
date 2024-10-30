import { Logger } from '@aws-lambda-powertools/logger';
import { Handler } from 'aws-cdk-lib/aws-lambda';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'ExampleHandler'
});

const { GREETING = '' } = process.env;

/**
 * Handles example event.
 */
export const handler: Handler = async (event: any) => {
  logger.info(`Received event`, { event });
  logger.info(GREETING);
  return GREETING;
};
