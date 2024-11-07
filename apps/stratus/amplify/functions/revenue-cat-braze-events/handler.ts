import { RevenueCatEventType, RudderStackEvent } from './types-revenue-cat';
import { BrazeEvent, BrazeEventType, BrazeTrackRequest } from './types-braze';
import { mapToBrazeCustomEvent, mapToBrazePurchase } from './mapping';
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

    const brazeEvents: BrazeEvent[] = rudderStackEvents
      .map((it) => toBrazeEvent(it))
      .filter((it) => it !== null) as BrazeEvent[];

    const brazeRequest: BrazeTrackRequest = {
      events: brazeEvents
        .filter((it) => it.type === BrazeEventType.EVENT)
        .map((it) => it.payload),
      purchases: brazeEvents
        .filter((it) => it.type === BrazeEventType.PURCHASE)
        .map((it) => it.payload)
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

function toBrazeEvent(rudderStackEvent: RudderStackEvent): BrazeEvent | null {
  const revenueCatEvent = rudderStackEvent?.detail;

  if (!revenueCatEvent) {
    logger.error('Empty RevenueCat event');
    return null;
  }

  switch (revenueCatEvent?.event) {
    case RevenueCatEventType.INITIAL_PURCHASE:
    case RevenueCatEventType.RENEWAL:
      return mapToBrazePurchase(revenueCatEvent);
    case RevenueCatEventType.TRIAL_STARTED:
    case RevenueCatEventType.TRIAL_CONVERTED:
    case RevenueCatEventType.TRIAL_CANCELLED:
    case RevenueCatEventType.CANCELLATION:
    case RevenueCatEventType.UNCANCELLATION:
    case RevenueCatEventType.NON_SUBSCRIPTION_PURCHASE:
    case RevenueCatEventType.SUBSCRIPTION_PAUSED:
    case RevenueCatEventType.EXPIRATION:
    case RevenueCatEventType.BILLING_ISSUE:
    case RevenueCatEventType.PRODUCT_CHANGE:
      return mapToBrazeCustomEvent(revenueCatEvent);
    default:
      logger.info(`Skipping event type: ${revenueCatEvent.event}`);
      return null;
  }
}

function toLogPayload(request: BrazeTrackRequest): any {
  return {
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
