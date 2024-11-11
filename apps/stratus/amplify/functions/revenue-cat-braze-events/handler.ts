import { RevenueCatEvent, RudderStackEvent } from './types-revenue-cat';
import {
  BrazeCustomEvent,
  BrazePurchase,
  BrazeTrackEvent,
  BrazeTrackRequest
} from './types-braze';
import { mapToBrazeTrackEvent } from './mapping';
import { postBrazeUserTrack } from './utils';
import { SQSEvent } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';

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
  logger.debug(`SQS event`, sqsEvent as any);

  try {
    const rudderStackEvents: RudderStackEvent[] = sqsEvent.Records.map((it) =>
      JSON.parse(it.body)
    ).filter((it) => !!it);

    const brazeTrackEvents: BrazeTrackEvent[] = rudderStackEvents
      .map((it) => {
        const rcEvent = toRevenueCatEvent(it);
        return rcEvent !== null ? mapToBrazeTrackEvent(rcEvent) : null;
      })
      .filter((it) => it !== null) as BrazeTrackEvent[];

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

    logger.info('Braze request /users/track', toLogPayload(brazeRequest));
    logger.debug('Braze request payload', brazeRequest as any);

    const response = await postBrazeUserTrack(brazeRequest);

    logger.info(`Braze response status: ${response.status}`);
    logger.debug('Braze response', response.data);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Sent user track event to Braze',
        brazeResponse: response.data
      })
    };
  } catch (error: any) {
    logger.error('Error while processing RevenueCat event', error);
    throw error;
  }
};

function toRevenueCatEvent(
  rudderStackEvent: RudderStackEvent
): RevenueCatEvent | null {
  const event = rudderStackEvent?.detail;
  if (!event) {
    logger.error('Empty RevenueCat event');
    return null;
  }
  return event;
}

function toLogPayload(request: BrazeTrackRequest): any {
  return {
    attributes: request.attributes?.map((it) => {
      return {
        external_id: it.external_id,
        entitlement_ids: it.entitlement_ids,
        subscription_status: it.subscription_status
      };
    }),
    events: request.events?.map((it) => {
      return {
        name: it.name,
        external_id: it.external_id
      };
    }),
    purchases: request.purchases?.map((it) => {
      return {
        external_id: it.external_id,
        price: it.price,
        product_id: it.product_id,
        quantity: it.quantity
      };
    })
  };
}
