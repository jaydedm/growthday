import { EntityInteractionEvent, FrontEndEvent } from '../types';
import { RudderEvent } from '../../types';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import {
  PersonalizeEventsClient,
  PutEventsCommand
} from '@aws-sdk/client-personalize-events';
import { Channel, EntityType, EventType } from '../../types';

const logger = new Logger({
  serviceName: 'EntityEventTrackerHandler',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

const { AWS_REGION = 'us-east-1', ENTITY_TRACKING_ID = '' } = process.env;

export const personalizeClient = new PersonalizeEventsClient({
  region: AWS_REGION
});

export async function putEventToDataset(
  event: EntityInteractionEvent,
  impression: string[]
): Promise<any> {
  try {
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
          impression: impression?.length > 0 ? impression : undefined,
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

    logger.info(`Put event for user: ${event.userId} item: ${event.itemId}`, {
      impression: JSON.stringify(impression),
      input: JSON.stringify(params, null, 2)
    });

    const response = await personalizeClient.send(new PutEventsCommand(params));

    logger.debug(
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

export function toEntityInteractionEvent(event: RudderEvent<FrontEndEvent>) {
  let interactionEvent: EntityInteractionEvent | null;
  const channel = event.channel;

  switch (channel) {
    case Channel.WEB:
      interactionEvent = toWebEntityInteractionEvent(event);
      break;
    case Channel.MOBILE:
      interactionEvent = toMobileEntityInteractionEvent(event);
      break;
    default:
      logger.info(`Skipping, unknown or empty channel ${channel}`, {
        props: event.properties
      });
      interactionEvent = null;
      break;
  }
  return interactionEvent;
}

function toWebEntityInteractionEvent(
  event: RudderEvent<FrontEndEvent>
): EntityInteractionEvent | null {
  const props = event.properties;

  if (!props) {
    logger.debug(`Skipping, properties is empty`);
    return null;
  }

  if (!props?.path) {
    logger.debug(`Skipping, path is empty`);
    return null;
  }

  const parts = props.path.split('/').filter((part) => part);

  if (parts[0] !== 'learn') {
    logger.debug(
      `Skipping, not a click event on learn content, path: ${props.path}`
    );
    return null;
  }

  if (parts.length < 3) {
    logger.info(`Skipping, page doesn't contain entity ID`, {
      props: JSON.stringify(props)
    });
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
    logger.warn(`Skipping, unknown entity type ${entityType}`);
    return null;
  }

  if (!itemId) {
    logger.warn(`Skipping, item ID is empty ${itemId}`);
    return null;
  }

  return {
    channel: event.channel,
    itemId,
    entityType,
    eventType: EventType.CLICK,
    eventSource: props.parent_id,
    messageId: event.messageId,
    // Will be added later in `detail.context.planLevel`
    planLevel: undefined,
    sessionId: `${event.context?.sessionId}`,
    userId: event.userId,
    timestamp: new Date(event.timestamp)
  };
}

function toMobileEntityInteractionEvent(
  event: RudderEvent<FrontEndEvent>
): EntityInteractionEvent | null {
  const props = event.properties;

  if (!props) {
    logger.warn('Skipping, properties is empty');
    return null;
  }

  if (!props.element_id) {
    logger.warn('Skipping, element_id is empty', {
      props: JSON.stringify(props)
    });
    return null;
  }

  return {
    channel: event.channel,
    entityType: toEntityType(props.entity_type),
    eventSource: props.parent_id,
    eventType: EventType.WATCH,
    itemId: props.element_id,
    messageId: event.messageId,
    // Will be added later in `detail.context.planLevel`

    planLevel: undefined,
    sessionId: `${event.context.sessionId}`,
    userId: event.userId,
    timestamp: new Date(event.timestamp)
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
