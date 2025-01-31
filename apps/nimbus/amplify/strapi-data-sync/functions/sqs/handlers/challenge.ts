import dayjs from 'dayjs';
import { v5 as uuidV5 } from 'uuid';
import { toHTML } from '../../../../utils/html';
import { EntityModel } from '../appsync-models/entity';
import { toEntityImage } from '../custom-types/entity-image';
import { toRequiredEntitlements } from '../custom-types/required-entitlements';
import { toShareContent } from '../custom-types/share-content';
import { IChallenges } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateEntityInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { AssetHandler } from './asset';
import { ChallengeDay } from './challenge-day';
import { ChallengeRelationshipsHandler } from './challenge-relations';
import { ChallengeTask } from './challenge-task';

export class ChallengeHandler extends SyncHandler {
  constructor() {
    super(EntityModel, {
      hasMany: {
        assets: {
          modelKey: 'entityId',
          handler: new AssetHandler()
        }
      },
      hasOne: {
        relations: {
          modelKey: 'childId',
          handler: new ChallengeRelationshipsHandler()
        }
      }
    });
  }

  /**
   * Extracts and formats properties from a challenge entry.
   *
   * @param entry - The challenge entry to extract properties from.
   * @returns An object containing formatted challenge properties.
   */
  getChallengeProps(entry: IChallenges) {
    /**
     * Generates a unique slug ID for the challenge entry.
     * If `titleUid` exists, it uses that; otherwise, it generates a UUID based on the entry ID.
     *
     * UUID version 5 generates a unique identifier based on a namespace identifier and a name.
     * In this context, the namespace is a constant value defined by `UUID_NAMESPACE`, and the name is
     * a combination of the string 'challenges' and the `id` of the entry.
     *
     * The UUID namespace ensures that the same inputs (namespace and name) will always produce the same output UUID.
     * This is useful for generating consistent, reproducible unique identifiers.
     *
     */
    const entityId =
      entry.titleUid || uuidV5('challenges' + entry.id, UUID_NAMESPACE);

    /**
     * Formats the start date of the challenge entry to an ISO string.
     * If the start date does not exist, it returns an empty string.
     */
    const startTime = entry.startDate
      ? dayjs.utc(entry.startDate).toISOString()
      : '';

    /**
     * Formats the end date of the challenge entry to 'YYYY-MM-DD'.
     * If the end date does not exist, it calculates the valid until date based on the start date and the length of the custom challenge.
     * If neither end date nor start date exists, it returns an empty string.
     */
    const validUntil = entry.endDate
      ? dayjs.utc(entry.endDate).endOf('d').toISOString()
      : startTime
        ? dayjs
            .utc(startTime)
            .add(Math.max(0, entry.customChallenge.length - 1), 'd')
            .endOf('d')
            .toISOString()
        : '';

    /**
     * Formats the publish date of the challenge entry to 'YYYY-MM-DD'.
     * If the publish date does not exist, it returns null.
     */
    const publishAt = entry.publishedAt
      ? dayjs(entry.publishedAt).format('YYYY-MM-DD')
      : null;

    return {
      entityId,
      startTime,
      validUntil,
      publishAt
    };
  }

  /**
   * Calculates the start time for a challenge day.
   * If a specific date is provided, it formats it to an ISO string.
   * If no specific date is provided, it calculates the date based on the start time and the index.
   * If neither date nor start time are provided, it returns an empty string.
   *
   * @param date - The specific date for the challenge day.
   * @param index - The index of the challenge day.
   * @param startTime - The start time of the challenge.
   * @returns The calculated start time for the challenge day.
   */
  getChallengeDayStarTime(
    date?: string,
    index: number = 0,
    startTime?: string
  ) {
    return date
      ? dayjs.utc(date).toISOString()
      : startTime
        ? dayjs(startTime).add(index, 'day').toISOString()
        : '';
  }

  /**
   * Transforms a raw challenge entry into a processed entry.
   *
   * @param entry - The raw challenge entry to transform.
   * @returns The transformed challenge entry.
   */
  transformRawEntry(entry: IChallenges): any {
    super.transformRawEntry(entry);

    const { entityId, publishAt, startTime } = this.getChallengeProps(entry);

    const days: ChallengeDay[] = entry.customChallenge.map((day, dayIndex) => ({
      ...day,
      rootEntityId: entityId,
      order: dayIndex,
      tasks: day.customChallengeTasks.map(
        (task, taskIndex): ChallengeTask => ({
          ...task,
          order: taskIndex,
          rootEntityId: entityId,
          publishAt
        })
      ),
      publishAt,
      startTime: this.getChallengeDayStarTime(day.date, dayIndex, startTime)
    }));

    const assets: any[] = [];

    if (entry.welcomeVideoUrl) {
      assets.push({
        url: entry.welcomeVideoUrl,
        parentId: entityId,
        title: entry.welcomeTitle,
        description: entry.welcomeDescription
      });
    }

    if (!assets.length && entry.welcomeImage) {
      assets.push({
        url: entry.welcomeImage.url,
        parentId: entityId,
        title: entry.welcomeTitle,
        description: entry.welcomeDescription
      });
    }

    const transformedEntry = {
      ...entry,
      assets,
      duration: days.length,
      relations: {
        parentId: entityId,
        days
      }
    };

    console.debug(
      `[transformedEntry ${this.modelName}] Transformed Entry `,
      JSON.stringify(transformedEntry, null, 2)
    );

    return transformedEntry;
  }

  /**
   * Transforms a challenge entry into a CreateEntityInput object.
   *
   * @param entry - The challenge entry to transform.
   * @returns The transformed CreateEntityInput object.
   */
  transform(entry: IChallenges): CreateEntityInput {
    super.transform(entry);

    const { entityId, startTime, validUntil, publishAt } =
      this.getChallengeProps(entry);

    return {
      id: entityId,
      rootEntityId: null,
      title: entry.title || '',
      order: 0,
      description: toHTML(entry.description),
      entityType: 'CHALLENGE',
      visibility: 'PUBLIC',
      liveState: entry.evergreenChallenge ? 'ON_DEMAND' : 'LIVE',
      startTime,
      validUntil,
      publishAt,
      duration: entry.customChallenge.length,
      requiredEntitlements: toRequiredEntitlements(entry.entitlement),
      enforceEntitlementsAt: entry.entitlement?.enforceEntitlementsAt,
      shareContent: entry.shareContent
        ? toShareContent(entry.shareContent)
        : null,
      images: [
        ...(entry.desktopThumbnail
          ? [toEntityImage(entry.desktopThumbnail, 'LANDSCAPE')]
          : []),
        ...(entry.mobileThumbnail
          ? [toEntityImage(entry.mobileThumbnail, 'PORTRAIT')]
          : [])
      ]
    };
  }
}
