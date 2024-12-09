import dayjs from 'dayjs';
import { v5 as uuidV5 } from 'uuid';
import { toHTML } from '../../../../utils/html';
import { Slugify } from '../../../../utils/slugify';
import { EntityModel } from '../appsync-models/entity';
import {
  EnumImprovementRecommendationsImprovementType,
  IImprovementRecommendations
} from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateEntityInput, EntityImageInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { Stats, WistiaResponse } from '../utils/wistia-types';
import { AssetHandler } from './asset';

interface ExtractedData {
  description?: string;
  duration?: number;
  images: { url: string; width: number; height: number }[];
  mp4Urls: { url: string; width: number; height: number; bitrate?: number }[];
  hlsUrls: string[];
  stats?: Stats;
}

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
   * @param entityId - The slug ID of the entry.
   */
  getMediaAssets(
    entry: IImprovementRecommendations,
    assets: any[],
    images: { url: string; width: number; height: number }[],
    entityId: string
  ): void {
    if (entry.wistiaLink) {
      assets.push({ wistiaId: entry.wistiaLink, parentId: entityId });
    }
    if (entry.improvementTypeLink) {
      const entryType =
        entry.improvementType ==
        EnumImprovementRecommendationsImprovementType.Video
          ? 'VIDEO_URL'
          : 'AUDIO_URL';
      assets.push({
        url: entry.improvementTypeLink,
        parentId: entityId,
        entryType: entryType
      });
    }
    if (entry.wistiaThumbnail) {
      this.logger.info('WistiaThumbnail', { thumbnail: entry.wistiaThumbnail });
      images.push({
        url: entry.wistiaThumbnail.url,
        width: entry.wistiaThumbnail.width ?? 0,
        height: entry.wistiaThumbnail.height ?? 0
      });
    }
  }

  extractMediaData(response: WistiaResponse): ExtractedData {
    const media = response.media;
    const stats = media?.stats;

    // Extract images
    const images =
      media?.assets
        ?.filter((asset) => asset.type === 'still_image')
        .map((asset) => ({
          ext: asset.ext ?? '',
          url: asset.url ?? '',
          width: asset.width ?? 0,
          height: asset.height ?? 0
        })) ?? [];

    // Extract MP4 URLs
    const mp4Urls =
      media?.assets
        ?.filter((asset) => asset.ext === 'mp4')
        .map((asset) => ({
          url: asset.url ?? '',
          width: asset.width ?? 0,
          height: asset.height ?? 0,
          bitrate: asset.bitrate ?? 0
        })) ?? [];

    // Return the extracted data
    return {
      description: media?.seoDescription,
      duration: media?.duration,
      images: images,
      mp4Urls: mp4Urls,
      hlsUrls: [`https://fast.wistia.com/embed/medias/${media.hashedId}.m3u8`],
      stats: {
        loadCount: stats?.loadCount,
        playCount: stats?.playCount,
        uniqueLoadCount: stats?.uniqueLoadCount,
        uniquePlayCount: stats?.uniquePlayCount,
        averageEngagement: stats?.averageEngagement
      }
    };
  }

  async fetchWistiaData(
    entry: IImprovementRecommendations
  ): Promise<ExtractedData | undefined> {
    // If a Wistia link is present, fetch and extract the media data
    if (entry.wistiaLink) {
      try {
        // Fetch the Wistia JSON data
        const response = await fetch(
          `https://fast.wistia.com/embed/medias/${entry.wistiaLink}.json`
        );
        this.logger.debug(`Wistia Response: ${response}`);

        if (!response.ok) {
          throw new Error(
            `Failed to fetch Wistia data: ${response.statusText}`
          );
        }

        const data = await response.json();
        this.logger.info(`Wistia data: ${data}`);
        return this.extractMediaData(data);
      } catch (error) {
        this.logger.error('Error fetching or extracting Wistia data', {
          error
        });
      }
    }
  }

  /**
   * Transforms the raw entry by adding assets.
   *
   * @param entry - The entry object.
   * @returns The transformed entry.
   */
  async transformRawEntry(entry: IImprovementRecommendations): Promise<any> {
    super.transformRawEntry(entry);
    const assets: any[] = [];
    const images: { url: string; width: number; height: number }[] = [];
    const entityId = this.getSlugId(entry);
    this.getMediaAssets(entry, assets, images, entityId);

    const data = await this.fetchWistiaData(entry);

    // Add the hlsUrls to the asset array
    if (data) {
      for (const hlsUrl of data.hlsUrls) {
        assets.push({
          url: hlsUrl,
          parentId: entityId,
          entryType: 'VIDEO_URL'
        });
      }
    }

    const transformedEntry = {
      ...entry,
      entityId,
      images: images.length > 0 ? images : data?.images,
      duration: data?.duration,
      stats: data?.stats,
      assets
    };
    this.logger.info('Transformed entry', { transformedEntry });
    return transformedEntry;
  }

  /**
   * Transforms the entry to the desired output format.
   *
   * @param entry - The entry object.
   * @returns The transformed entry.
   */
  transform(entry: any): CreateEntityInput {
    super.transform(entry);
    const images: EntityImageInput[] = [];

    if (entry.images) {
      for (const image of entry.images) {
        images.push({
          url: image.url,
          imageType: 'BANNER',
          height: image.height,
          width: image.width
        });
      }
    }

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
      id: this.getSlugId(entry),
      rootEntityId: null,
      entityType: 'GROWTH_REC',
      title: title,
      description: toHTML(entry.improvementDescription),
      shareContent: null,
      visibility: 'PUBLIC',
      duration: entry.duration,
      images,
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
