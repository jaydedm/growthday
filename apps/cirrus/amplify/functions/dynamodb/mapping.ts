import { AttributeValue } from 'aws-lambda/trigger/dynamodb-stream';
import { Entity } from '../types';
import { Logger } from '@aws-lambda-powertools/logger';
import { joinToString } from '../../utils/common';
import { LIMIT_CATEGORICAL_DATA } from '../../constants';

const USER_ID_SEP = '::';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'EntityMapper'
});

/**
 * Converts nimbus `Entity` Dynamo representation to `Entity` object.
 */
export function toEntityFromDbItem<T extends { S?: string; L?: T[] }>(
  dbItem: Record<string, T> | undefined,
  unpublish: boolean = false
): Entity | null {
  if (!dbItem) {
    return null;
  }

  const id = dbItem.id?.S;
  const entityType = dbItem.entityType?.S;

  if (!id || !entityType) {
    logger.info(`Entity id or entity type is empty, cannot process`);
    return null;
  }

  return {
    id: id,
    entityType,
    title: dbItem.title?.S,
    tags: joinTags(dbItem.tags?.L),
    createdAt: dbItem.createdAt?.S,
    updatedAt: dbItem.updatedAt?.S,
    publishAt: unpublish ? null : dbItem.publishAt?.S
  };
}

function joinTags(tags: AttributeValue[] | undefined): string | null {
  if (!tags) {
    return null;
  }
  return joinToString(
    tags.map((it) => it?.S).filter((it) => it) as string[],
    LIMIT_CATEGORICAL_DATA
  );
}

/**
 * Retrieves userId from `owner` in the form `{uuid}::{uuid}`.
 */
export function toUserId(owner: string | undefined): string | null {
  if (!owner) {
    return null;
  }
  return owner.includes(USER_ID_SEP) ? owner.split(USER_ID_SEP)[0] : owner;
}

/**
 * Converts Dynamo DB attribute number from "N" (which is a string) to number.
 *
 * @param dbImage - The table row
 * @param key - The name of table column
 */
export function toInt(
  dbImage: { [key: string]: AttributeValue },
  key: string
): number | null {
  try {
    const value = dbImage[key].N;
    if (value) {
      const number = Number(value);
      if (isNaN(number)) {
        logger.warn(`${key} with value: ${value} is not a number`);
        return null;
      }
      return Math.trunc(number);
    }
    return null;
  } catch (error: any) {
    return null;
  }
}
