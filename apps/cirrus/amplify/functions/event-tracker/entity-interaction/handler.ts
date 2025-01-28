import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { SQSHandler } from 'aws-lambda';
import {
  RudderAwsEventBridgeEvent,
  RudderEvent,
  RudderEventName,
  RudderEventType
} from '../../types';
import {
  putEventToDataset,
  toEntityInteractionEvent
} from './interaction-event';
import {
  getElementIdsForSession,
  putInteractionEventToDynamo
} from './interaction-session';
import { FrontEndEvent } from '../types';

const logger = new Logger({
  serviceName: 'EntityEventTrackerHandler',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

/**
 * Handles Interaction events rooted through AWS EventBridge from RudderStack.
 *
 * RuderStack sources:
 * - GrowthDay Web - Production: (shared for both GD 2.0 and GD 3.0)
 * - GrowthDay Mobile - Prod: (GD 2.0)
 * - iOS 3.0 App (GD 3.0)
 * - Android 3.0 App (GD 3.0)
 */
export const handler: SQSHandler = async (event) => {
  logger.debug(`Received ${event.Records.length} SQS events`);

  for (const record of event.Records) {
    const rudderStackEvent: RudderAwsEventBridgeEvent<FrontEndEvent> =
      JSON.parse(record.body);

    logger.debug('SQS event', JSON.stringify(rudderStackEvent, null, 2));

    await processEvent(rudderStackEvent.detail);
  }

  logger.debug(`Processed ${event.Records.length} SQS events`);
};

async function processEvent(event: RudderEvent<FrontEndEvent>) {
  if (isElementVisibleEvent(event)) {
    await putInteractionEventToDynamo(event);
  } else if (isPersonalizeInteractionEvent(event)) {
    const interactionEvent = toEntityInteractionEvent(event);
    if (interactionEvent) {
      await putEventToDataset(interactionEvent, await getImpressionData(event));
    }
  } else {
    logger.debug('Skipping, not a Personalize interaction event');
  }
}

async function getImpressionData(event: RudderEvent<FrontEndEvent>) {
  const interactionSessionId = event.properties.interactionSessionId;
  return interactionSessionId
    ? await getElementIdsForSession(interactionSessionId)
    : [];
}

/**
 * Checks if the given event is of type `Element visible`.
 */
function isElementVisibleEvent(event: RudderEvent<FrontEndEvent>): boolean {
  return event.event?.toLowerCase() === RudderEventName.ELEMENT_VISIBLE;
}

/**
 * Checks if the given event is a content interaction event.
 *
 * # TRACK type, VIDEO_PLAYBACK_STARTED event
 * The primary event should be `Video Playback Started` on all 3 platforms.
 * Unfortunately, it does not work correctly at the moment, so we fall back
 * to CLICK events.
 *
 * # PAGE type
 * RudderStack call type `page` is used for backward compatibility with GD 2.0.
 * It can be removed once we fully migrate to GD 3.0.
 *
 * # TRACK type, CLICK event with component type `CARD`
 * A temporary solution until `Video Playback Started` works correctly on all
 * 3 platforms. We process only CLICK events with component type `CARD`.
 * The `element_id` currently contains:
 * - entity ID (slug ID): a valid value for ITEMS dataset
 * - `featured-video-card`: a hardcoded value for Featured Video
 * - UUID: unknown events that are filtered out (prop `name is blank)
 * !!! There is a high change that this list is extended, and we need to
 * amend the logic. Therefore, a cleaner solution is process
 * `Video Playback Started` events only.
 *
 * NOte: This is a temporary implementation for the already existing events.
 * We need to process "Playback Events" once they are implemented.
 * @see {@link https://growthday.atlassian.net/wiki/spaces/GD/pages/1739194686/Playback+Events | Playback+Events}
 */
function isPersonalizeInteractionEvent(
  event: RudderEvent<FrontEndEvent>
): boolean {
  const type = event.type?.toLowerCase();
  const eventName = event.event?.toLowerCase();
  const props = event.properties;

  return (
    // Any VIDEO_PLAYBACK_STARTED
    eventName === RudderEventName.VIDEO_PLAYBACK_STARTED ||
    // WEB CLICK page event on learn page (direct click or forward from search result)
    (type === RudderEventType.PAGE && props?.path?.startsWith('/learn')) ||
    // MOBILE CLICK event on search result
    //TODO:
    // This is temporary and should be removed once `Video Playback Started`
    // works on all platforms. Check method description.
    (eventName === RudderEventName.CLICK &&
      props.type === 'CARD' &&
      props?.element_id !== 'featured-video-card' &&
      props?.parent_id !== 'featured-video-card' &&
      !!props.name)
  );
}
