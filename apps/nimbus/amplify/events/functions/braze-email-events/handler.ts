import { Logger } from '@aws-lambda-powertools/logger';
import { SQSEvent, SQSHandler, SQSRecord } from 'aws-lambda';
import {
  BrazeExportUserRequest,
  brazeExportUsers,
  BrazeTrackRequest,
  brazeTrackUsers,
  brazeTransformEvent
} from '../../../functions/utils/braze';

export const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'BrazeEmailEventHandler'
});

// Rewrite incoming events to the better names.
const eventNameMapping: Record<string, string> = {
  'form_submission.created': 'form_submitted'
  // Add more mappings here as needed
};

export const handler: SQSHandler = async (event: SQSEvent): Promise<void> => {
  logger.info('Received SQS event', { event });

  for (const record of event.Records) {
    try {
      logger.info('processing record', { record });
      const parsedBody = parseSQSMessage(record);
      logger.info('parsedBody', { parsedBody });
      const { properties, time } = parsedBody;
      const { eventName, payload } = properties;

      logger.info('body attributes', { properties, time, eventName, payload });

      // Extract email address and form_title
      const emailAddress = payload?.['Email Address']?.trim() ?? null;
      const formTitle = payload?.['form_title']?.trim() ?? null;

      if (!emailAddress) {
        logger.error('Missing Email Address in payload', { payload });
        continue;
      }

      if (!formTitle) {
        logger.warn('Missing form_title in payload', { payload });
      }

      // 1. Look up user in Braze using email address
      const brazeExportRequest: BrazeExportUserRequest = {
        email_address: emailAddress,
        fields_to_export: ['external_id', 'braze_id', 'email', 'phone']
      };

      logger.info('Looking up Braze user', { brazeExportRequest });

      const exportResponse = await brazeExportUsers(brazeExportRequest, logger);

      const brazeUser = extractBrazeUser(exportResponse.data);
      let braze_id = undefined;
      let external_id = undefined;
      if (brazeUser) {
        braze_id = brazeUser.braze_id;
        external_id = brazeUser.external_id;
      }

      // 2. Transform event into the required format
      const trackRequest: BrazeTrackRequest = {
        attributes: [
          {
            email: emailAddress,
            external_id,
            braze_id,
            _update_existing_only: false,
            user_alias: {
              alias_name: emailAddress,
              alias_label: 'email'
            }
          }
        ],
        events: [
          brazeTransformEvent({
            name: eventNameMapping[eventName] || eventName,
            external_id,
            braze_id,
            email: emailAddress,
            time: time,
            properties: payload,
            user_alias: {
              alias_name: emailAddress,
              alias_label: 'email'
            }
          })
        ]
      };

      logger.info('Sending transformed event to Braze', { trackRequest });

      // 3. Send transformed event to Braze
      await brazeTrackUsers(trackRequest, logger);

      logger.info('Successfully processed event', { emailAddress });
    } catch (error: any) {
      logger.error('Error processing SQS record', {
        record,
        error: error.message
      });
    }
  }
};

/**
 * Parses an SQS record body safely.
 * @param record - Single SQS message record
 * @returns Parsed SQS message body
 */
function parseSQSMessage(record: SQSRecord): any {
  try {
    logger.info('body', { body: record.body });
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
function extractBrazeUser(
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
