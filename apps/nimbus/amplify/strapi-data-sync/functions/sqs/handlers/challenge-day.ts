import dayjs from 'dayjs';
import { v5 as uuidV5 } from 'uuid';
import { EntityModel } from '../appsync-models/entity';
import { ICustomChallenge } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateEntityInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { ChallengeDayRelationshipsHandler } from './challenge-day-relations';
import { ChallengeTask } from './challenge-task';

export type ChallengeDay = ICustomChallenge & {
  rootEntityId: string;
  order: number;
  tasks: ChallengeTask[];
  publishAt: string | null;
  startTime: string;
};

export class ChallengeDayHandler extends SyncHandler {
  constructor() {
    super(EntityModel, {
      hasOne: {
        relations: {
          modelKey: 'childId',
          handler: new ChallengeDayRelationshipsHandler()
        }
      }
    });
  }

  /**
   * Generates a unique slug ID for a challenge day using UUID version 5.
   *
   * UUID version 5 generates a unique identifier based on a namespace identifier and a name.
   * In this context, the namespace is a constant value defined by `UUID_NAMESPACE`, and the name is
   * a combination of the `rootEntityId` of the challenge and the `nameUid` or `id` of the day.
   *
   * The UUID namespace ensures that the same inputs (namespace and name) will always produce the same output UUID.
   * This is useful for generating consistent, reproducible unique identifiers.
   *
   * @param entry - The challenge day to generate the slug ID for.
   * @returns The generated slug ID as a string.
   */
  getSlugId(entry: ChallengeDay): string {
    return uuidV5(
      entry.rootEntityId + 'day' + (entry.nameUid || entry.id),
      UUID_NAMESPACE
    );
  }

  /**
   * Transforms a raw challenge day entry into a processed entry.
   *
   * @param entry - The raw challenge day entry to transform.
   * @returns The transformed challenge day entry.
   */
  transformRawEntry(entry: ChallengeDay): any {
    super.transform(entry);

    const parentId = this.getSlugId(entry);

    return {
      ...entry,
      relations: {
        parentId,
        tasks: entry.tasks
      }
    };
  }

  /**
   * Transforms a challenge day entry into a CreateEntityInput object.
   *
   * @param entry - The challenge day entry to transform.
   * @returns The transformed CreateEntityInput object.
   */
  transform(entry: ChallengeDay): CreateEntityInput {
    super.transform(entry);
    return {
      id: this.getSlugId(entry),
      rootEntityId: entry.rootEntityId,
      title: entry.name ?? '',
      order: entry.order || 0,
      entityType: 'CHALLENGE_DAY',
      visibility: 'PUBLIC',
      liveState: 'ON_DEMAND',
      publishAt: entry.publishAt,
      startTime: entry.date
        ? dayjs.utc(entry.date).toISOString()
        : entry.startTime
    };
  }
}
