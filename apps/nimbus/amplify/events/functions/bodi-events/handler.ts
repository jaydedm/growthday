import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { SQSEvent } from 'aws-lambda';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import {
  PartnerEvent,
  PartnerEventType,
  PartnerSyncEvent,
  RudderPartnerEvent
} from '../../common/types/types-partner';
import { postBusinessPartner } from '../../common/client/api-service-client';
import {
  processCancel,
  processRenewal,
  processSync
} from './partner-subscription';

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
    const rudderEvents: RudderPartnerEvent[] = sqsEvent.Records.map(
      (it) => JSON.parse(it.body) as RudderPartnerEvent
    );

    for (const rudderEvent of rudderEvents) {
      const partnerEvent = rudderEvent.detail.properties;

      switch (partnerEvent.event) {
        case PartnerEventType.CANCEL:
          await processCancel(partnerEvent);
          await postBusinessPartner(partnerEvent);
          break;
        case PartnerEventType.RENEW:
          await processRenewal(partnerEvent);
          await postBusinessPartner(partnerEvent);
          break;
        case PartnerEventType.SYNC_PURCHASE:
        case PartnerEventType.SYNC_RENEWAL:
          await processSync(toPartnerSyncEvent(partnerEvent));
          break;
        default:
          logger.error(`Unknown event: ${partnerEvent.event}`);
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'API call successful',
        data: rudderEvents
      })
    };
  } catch (error: any) {
    logger.error('Error while processing BODi event', error);
    throw error;
  }
};

function toPartnerSyncEvent(event: PartnerEvent): PartnerSyncEvent {
  if (
    event.event !== PartnerEventType.SYNC_PURCHASE &&
    event.event !== PartnerEventType.SYNC_RENEWAL
  ) {
    throw new Error(`Not a SYNC event: ${event.event}`);
  }

  if (!event.sku) {
    throw new Error('Product SKU must be set for BACKFILL');
  }

  if (!event.subscriptionStart) {
    throw new Error('Subscription start must be set for BACKFILL');
  }

  if (!event.subscriptionEnd) {
    throw new Error('Subscription end must be set for BACKFILL');
  }

  if (!event.userProfile) {
    throw new Error('User profile must be set for BACKFILL');
  }

  return {
    sku: event.sku,
    subscriptionId: event.subscriptionId,
    subscriptionStart: event.subscriptionStart,
    subscriptionRenewed: event.subscriptionRenewed,
    subscriptionEnd: event.subscriptionEnd,
    userUuid: event.userUuid,
    userProfile: event.userProfile,
    type: event.event
  };
}
