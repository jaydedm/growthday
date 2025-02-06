/**
 * Braze Integration Best Practices:
 *
 * 1. Use the Braze "users/track" endpoint to create anonymous profiles with the email attribute (success response is asynchronous).
 * 2. Verify the user has been created successfully in Braze.
 * 3. Send the custom event ("email_opt-in") separately using the "users/track" endpoint, referencing the user_alias.
 *    - Do not include this event when creating the anonymous profile to avoid potential race conditions.
 *
 * Problem Context:
 * When a user signs up with their email:
 * - An anonymous user is created with a user_alias but no email attached. This causes the user to qualify for campaigns but not receive emails.
 * - A separate "known" user is created with an external_id and email but does not trigger the campaign.
 *
 * Solution:
 * Follow the steps above to ensure proper creation and event tracking.
 */

import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { SQSEvent, SQSHandler, SQSRecord } from 'aws-lambda';
import {
  BrazeExportUserRequest,
  brazeExportUsers,
  BrazeTrackRequest,
  brazeTrackUsers,
  brazeTransformEvent
} from '../../../functions/utils/braze';

export const logger = new Logger({
  logLevel: (process.env.LOG_LEVEL || 'INFO') as LogLevel,
  serviceName: 'BrazeEmailEventHandler'
});

const RETRY_PERIOD_MS = Number(process.env.RETRY_PERIOD_MS) || 1000;

// Rewrite incoming events to the better names.
const eventNameMapping: Record<string, string> = {
  'form_submission.created': 'form_submitted',
  'Email Opt-In': 'email_opt-in'
};

export const handler: SQSHandler = async (event: SQSEvent): Promise<void> => {
  logger.debug('Received SQS event', { event });

  for (const record of event.Records) {
    try {
      logger.info('Processing message Id', { messageId: record.messageId });
      logger.debug('Processing record', { record });

      const parsedBody = parseSQSMessage(record);
      logger.debug('Parsed body', { parsedBody });
      await processBrazeEvent(parsedBody, logger);
    } catch (error: any) {
      logger.error('Error processing SQS record', {
        record,
        error: error.message
      });
      throw new Error(error);
    }
  }
};

/**
 * Processes a single Braze event.
 * @param parsedBody - Parsed body of the SQS message
 * @param logger - Logger instance
 */
async function processBrazeEvent(
  parsedBody: any,
  logger: Logger
): Promise<void> {
  const { detail, time } = parsedBody;
  const properties = detail?.properties || {};
  const payload = properties?.payload || undefined;
  const context = properties?.context || {};

  let event = properties?.event || detail?.event || detail?.type;

  // Check if the event exists in the event mapping
  if (!eventNameMapping[event]) {
    logger.warn('Unknown event received', { event });
    return; // Exit early
  }

  logger.info('Body attributes', { properties, time, event });
  logger.debug('Event payload', { payload, context });

  // Extract email address this works with the form_submitted event
  let emailAddress = payload?.['Email Address']?.trim() ?? null;
  if (!emailAddress) {
    // Try other places in the events to find the email address
    emailAddress = properties.context.email;
  }
  if (!emailAddress) {
    emailAddress = properties.email;
  }

  logger.debug('Email Address found', { emailAddress });
  if (!emailAddress) {
    logger.error('Missing Email Address in payload', { payload });
    return;
  }

  // 1. Look up user in Braze using email address
  const brazeUser = await lookupBrazeUser(emailAddress, logger);
  logger.debug('lookupBrazeUser(1):', { brazeUser });
  let braze_id = brazeUser?.braze_id;
  let external_id = brazeUser?.external_id;

  // 2. Create anonymous profile with email attribute if the users doesn't exist
  if (!braze_id) {
    await createAnonymousProfile(emailAddress, logger);

    let attempts = 0;
    do {
      const newBrazeUser = await lookupBrazeUser(emailAddress, logger);
      logger.debug('lookupBrazeUser:', { attempts, brazeUser });
      braze_id = newBrazeUser?.braze_id;
      if (!braze_id) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_PERIOD_MS));
      }
      attempts++;
    } while (!braze_id && attempts < 3);

    if (!braze_id) {
      logger.warn('Failed to create anonymous profile in Braze');
    }
  }

  // 3. Send custom event to Braze
  await sendCustomEvent(
    emailAddress,
    external_id,
    braze_id,
    event,
    payload ? payload : properties,
    time,
    logger
  );

  logger.info('Successfully processed event', { emailAddress });
}

