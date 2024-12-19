import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { SQSEvent } from 'aws-lambda';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { PartnerEvent } from '../../common/types/types-partner';

const endpoint: string | undefined = getEnvVarBySuffix(
  process.env,
  'DATA_GRAPHQL_ENDPOINT'
);

const logger = new Logger({
  serviceName: 'BodiEventService',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

/**
 * Lambda handler that processes BODi events coming from API Gateway.
 *
 * To enable seamless transition from GD 2.0 to 3.0 we continue processing
 * BODi events through API Gateway. However, instead of using API Gateway
 * as a proxy to API service, the events will flow through RudderStack similarly
 * to RC to Braze integration.
 */
export const handler = async (sqsEvent: SQSEvent): Promise<any> => {
  logger.info(`Received ${sqsEvent.Records.length} records`);
  logger.info('SQS event', JSON.stringify(sqsEvent, null, 2));

  if (!endpoint) {
    const msg = 'Unable to find the GraphQL endpoint';
    logger.error(msg, process.env);
    throw new Error(msg);
  }

  try {
    const partnerEvents: PartnerEvent[] = sqsEvent.Records.map(
      (it) => JSON.parse(it.body) as PartnerEvent
    );

    for (const event of partnerEvents) {
      logger.info('Partner event', JSON.stringify(event, null, 2));
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'API call successful',
        data: partnerEvents
      })
    };
  } catch (error: any) {
    logger.error('Error while processing BODi event', error);
    throw error;
  }
};
