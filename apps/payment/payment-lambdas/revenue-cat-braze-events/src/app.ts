import { RevenueCatEventType, RudderStackEvent } from './types-revenue-cat';
import { BrazePurchase, BrazeTrackRequest } from './types-braze';
import { mapToBrazePurchase } from './mapping';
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
    );

    const purchases: BrazePurchase[] = rudderStackEvents
      .filter((it) => !!it)
      .map((it) => toBrazePurchaseEvent(it))
      .filter((it) => it !== null);

    const brazeRequest: BrazeTrackRequest = {
      purchases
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

function toBrazePurchaseEvent(
  rudderStackEvent: RudderStackEvent
): BrazePurchase | null {
  const revenueCatEvent = rudderStackEvent
    ? JSON.parse(rudderStackEvent.Detail)
    : null;

  switch (revenueCatEvent?.event) {
    case RevenueCatEventType.INITIAL_PURCHASE:
    case RevenueCatEventType.RENEWAL:
      return mapToBrazePurchase(revenueCatEvent);
    default:
      console.log(`Skipping event type: ${revenueCatEvent.event}`);
      return null;
  }
}