/**
 * Looks up a Braze user by email.
 * @param emailAddress - Email address to look up
 * @param logger - Logger instance
 * @returns Braze user information
 */
async function lookupBrazeUser(emailAddress: string, logger: Logger) {
  const brazeExportRequest: BrazeExportUserRequest = {
    email_address: emailAddress,
    fields_to_export: ['external_id', 'braze_id', 'email', 'phone']
  };

  logger.info('Looking up Braze user', { brazeExportRequest });

  const exportResponse = await brazeExportUsers(brazeExportRequest, logger);
  return extractBrazeUser(exportResponse.data);
}

/**
 * Creates an anonymous profile in Braze with the given email address.
 * @param emailAddress - Email address to associate with the profile
 * @param logger - Logger instance
 */
async function createAnonymousProfile(emailAddress: string, logger: Logger) {
  logger.debug('Creating AnonymousProfile', { emailAddress });
  const createAnonymousProfileRequest: BrazeTrackRequest = {
    attributes: [
      {
        email: emailAddress,
        user_alias: {
          alias_name: emailAddress,
          alias_label: 'email'
        },
        _update_existing_only: false
      }
    ]
  };

  logger.info('Creating anonymous profile in Braze', {
    createAnonymousProfileRequest
  });
  const response = await brazeTrackUsers(createAnonymousProfileRequest, logger);
  logger.debug('Create annoymous response', { data: response.data });
}

/**
 * Sends a custom event to Braze.
 * @param emailAddress - Email address of the user
 * @param event - Event name
 * @param payload - Event payload
 * @param time - Event time
 * @param logger - Logger instance
 */
async function sendCustomEvent(
  emailAddress: string,
  external_id: string | undefined,
  braze_id: string | undefined,
  event: string,
  payload: any,
  time: string,
  logger: Logger
) {
  logger.info('sendCustomEvent', { emailAddress, braze_id, event, payload });
  const trackEventRequest: BrazeTrackRequest = {
    // attributes: [
    //   {
    //     email: emailAddress,
    //     user_alias: {
    //       alias_name: emailAddress,
    //       alias_label: 'email'
    //     }
    //   }
    // ],
    events: [
      brazeTransformEvent({
        name: eventNameMapping[event] || event,
        email: braze_id || external_id ? undefined : emailAddress,
        user_alias:
          braze_id || external_id
            ? undefined
            : {
                alias_name: emailAddress,
                alias_label: 'email'
              },
        _update_existing_only: braze_id || external_id ? undefined : false,
        external_id,
        braze_id: external_id ? undefined : braze_id,
        time: time,
        properties: payload
      })
    ]
  };

  logger.info('Sending custom event to Braze', { trackEventRequest });
  await brazeTrackUsers(trackEventRequest, logger);
}

/**
 * Parses an SQS record body safely.
 * @param record - Single SQS message record
 * @returns Parsed SQS message body
 */
function parseSQSMessage(record: SQSRecord): any {
  try {
    logger.info('Body', { body: record.body });
    return JSON.parse(record.body);
  } catch (error) {
    throw new Error(`Invalid SQS message format: ${error}`);
  }
}

/**
 * Extracts the Braze user information from the API response.
 * @param responseData - Response data from Braze API
 * @returns Braze user information containing braze_id or external_id
 */
export function extractBrazeUser(
  responseData: any
): { braze_id?: string; external_id?: string } | null {
  if (responseData && responseData.users && responseData.users.length > 0) {
    const user = responseData.users[0];
    return {
      braze_id: user.braze_id,
      external_id: user.external_id
    };
  }
  return null;
}
