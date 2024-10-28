import { Logger } from '@aws-lambda-powertools/logger';
import type { SQSHandler } from 'aws-lambda';
import { RudderStackEvent, RudderStackEventType } from '../types';
import {
  putEventToDataset,
  toEntityInteractionEvent
} from './interaction-event';
import {
  getElementIdsForSession,
  putInteractionEventToDynamo
} from './interaction-session';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'EntityEventTrackerHandler'
});

/**
 * Handles Interaction events rooted through EventBridge from Rudderstack.
 */
export const handler: SQSHandler = async (event) => {
  logger.info(`Received ${event.Records.length} SQS events`);

  for (const record of event.Records) {
    logger.info(
      `Record messageId: ${record.messageId}, event source: ${record.eventSourceARN}`
    );

    logger.info(record.body);

    const rudderstackEvent: RudderStackEvent = JSON.parse(record.body);

    await processEvent(rudderstackEvent);
  }

  logger.info(`Processed ${event.Records.length} SQS events`);
};

async function processEvent(event: RudderStackEvent) {
  if (isElementVisibleEvent(event)) {
    await putInteractionEventToDynamo(event.detail);
  } else if (isPersonalizeInteractionEvent(event)) {
    const interactionEvent = toEntityInteractionEvent(event);
    if (interactionEvent) {
      await putEventToDataset(interactionEvent, await getImpressionData(event));
    }
  } else {
    logger.info('Skipping, not a Personalize interaction event');
  }
}

async function getImpressionData(rudderStackEvent: RudderStackEvent) {
  const interactionSessionId =
    rudderStackEvent.detail?.properties.interactionSessionId;
  return interactionSessionId
    ? await getElementIdsForSession(interactionSessionId)
    : [];
}

/**
 * Checks if the given event is of type `Element visible`.
 */
function isElementVisibleEvent(event: RudderStackEvent): boolean {
  return (
    event.detail?.event?.toLowerCase() === RudderStackEventType.ELEMENT_VISIBLE
  );
}

/**
 * Checks if the given event is a learn content interaction event.
 *
 * This is a temporary implementation for the already existing events.
 * We need to process "Playback Events" once they are implemented.
 * @see {@link https://growthday.atlassian.net/wiki/spaces/GD/pages/1739194686/Playback+Events | Playback+Events}
 */
function isPersonalizeInteractionEvent(event: RudderStackEvent): boolean {
  return (
    // WEB page event on learn page (direct click or forward from search result)
    (event.detail?.type?.toLowerCase() === RudderStackEventType.PAGE &&
      event.detail.properties?.path?.startsWith('/learn')) ||
    // MOBILE click event on search result
    (event.detail?.event?.toLowerCase() === RudderStackEventType.CLICK &&
      event.detail.properties?.parent_id === 'search-results')
  );
}
