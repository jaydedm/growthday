import { ObjectId } from 'mongodb';
import { Schema } from '../../../data/resource';
import { MongoDocument } from '../../utils/mongo-util';

// Enumerates the types of entities from mongo object
// export enum EntityType {
//   GROWTH_GROUP
// }

// Represents a user's note, which can be associated with various entity types from mongo object
export interface UserNote {
  _id: ObjectId;
  uuid: string;
  entityType: string;
  entityId: string;
  subEntityId: string;
  content: string;
  pinned: boolean;
  notePhotos: { [key: string]: string };
  timeCode: number | null;
  textNote: boolean;
  createTimestamp: number;
}

// Partial of the document in Mongo.
export interface GrowthGroupInstance extends MongoDocument {
  _id: ObjectId;
  groupId: string;
  title: string;
  agenda: string;
  date: string;
  time: string;
  duration: number;
  startTime: number;
  endTime: number;
  type: string;
  channel: string;
  uuid: string;
  ianaTimeZone: string;
  slug: string;
  state: string;
  strapiId: number;
  isWorkshop: boolean;
}

export type NoteParentType = 'ENTITY' | 'MEETUP' | 'CHALLENGE_PROGRESS';
export type EntityType = Schema['Entity']['type']['entityType'];

// Transforms a UserNote object into a Note object compatible with the Schema
export function transformUserNoteToNote(
  userNote: UserNote,
  owner: string,
  entityId: string,
  isWorkshop: boolean
): Schema['Note']['createType'] {
  return {
    content: userNote.content,
    pinnedState: userNote.pinned ? 'PINNED' : 'UNPINNED',
    parentType: entityTypeToNoteParentType(userNote.entityType, isWorkshop),
    parentId: entityId,
    entityId: entityId,
    entityType: transformEntityType(userNote.entityType, isWorkshop),
    createdAt: new Date(userNote.createTimestamp).toISOString(),
    owner: owner
  };
}

function entityTypeToNoteParentType(
  entityType: string,
  isWorkshop: boolean
): NoteParentType {
  if (entityType === 'GROWTH_GROUP' && !isWorkshop) {
    return 'MEETUP';
  } else if (entityType === 'GROWTH_GROUP' && !isWorkshop) {
    return 'ENTITY';
  } else if (entityType === 'CHALLENGE') {
    return 'CHALLENGE_PROGRESS';
  }

  return 'ENTITY';
}

function transformEntityType(
  entityType: string,
  isWorkshop: boolean
): EntityType | undefined {
  switch (entityType) {
    case 'LESSON':
      return 'COURSE_LESSON';
    case 'CHALLENGE':
      return 'CHALLENGE';
    case 'LIVE':
      return 'REPLAY';
    case 'GROWTH_GROUP':
      if (isWorkshop) {
        return 'EVENT';
      } else {
        // The EntityType is not set for this 2.0 type.  We use parentType in 3.0
        return undefined;
      }
  }
}
