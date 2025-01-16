import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { Context, Handler } from 'aws-lambda';
import type { Schema } from '../../data/resource';
import { appsyncClient } from '../../functions/utils/appsync-client';
import {
  GrowthGroupInstance,
  transformUserNoteToNote,
  UserNote
} from '../models/mongo/note';
import {
  closeMongoClient,
  getDocumentCollection,
  getDocuments
} from '../utils/mongo-util';

type NoteModel = Schema['Note']['type'];
type CreateNoteInput = Schema['Note']['createType'];

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const DATABASE_NAME = process.env.DATABASE_NAME || 'GrowthDay';
const DB_CONNECTION_URI = process.env.DB_CONNECTION_URI!;

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'note-migration'
});

/**
 * Migrates an existing user's daily scores from MongoDB to AppSync.
 */
export const handler: Handler<unknown, unknown> = async (
  event,
  context: Context
) => {
  logger.debug('Received event', { event, context });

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
      'UserNote',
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
  let createCount = 0;
  let noNotesCount = 0;
  const cursor = collection.find({ uuid }, { enableUtf8Validation: false });

  for await (const doc of cursor) {
    ++itemCount;
    logger.info('Note Info', { id: doc._id, uuid: doc.uuid, itemCount });

    if (doc.uuid !== uuid) {
      logger.error('Assessment for incorrect user detected', { doc });
      throw new Error('Document belongs to a different user');
    }
    const userNote: UserNote = doc;

    if (userNote.entityType != 'GROWTH_GROUP') {
      logger.error('Unexpected entity Type in Note', { userNote });
      throw new Error('Unexpected Note Type!');
    }

    if (!userNote.content || userNote.content.length == 0) {
      // No note for this event.
      ++noNotesCount;
      continue;
    }

    // Resolve the slug-id from the GG instance
    const { slugId, isWorkshop } = await getGroupInstanceSlugId(
      userNote.subEntityId
    );

    const transformed = transformUserNoteToNote(
      doc as UserNote,
      cognitoUserId,
      slugId,
      isWorkshop
    );

    logger.info('transformed note', {
      slugId,
      entityType: transformed.entityType,
      parentType: transformed.parentType
    });
    if (!transformed.entityId) {
      logger.warn('Transformed Note has no entity-id', { transformed });
      ++skipCount;
      continue;
    }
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
    noNote: noNotesCount
  };
}

async function getGroupInstanceSlugId(
  instanceId: string
): Promise<{ slugId: string; isWorkshop: boolean }> {
  try {
    logger.info('Looking up GroupId', { instanceId });

    const docs = await getDocuments(
      DB_CONNECTION_URI,
      DATABASE_NAME,
      'GrowthGroupInstance',
      { id: instanceId },
      10,
      0
    );

    // Get the slugId from the GGInstance
    if (docs.length > 0) {
      const ggInstance = docs[0] as GrowthGroupInstance;
      logger.info('Found GG Instance', { ggInstance });
      return { slugId: ggInstance.slug, isWorkshop: ggInstance.isWorkshop };
    } else {
      logger.warn('Unable to find GG Instance');
    }

    return { slugId: '', isWorkshop: false };
  } catch (error) {
    logger.error('Error fetching group instance ID', { instanceId, error });
    throw new Error('Failed to fetch Group Information for Note');
  }
}

export async function getNote(
  owner: string,
  entityId: string,
  parentId: string
): Promise<NoteModel | null> {
  try {
    logger.debug('Looking for note:', { entityId, owner, parentId });
    const result = (await appsyncClient.graphql({
      query: getNoteQuery,
      variables: { entityId, owner, parentId }
    })) as GraphQLResult<any>;

    logger.debug('Fetched note from AppSync', { result });

    return result?.data?.getNote;
  } catch (error) {
    logger.error('Error fetching note from AppSync:', { error });
    throw new Error('Failed to fetch note');
  }
}

/**
 * Creates a new daily lifescore in AppSync.
 */
export async function createNote(note: CreateNoteInput): Promise<any> {
  try {
    if (note.content.length > 400000) {
      logger.warn('NOTE TOO BIG', {
        owern: note.owner,
        entityId: note.entityId
      });
      return {};
    }
    logger.info('Creating note', { note });
    const result = (await appsyncClient.graphql({
      query: createNoteQuery,
      variables: { input: note }
    })) as GraphQLResult<any>;

    if (result?.errors?.length) {
      throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
    }

    return result;
  } catch (error) {
    logger.error('Error creating note in AppSync:', { error });
    throw new Error('Failed to create note');
  }
}

const getNoteQuery = /* GraphQL */ `
  query GetNote($entityId: String!, $owner: String!, $parentId: ID!) {
    getNote(entityId: $entityId, owner: $owner, parentId: $parentId) {
      entityId
      entityType
      parentId
      parentType
      owner
      content
      pinnedState
      createdAt
      updatedAt
    }
  }
`;

const createNoteQuery = /* GraphQL */ `
  mutation CreateNote($input: CreateNoteInput!) {
    createNote(input: $input) {
      entityId
      entityType
      parentId
      parentType
      owner
      createdAt
      updatedAt
    }
  }
`;
