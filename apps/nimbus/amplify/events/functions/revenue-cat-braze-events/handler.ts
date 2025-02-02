import {
  RevenueCatEvent,
  RevenueCatEventBridgeEvent
} from '../../common/types/types-revenue-cat';
import {
  BrazeCustomEvent,
  BrazePurchase,
  BrazeTrackEvent,
  BrazeTrackRequest
} from '../../common/types/types-braze';
import { mapToBrazeTrackEvent } from './transformation/mapping';
import { SQSEvent } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { postBrazeUserTrack } from '../../common/client/braze-client';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { addUserBadges } from './user-profile';

const endpoint: string | undefined = getEnvVarBySuffix(
  process.env,
  'DATA_GRAPHQL_ENDPOINT'
);

const logger = new Logger({
  serviceName: 'RevenueCatToBrazeService',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

/**
 * Lambda handler that integrates RevenueCat with Braze.
 *
 * RevenueCat provides third-party integration with Braze. However, all RevenueCat
 * events are sent as Braze custom events. We need to process `INITIAL_PURCHASE`
 * and `RENEWAL` as Braze `Purchase Objects` instead of custom `Event Object`.
 *
 * Note: Lambda Batch Size must be configured to max 75, which represents the
 * maximum number of objects (attributes/events/purchases) per one Braze request.
 */
export const handler = async (sqsEvent: SQSEvent) => {
  logger.info(`Received ${sqsEvent.Records.length} records`);
  logger.debug('SQS event', sqsEvent as any);

  if (!endpoint) {
    const msg = 'Unable to find the GraphQL endpoint';
    logger.error(msg, process.env);
    throw new Error(msg);
  }

  try {
    const rcEventBridgeEvents: RevenueCatEventBridgeEvent[] =
      sqsEvent.Records.map((it) => JSON.parse(it.body)).filter((it) => !!it);

    const brazeTrackEvents: BrazeTrackEvent[] = (
      await Promise.all(rcEventBridgeEvents.map(mapAndProcessEvent))
    ).flat() as BrazeTrackEvent[];

    const brazeRequest: BrazeTrackRequest = {
      attributes: brazeTrackEvents
        .map((it) => it.attributes)
        .filter((it) => it !== null),
      events: brazeTrackEvents
        .map((it) => it.event)
        .filter((it) => it !== null) as BrazeCustomEvent[],
      purchases: brazeTrackEvents
        .map((it) => it.purchase)
        .filter((it) => it !== null) as BrazePurchase[]
    };

    const response = await postBrazeUserTrack(brazeRequest);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Sent user track event to Braze',
        brazeResponse: response?.data
      })
    };
  } catch (error: any) {
    logger.error(
      `Error while processing RevenueCat event ${error.message}`,
      error
    );
    throw error;
  }
};

async function mapAndProcessEvent(event: RevenueCatEventBridgeEvent) {
  const rcEvent = toRevenueCatEvent(event);

  logger.info('RevenueCat event', {
    rcEvent: JSON.stringify(toLogPayload(rcEvent), null, 2)
  });

  if (rcEvent === null) {
    return Promise.resolve([]);
  }

  const brazeTrackEvents = await mapToBrazeTrackEvent(rcEvent);
  await addUserBadges(rcEvent, brazeTrackEvents);

  // A manual event, not making a call to Braze
  if (rcEvent.event === 'SYNC_BADGES') {
    return Promise.resolve([]);
  }

  return brazeTrackEvents;
}

function toRevenueCatEvent(
  rcEventBridgeEvent: RevenueCatEventBridgeEvent
): RevenueCatEvent | null {
  const event = rcEventBridgeEvent?.detail;
  if (!event) {
    logger.error('Empty RevenueCat event');
    return null;
  }
  return event;
}

/**
 * We log only a subset of original fields.
 * If full payload is needed, use DEBUG log.
 */
function toLogPayload(rcEvent: RevenueCatEvent | null) {
  if (!rcEvent) {
    return rcEvent;
  }
  const props = rcEvent.properties;
  return {
    event: rcEvent.event,
    messageId: rcEvent.messageId,
    originalTimestamp: rcEvent.originalTimestamp,
    properties: {
      appId: props.appId,
      appUserId: props.appUserId,
      entitlementIds: props.entitlementIds,
      environment: props.environment,
      price: props.price,
      priceId: props.priceId,
      productId: props.productId,
      purchasedAtMs: props.purchasedAtMs,
      store: props.store,
      type: props.type
    },
    receivedAt: rcEvent.receivedAt,
    timestamp: rcEvent.timestamp,
    type: rcEvent.type,
    userId: rcEvent.userId
  };
}
