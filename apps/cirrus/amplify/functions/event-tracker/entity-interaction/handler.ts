import { Logger } from '@aws-lambda-powertools/logger';
import type { SQSHandler } from 'aws-lambda';
import {
  PersonalizeEventsClient,
  PutEventsCommand
} from '@aws-sdk/client-personalize-events';
import {
  EntityInteractionEvent,
  RudderStackEvent,
  RudderStackEventType
} from '../types';
import { Channel, EntityType, EventType } from '../../types';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'EntityEventTrackerHandler'
});

const { AWS_REGION = 'us-east-1', ENTITY_TRACKING_ID = '' } = process.env;

export const personalizeEvents = new PersonalizeEventsClient({
  region: AWS_REGION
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

    if (isPersonalizeInteractionEvent(rudderstackEvent)) {
      const event = toEntityInteractionEvent(rudderstackEvent);
      if (event) {
        await putEventToDataset(event);
      }
    } else {
      logger.info('Skipping, not a Personalize interaction event');
    }
  }
};

async function putEventToDataset(event: EntityInteractionEvent): Promise<any> {
  try {
    logger.info(`Put event for user: ${event.userId} item: ${event.itemId}`);

    // Set put events parameters.
    const params = {
      eventList: [
        {
          // To distinguish unique events and guarantee at-most-once delivery
          // Not a model input
          eventId: event.messageId,
          // Mobile auto-plays video content, therefore we use `watch` events
          // Web fallbacks to `click` until Playback Events are implemented
          // https://growthday.atlassian.net/wiki/x/PgGqZw
          eventType: event.eventType,
          // Entity ID retrieved from event `element_id`
          itemId: event.itemId,
          // Properties are optional
          properties: JSON.stringify({
            channel: event.channel,
            entityType: event.entityType,
            eventSource: event.eventSource,
            planLevel: event.planLevel
          }),
          sentAt: event.timestamp ? new Date(event.timestamp) : undefined
        }
      ],
      sessionId: event.sessionId,
      trackingId: ENTITY_TRACKING_ID,
      userId: event.userId
    };

    logger.info(`Put event: ${JSON.stringify(params)}`);

    const response = await personalizeEvents.send(new PutEventsCommand(params));

    logger.info(
      `Imported event for user: ${event.userId} item: ${event.itemId}`
    );

    return response;
  } catch (err: any) {
    logger.error(`Error while processing event`, {
      errorMessage: err.message,
      errorStack: err.stack
    });
  }
}

/**
 * Checks if the given event is a learn content interaction event.
 *
 * This is a temporary implementation for the already existing events.
 * We need to process "Playback Events" once they are implemented.
 * @see {@link https://growthday.atlassian.net/wiki/spaces/GD/pages/1739194686/Playback+Events | Playback+Events}
 *
 * @param {RudderStackEvent} event - The event to be checked.
 * @returns {boolean} Returns true if the event is an interaction event, otherwise false.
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

function toEntityInteractionEvent(event: RudderStackEvent) {
  let interactionEvent: EntityInteractionEvent | null;
  const channel = event.detail?.channel;

  switch (channel) {
    case Channel.WEB:
      interactionEvent = toWebEntityInteractionEvent(event);
      break;
    case Channel.MOBILE:
      interactionEvent = toMobileEntityInteractionEvent(event);
      break;
    default:
      logger.info(`Skipping, unknown or empty channel ${channel}`);
      interactionEvent = null;
      break;
  }
  return interactionEvent;
}

function toWebEntityInteractionEvent(
  event: RudderStackEvent
): EntityInteractionEvent | null {
  const props = event.detail.properties;

  if (!props) {
    logger.info(`Skipping, properties is empty`);
    return null;
  }

  if (!props?.path) {
    logger.info(`Skipping, path is empty`);
    return null;
  }

  const parts = props.path.split('/').filter((part) => part);

  if (parts[0] !== 'learn') {
    logger.info(
      `Skipping, not a click event on learn content, path: ${props.path}`
    );
    return null;
  }

  if (parts.length < 3) {
    logger.info(`Skipping, page doesn't contain entity ID`);
    return null;
  }

  let entityType: EntityType | null;
  let itemId: string | null;
  switch (parts[1]) {
    case 'courses':
      if (parts.length === 4) {
        entityType = EntityType.COURSE_LESSON;
        itemId = parts[3];
      } else {
        entityType = EntityType.COURSE;
        itemId = parts[2];
      }
      break;
    case 'replays': {
      entityType = EntityType.REPLAY;
      itemId = parts[2];
      break;
    }
    default:
      entityType = null;
      itemId = null;
  }

  if (!entityType) {
    logger.info(`Skipping, unknown entity type ${entityType}`);
    return null;
  }

  if (!itemId) {
    logger.info(`Skipping, item ID is empty ${itemId}`);
    return null;
  }

  return {
    channel: event.detail.channel,
    itemId,
    entityType,
    eventType: EventType.CLICK,
    eventSource: props.parent_id,
    messageId: event.detail.messageId,
    // Will be added later in `detail.context.planLevel`
    planLevel: undefined,
    sessionId: `${event.detail?.context?.sessionId}`,
    userId: event.detail.userId,
    timestamp: new Date(event.detail.timestamp)
  };
}

function toMobileEntityInteractionEvent(
  event: RudderStackEvent
): EntityInteractionEvent | null {
  const props = event.detail.properties;

  if (!props) {
    logger.info('Skipping, properties is empty');
    return null;
  }

  if (!props.element_id) {
    logger.info('Skipping, element_id is empty');
    return null;
  }

  return {
    channel: event.detail.channel,
    entityType: toEntityType(props.entity_type),
    eventSource: props.parent_id,
    eventType: EventType.WATCH,
    itemId: props.element_id,
    messageId: event.detail.messageId,
    // Will be added later in `detail.context.planLevel`

    planLevel: undefined,
    sessionId: event.detail.context.sessionId,
    userId: event.detail.userId,
    timestamp: new Date(event.detail.timestamp)
  };
}

function toEntityType(
  entityType: string | null | undefined
): EntityType | undefined {
  switch (entityType?.toLowerCase()) {
    case 'course':
      return EntityType.COURSE;
    case 'course_lesson':
      return EntityType.COURSE_LESSON;
    case 'replay':
      return EntityType.REPLAY;
    default:
      return undefined;
  }
}
