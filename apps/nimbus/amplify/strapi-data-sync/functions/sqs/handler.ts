import { Logger } from '@aws-lambda-powertools/logger';
import type { SQSHandler } from 'aws-lambda';
import dayjs from 'dayjs';
import { getStrapiItem } from '../../utils/strapi-axios';
import { handlers } from './handlers';
import { StrapiEventData, StrapiEventEntry, StrapiEventEnum } from './types';
import utc from 'dayjs/plugin/utc';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);
dayjs.extend(utc);

const logger = new Logger({ serviceName: 'SyncHandler' });

export async function syncToStrapi(message: StrapiEventData) {
  const handler = handlers[message.model];

  if (!handler) {
    logger.warn('Handler not found for model: ', message.model);
    return;
  }

  const entry: StrapiEventEntry = await getStrapiItem(
    message.model,
    message.entry.id
  );

  logger.info(
    `Processing ${message.event} event for model ${message.model}, entry `,
    { entry }
  );

  // publishedAt could be either null, undefined or string.
  //
  // undefined - draft mode is not active
  // null - draft mode active, but unpublished entry
  // string - draft mode active, published entry

  switch (message.event) {
    // Check for entry without draft mode
    case StrapiEventEnum.CREATE:
      if (typeof entry.publishedAt === 'undefined') {
        logger.info(`[${message.model}] Creating entry for CREATE event.`);
        await handler.upsert(entry);
      } else {
        logger.info(
          `[${message.model}] Entry has 'publishedAt', skipping CREATE event.`
        );
      }
      break;
    // Check for entry without draft mode or published entry
    case StrapiEventEnum.UPDATE:
    case StrapiEventEnum.PUBLISH:
      if (entry.publishedAt !== null) {
        logger.info(
          `[${message.model}] Updating entry for ${message.event} event.`
        );
        await handler.upsert(entry);
      } else {
        logger.info(
          `[${message.model}] Entry unpublished, skipping ${message.event} event.`
        );
      }
      break;
    case StrapiEventEnum.UNPUBLISH:
    case StrapiEventEnum.DELETE:
      logger.info(
        `[${message.model}] Deleting entry for ${message.event} event.`
      );
      await handler.delete(entry);
      break;
    default:
      logger.warn(`[${message.model}] Unhandled event type: ${message.event}`);
  }
}

export const handler: SQSHandler = async (event) => {
  logger.info('Received SQS event', { event });
  for (const record of event.Records) {
    logger.info('Processing record', record.messageId);
    let data: StrapiEventData | undefined;
    data = JSON.parse(record.body);
    logger.info('Parsed event data', { data });

    if (data) {
      logger.info('Syncing to Strapi');
      await syncToStrapi(data);
      logger.info('Sync complete', { data });
    }
  }
};
