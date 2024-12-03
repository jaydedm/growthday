import {
  RevenueCatEvent,
  RudderStackEvent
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

    const brazeTrackEvents: BrazeTrackEvent[] = (
      await Promise.all(
        rudderStackEvents.map((it) => {
          const rcEvent = toRevenueCatEvent(it);
          return rcEvent !== null
            ? mapToBrazeTrackEvent(rcEvent)
            : Promise.resolve(null);
        })
      )
    ).filter((it) => it !== null) as BrazeTrackEvent[];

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
        brazeResponse: response.data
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
