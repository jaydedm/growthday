import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Context, Handler } from 'aws-lambda';
import type { Schema } from '../../data/resource';
import { LiveEvent, prodEventLookup } from '../models/mongo/live-event';
import { closeMongoClient, getDocumentCollection } from '../utils/mongo-util';
import { createNote, getNote } from './note-migration';

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const DATABASE_NAME = process.env.DATABASE_NAME || 'GrowthDay';
const DB_CONNECTION_URI = process.env.DB_CONNECTION_URI!;

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'event-note-migration'
});

/**
 * Migrates an existing user's replay notes from MongoDB to AppSync.
 */
export const handler: Handler<unknown, unknown> = async (
  event,
  context: Context
) => {
  logger.info('Received event', { event, context });

  const { cognitoUserId, uuid } = event as {
    cognitoUserId: string;
    uuid: string;
  };
  logger.info('Processing migration for user', { uuid, cognitoUserId });

  if (!uuid || !cognitoUserId) {
    // Skip empty user
    logger.warn('User missing skipping invocatation');
    return {};
  }

  let client;

  try {
    // Initialize MongoDB connection
    const { collection, client: mongoClient } = await getDocumentCollection(
      DB_CONNECTION_URI,
      DATABASE_NAME,
      'LiveEvents',
      logger
    );
    client = mongoClient;

    return await processDocuments(collection, cognitoUserId, uuid);
  } catch (error) {
    logger.error('Error during migration:', { error });
    throw error;
  } finally {
    if (client) {
      closeMongoClient(client);
      logger.info('MongoDB client connection closed');
    }
  }
};

/**
 * Processes documents in MongoDB and migrates them to AppSync.
 */
async function processDocuments(
  collection: any,
  cognitoUserId: string,
  uuid: string
) {
  let itemCount = 0;
  let skipCount = 0;
  let noNotesCount = 0;
  let notFoundCount = 0;
  let createCount = 0;
  const cursor = collection.find({ uuid });

  for await (const doc of cursor) {
    ++itemCount;

    if (doc.uuid !== uuid) {
      logger.error('Assessment for incorrect user detected', { doc });
      throw new Error('Document belongs to a different user');
    }
    const liveEvent: LiveEvent = doc;

    if (!liveEvent.eventNotes || liveEvent.eventNotes.length == 0) {
      // No note for this event.
      logger.debug('No note for Event', { liveEvent });
      ++noNotesCount;
      continue;
    }

    // Handle for deleted events.
    let entityId = 'event-no-longer-available';
    if (liveEvent.eventId in prodEventLookup) {
      entityId = prodEventLookup[liveEvent.eventId];
    } else {
      ++notFoundCount;
    }

    // Resolve the slug-id from the event ID
    const transformed: Schema['Note']['createType'] = {
      content: liveEvent.eventNotes,
      pinnedState: liveEvent.pinned ? 'PINNED' : 'UNPINNED',
      parentType: 'ENTITY',
      entityType: 'REPLAY',
      parentId: entityId,
      entityId: entityId,
      createdAt: new Date(liveEvent.createTimestamp).toISOString(),
      owner: cognitoUserId
    };

    logger.info('transformed note', {
      entityId,
      entityType: transformed.entityType,
      parentType: transformed.parentType
    });

    const existing = await getNote(
      cognitoUserId,
      transformed.entityId,
      transformed.parentId
    );

    if (existing) {
      logger.info('Skipping existing note', {
        existing
      });
      ++skipCount;
    } else {
      const createResponse = await createNote(transformed);
      logger.info('Successfully created Note', { createResponse });
      ++createCount;
    }
  }

  logger.info('Processed document count', { itemCount });

  return {
    uuid,
    total: itemCount,
    skipped: skipCount,
    created: createCount,
    noNote: noNotesCount,
    notFound: notFoundCount
  };
}
