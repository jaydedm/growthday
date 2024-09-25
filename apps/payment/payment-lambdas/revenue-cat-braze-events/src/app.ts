import { RevenueCatEventType, RudderStackEvent } from './types-revenue-cat';
import { BrazeEvent, BrazeEventType, BrazeTrackRequest } from './types-braze';
import { mapToBrazeCustomEvent, mapToBrazePurchase } from './mapping';
import { postBrazeUserTrack } from './utils';
import { SQSEvent } from 'aws-lambda';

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
export const lambdaHandler = async (sqsEvent: SQSEvent) => {
  console.log(`Received ${sqsEvent.Records.length} events`, sqsEvent);

  try {
    const rudderStackEvents: RudderStackEvent[] = sqsEvent.Records.map((it) =>
      JSON.parse(it.body)
    ).filter((it) => !!it);

    const brazeEvents: BrazeEvent[] = rudderStackEvents
      .map((it) => toBrazeEvent(it))
      .filter((it) => it !== null);

    const brazeRequest: BrazeTrackRequest = {
      events: brazeEvents
        .filter(it => it.type === BrazeEventType.EVENT)
        .map(it => it.payload),
      purchases: brazeEvents
        .filter(it => it.type === BrazeEventType.PURCHASE)
        .map(it => it.payload)
    };

    const response = await postBrazeUserTrack(brazeRequest);

    console.log('Braze response:', response);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Sent user track event to Braze',
        brazeResponse: response.data
      })
    };
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
};

function toBrazeEvent(
  rudderStackEvent: RudderStackEvent
): BrazeEvent | null {
  const revenueCatEvent = rudderStackEvent
    ? JSON.parse(rudderStackEvent.Detail)
    : null;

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
      console.log(`Skipping event type: ${revenueCatEvent.event}`);
      return null;
  }
}
