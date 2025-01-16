import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { Context, Handler } from 'aws-lambda';
import type { Schema } from '../../data/resource';
import { appsyncClient } from '../../functions/utils/appsync-client';
import {
  CourseNote,
  prodCourseTitleLookup,
  prodLessonLookup,
  UserCourse
} from '../models/mongo/user-course';
import { closeMongoClient, getDocumentCollection } from '../utils/mongo-util';
import { createNote, getNote } from './note-migration';

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const DATABASE_NAME = process.env.DATABASE_NAME || 'GrowthDay';
const DB_CONNECTION_URI = process.env.DB_CONNECTION_URI!;

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'lesson-note-migration'
});

type ConsolidatedNote = {
  content: string;
  createdAt: number;
};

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
      'UserCourse',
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
  const cursor = collection.find({ uuid });

  for await (const doc of cursor) {
    ++itemCount;

    if (doc.uuid !== uuid) {
      logger.error('doc for incorrect user detected', { doc });
      throw new Error('Document belongs to a different user');
    }
    const userCourse: UserCourse = doc;

    logger.info('User course for notes + recently played.', { userCourse });

    await migrateProgressToRecentlyPlayed(userCourse, cognitoUserId);

    if (!userCourse.notes || userCourse.notes.length == 0) {
      // No note for this event.
      ++noNotesCount;
      continue;
    }

    let courseEntityId = prodCourseTitleLookup[userCourse.courseId];
    if (!courseEntityId) {
      logger.warn('Course ID is no longer avail', { userCourse });
      courseEntityId = 'course-no-longer-available';
    }

    const consolidatedNotes: Record<number, ConsolidatedNote> =
      consolidateNotes(userCourse.notes);
    let skipCount = 0;
    let createCount = 0;

    for (const [lessonId, note] of Object.entries(consolidatedNotes)) {
      const numericLessonId = Number(lessonId);
      // Resolve the slug-id from the lesson ID
      let entityId = prodLessonLookup[numericLessonId];

      if (!entityId) {
        logger.warn('lesson ID is no longer avail', { numericLessonId });
        entityId = 'lesson-no-longer-available';
      }

      const transformed: Schema['Note']['createType'] = {
        content: note.content,
        pinnedState: 'UNPINNED',
        parentType: 'ENTITY',
        parentId: entityId,
        entityType: 'COURSE_LESSON',
        entityId: entityId,
        createdAt: new Date(note.createdAt).toISOString(),
        owner: cognitoUserId
      };

      const existing = await getNote(
        cognitoUserId,
        transformed.entityId,
        transformed.parentId
      );

      logger.info('transformed note', {
        entityId,
        entityType: transformed.entityType,
        parentType: transformed.parentType
      });

      if (existing) {
        logger.info('Skipping existing note', { existing });
        ++skipCount;
      } else {
        const createResponse = await createNote(transformed);
        logger.info('Successfully created Note', { createResponse });
        ++createCount;
      }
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

function consolidateNotes(
  notes: Array<CourseNote>
): Record<number, ConsolidatedNote> {
  let result: Record<number, ConsolidatedNote> = {};

  // Group notes by lessonId
  const notesByLesson: Record<number, CourseNote[]> = notes.reduce(
    (acc, note) => {
      if (!acc[note.lessonId]) {
        acc[note.lessonId] = [];
      }
      acc[note.lessonId].push(note);
      return acc;
    },
    {} as Record<number, CourseNote[]>
  );

  // Process each lessonId group
  for (const [lessonId, lessonNotes] of Object.entries(notesByLesson)) {
    const sortedNotes = lessonNotes.sort((a, b) => a.videoTs - b.videoTs);

    const combinedNotes = sortedNotes
      .map((note) => note.noteContent)
      .join('<br><br>');

    // Find earliest timestamp for createdAt
    const createdAt = Math.min(...lessonNotes.map((note) => note.timestamp));

    // Store the result
    result[parseInt(lessonId)] = {
      content: combinedNotes,
      createdAt
    };
  }

  return result;
}

async function migrateProgressToRecentlyPlayed(
  userCourse: UserCourse,
  cognitoUserId: string
) {
  logger.info('Migrating Course', { userCourse });

  let courseEntityId = prodCourseTitleLookup[userCourse.courseId];
  if (!courseEntityId || courseEntityId === null) {
    logger.info(
      'Course is no longer valid so skipping RecentlyPlayed migration.'
    );
    return;
  }
  const existing = await getRecentlyPlayed(cognitoUserId, courseEntityId);

  if (existing) {
    logger.info('Skipping migration', {
      existing
    });
  } else {
    const transformed = await transformRecentlyPlayed(
      userCourse,
      cognitoUserId,
      courseEntityId
    );
    const createResponse = await createRecentlyPlayed(transformed);
    logger.info('Successfully created recently played', { createResponse });
  }
}

type RecentlyPlayed = Schema['RecentlyPlayed']['type'];
type CreateRecentlyPlayedInput = Schema['RecentlyPlayed']['createType'];

async function transformRecentlyPlayed(
  userCourse: UserCourse,
  cognitoUserId: string,
  entityId: string
): Promise<CreateRecentlyPlayedInput> {
  // Retrieve the entity info we need for the recently played.
  const entity = (await appsyncClient.graphql({
    query: getEntityDetailsQuery,
    variables: { id: entityId }
  })) as GraphQLResult<any>;

  let input: CreateRecentlyPlayedInput = {
    entityId,
    owner: cognitoUserId,
    entityType: 'COURSE',
    playbackPercentage: 10,
    lastPlayedAt: new Date(userCourse.updateTimestamp).toISOString(),
    images: entity.data?.getEntity?.images ?? []
  };

  // Check if lessonProgress exists and is an array
  if (userCourse.lessonProgress && Array.isArray(userCourse.lessonProgress)) {
    // Loop through the lessons and add the children to the input.
    for (const lesson of userCourse.lessonProgress) {
      if (!input.children) {
        input.children = [];
      }
      input.children.push({
        entityId: prodLessonLookup[lesson.lessonId],
        playbackPercentage: lesson.complete ? 100 : lesson.percentage,
        lastPlayedAt: new Date(lesson.updatedTimestamp).toISOString()
      });
    }
  }

  return input;
}

export async function getRecentlyPlayed(
  owner: string,
  entityId: string
): Promise<RecentlyPlayed | null> {
  try {
    logger.info('Looking for recently Played:', { owner, entityId });
    if (!owner || !entityId) {
      return null;
    }

    const result = (await appsyncClient.graphql({
      query: listRecentlyPlayedByOwnerAndEntityIdQuery,
      variables: { owner, entityId }
    })) as GraphQLResult<any>;

    logger.info('Fetched entry from AppSync', { result });

    if (
      !result?.data?.listRecentlyPlayedByOwnerAndEntityId ||
      result?.data?.listRecentlyPlayedByOwnerAndEntityId.length == 0
    ) {
      return null;
    }

    return result?.data?.listRecentlyPlayedByOwnerAndEntityId[0];
  } catch (error) {
    logger.error('Error fetching from AppSync:', { error });
    throw new Error('Failed to fetch RecentlyPlayed');
  }
}

export async function createRecentlyPlayed(
  entry: CreateRecentlyPlayedInput
): Promise<any> {
  try {
    logger.info('Creating recently played', { entry });
    const result = (await appsyncClient.graphql({
      query: createRecentlyPlayedQuery,
      variables: { input: entry }
    })) as GraphQLResult<any>;

    if (result?.errors?.length) {
      throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
    }

    return result;
  } catch (error) {
    logger.error('Error creating recentlyPlayed in AppSync:', { error });
    throw new Error('Failed to create recentlyPlayed');
  }
}

const createRecentlyPlayedQuery = /* GraphQL */ `
  mutation CreateRecentlyPlayed($input: CreateRecentlyPlayedInput!) {
    createRecentlyPlayed(input: $input) {
      id
      lastPlayedAt
      owner
      entityType
      entityId
      playbackPercentage
      children {
        entityId
        lastPlayedAt
        playbackPercentage
      }
      images {
        height
        imageType
        url
        width
      }
    }
  }
`;

const listRecentlyPlayedByOwnerAndEntityIdQuery = /* GraphQL */ `
  query ListRecentlyPlayedByOwnerAndEntityId($owner: String!, $entityId: ID!) {
    listRecentlyPlayedByOwnerAndEntityId(
      owner: $owner
      entityId: { eq: $entityId }
    ) {
      items {
        entityId
        entityType
        id
        images {
          height
          imageType
          url
          width
        }
        lastPlayedAt
        owner
        playbackPercentage
        createdAt
        updatedAt
        children {
          entityId
          lastPlayedAt
          playbackPercentage
        }
      }
      nextToken
    }
  }
`;

// Get the minimal set of entity information needed for the recently played from the course
const getEntityDetailsQuery = /* GraphQL */ `
  query GetEntity($id: ID!) {
    getEntity(id: $id) {
      entityType
      id
      images {
        height
        imageType
        url
        width
      }
    }
  }
`;
