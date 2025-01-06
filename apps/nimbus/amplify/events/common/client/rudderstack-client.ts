// This is a tap client that will be used to send events to Rudderstack
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import RudderAnalytics, { TrackParams } from '@rudderstack/rudder-sdk-node';
import { BrazeTrackRequest } from '../types/types-braze';
import { getSSMParameter } from '../utils/ssm-utils';

const logger = new Logger({
  serviceName: 'RudderStackClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

let rudderClient: RudderAnalytics | null = null;

async function initializeRudderClient(): Promise<RudderAnalytics> {
  if (!rudderClient) {
    const rudderWriteKey = await getSSMParameter(
      `/shared/rudderstack/write-key`
    );
    const rudderDataPlaneUrl = await getSSMParameter(
      `/shared/rudderstack/data-plane-url`
    );
    rudderClient = new RudderAnalytics(rudderWriteKey, {
      dataPlaneUrl: rudderDataPlaneUrl,
      logLevel: process.env.LOG_LEVEL || 'info'
    });
  }
  return rudderClient;
}

export async function sendBrazeEventsToRudderStack(request: BrazeTrackRequest) {
  const client = await initializeRudderClient();

  if (!request.events || request.events.length === 0) {
    logger.warn('No events found in BrazeTrackRequest to send to RudderStack.');
    return;
  }

  logger.info(`Found ${request.events.length} events to send to RudderStack.`);

  for (const event of request.events) {
    try {
      const payload: TrackParams = {
        event: event.name, // Map the event name
        userId: event.external_id || 'anonymous',
        properties: { ...event.properties, email: event.email },
        timestamp: event.time ? new Date(event.time) : new Date()
      };

      logger.debug('Sending event to RudderStack', { payload });

      client.track(payload);

      logger.info('Successfully sent event to RudderStack', {
        event: event.name,
        userId: payload.userId
      });
    } catch (error) {
      if (error instanceof Error) {
        logger.error('Failed to send event to RudderStack', {
          event: event.name,
          errorMessage: error.message,
          stack: error.stack
        });
      } else {
        logger.error('Failed to send event to RudderStack: Unknown error', {
          event: event.name,
          errorDetails: JSON.stringify(error)
        });
      }
    }
  }

  logger.info('Finished processing all events for RudderStack.');
}
