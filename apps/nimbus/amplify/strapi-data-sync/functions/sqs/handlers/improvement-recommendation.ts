import { v5 as uuidV5 } from 'uuid';
import { toHTML } from '../../../../utils/html';
import { Slugify } from '../../../../utils/slugify';
import { EntityModel } from '../appsync-models/entity';
import {
  EnumImprovementRecommendationsImprovementType,
  IImprovementRecommendations
} from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateEntityInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { AssetHandler } from './asset';
import dayjs from 'dayjs';

export class ImprovementRecommendationHandler extends SyncHandler {
  constructor() {
    super(EntityModel, {
      hasMany: {
        assets: {
          modelKey: 'entityId',
          handler: new AssetHandler()
        }
      }
    });
  }

  /**
   * Generates a slug ID for an improvement recommendation entry.
   *
   * The slug ID is created using the following logic:
   * 1. **Improvement Title Present**:
   *    - If `improvementTitle` exists, it is trimmed, converted to a slug, and
   *      concatenated with `entry.id` using a hyphen.
   * 2. **Improvement Description Present**:
   *    - If `improvementTitle` is absent but `improvementDescription` exists,
   *      it is trimmed, truncated to 24 characters, converted to a slug, and
   *      concatenated with `entry.id` using a hyphen.
   * 3. **Neither Present**:
   *    - If both are absent, a UUID v5 is generated using the id, wistiaLink,
   *      createDate, and the improvementLink.
   *
   * @param entry - The entry object containing `improvementTitle` and/or `improvementDescription`.
   * @returns The generated slug ID as a string.
   */
  getSlugId(entry: IImprovementRecommendations): string {
    if (entry.improvementTitle) {
      // Use the trimmed improvementTitle to create the slug ID
      const titleSlug = Slugify.toSlug(entry.improvementTitle.trim());
      return `${titleSlug}-${entry.id}`;
    } else if (entry.improvementDescription) {
      // Use the trimmed and truncated improvementDescription to create the slug ID
      const truncatedDescription = entry.improvementDescription
        .trim()
        .substring(0, 24);
      const descriptionSlug = Slugify.toSlug(truncatedDescription);
      return `${descriptionSlug}-${entry.id}`;
    }

    return uuidV5(
      `${entry.id}` +
        entry.createdAt +
        entry.wistiaLink +
        entry.improvementTypeLink,
      UUID_NAMESPACE
    );
  }

  /**
   * Translate the media link into an Asset for the entity
   *
   * @param entry - The entry object.
   * @param assets - The assets array to be populated.
   * @param slugId - The slug ID of the entry.
   */
  getMediaAssets(
    entry: IImprovementRecommendations,
    assets: any[],
    slugId: string
  ): void {
    if (entry.wistiaLink) {
      assets.push({ wistiaId: entry.wistiaLink, parentId: slugId });
    }
    if (entry.improvementTypeLink) {
      const entryType =
        entry.improvementType ==
        EnumImprovementRecommendationsImprovementType.Video
          ? 'VIDEO_URL'
          : 'AUDIO_URL';
      assets.push({
        url: entry.improvementTypeLink,
        parentId: slugId,
        entryType: entryType
      });
    }
  }

  /**
   * Transforms the raw entry by adding assets.
   *
   * @param entry - The entry object.
   * @returns The transformed entry.
   */
  transformRawEntry(entry: IImprovementRecommendations): any {
    super.transformRawEntry(entry);
    const assets: any[] = [];
    const slugId = this.getSlugId(entry);
    this.getMediaAssets(entry, assets, slugId);

    const transformedEntry = { ...entry, slugId, assets };
    this.logger.info('Transformed entry', { transformedEntry });
    return transformedEntry;
  }

  /**
   * Transforms the entry to the desired output format.
   *
   * @param entry - The entry object.
   * @returns The transformed entry.
   */
  transform(entry: IImprovementRecommendations): CreateEntityInput {
    super.transform(entry);
    /*
TODO: Get the images from Wistia.
    const images = [
      ...(entry.banner?.formats?.large
        ? [toEntityImage(entry.banner.formats.large, 'BANNER')]
        : []),
      ...(entry.banner?.formats?.thumbnail
        ? [toEntityImage(entry.banner.formats.thumbnail, 'THUMBNAIL')]
        : []),
      ...(entry.endedBanner
        ? [toEntityImage(entry.endedBanner, 'ENDED_BANNER')]
        : []),
      ...(entry.replayBanner
        ? [toEntityImage(entry.replayBanner, 'REPLAY_BANNER')]
        : [])
    ];
*/
    let title = entry.improvementTitle;
    // Check for some error cases
    // if the title is empty we need to find a title for it.
    if (!title) {
      if (entry.improvementDescription) {
        // Use the description as the title if no title is provided, truncated to a reasonable length
        title = entry.improvementDescription;
      } else {
        // If neither title nor description are available, use a default placeholder
        title = 'Untitled';
      }
    }

    const transformedEntry: CreateEntityInput = {
      slugId: this.getSlugId(entry),
      rootSlugId: null,
      entityType: 'GROWTH_REC',
      title: title,
      description: toHTML(entry.improvementDescription),
      shareContent: null,
      visibility: 'PUBLIC',
      publishAt:
        entry.publishedAt === null
          ? null
          : entry.publishedAt
            ? dayjs(entry.publishedAt).format('YYYY-MM-DD')
            : dayjs().format('YYYY-MM-DD')
    };

    this.logger.info('Final transformed entry', { transformedEntry });
    return transformedEntry;
  }
}
