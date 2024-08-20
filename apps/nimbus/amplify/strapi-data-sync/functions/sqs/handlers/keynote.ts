import { EntityModel } from '../appsync-models/entity';
import { CreateEntityInput, EntityLiveState, EntityVisibility } from '../types';
import { toHTML } from '../../../../utils/html';
import { toEntityImage } from '../custom-types/entity-image';
import { SyncHandler } from '../sync-handler';
import { AssetHandler } from './asset';
import { IKeynote } from '../strapi/keynote';
import dayjs from 'dayjs';

export class KeynoteHandler extends SyncHandler {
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
   * Get the slug ID from the entry.
   * @param {IKeynote} entry - The entry object.
   * @returns {string} The slug ID.
   */
  getSlugId(entry: IKeynote): string {
    if (!entry || !entry.slug) {
      throw new Error('Invalid entry: slug is required');
    }
    return entry.slug;
  }

  /**
   * Get the live state based on the state string.
   * @param {string} state - The state string.
   * @returns {EntityLiveState} The corresponding live state.
   */
  convertStateToLiveState(state: string): EntityLiveState {
    switch (state) {
      case 'STARTS_IN_FUTURE':
        return 'UPCOMING';
      case 'LIVE':
        return 'LIVE';
      case 'ENDED':
        return 'ENDED';
      case 'REPLAY':
        return 'ON_DEMAND';
      case 'REDIRECT_TO_EVENT':
        return 'REDIRECT';
      default:
        throw new Error(`Invalid state: ${state}`);
    }
  }

  /**
   * Convert entry type to visibility.
   *
   * @param {string} type - The entry type.
   * @returns {string} The visibility status.
   * @throws {Error} Throws an error for invalid entry type.
   */
  convertEntryTypeToVisibility(type: string): EntityVisibility {
    switch (type) {
      case 'PUBLIC':
        return 'PUBLIC';
      case 'PRIVATE':
        return 'PRIVATE';
      default:
        throw new Error(`Invalid entry type: ${type}`);
    }
  }

  /**
   * Combine date and time into a single date-time string using Day.js.
   * @param {string} date - The date string.
   * @param {string} time - The time string.
   * @returns {string} The combined and formatted date-time string.
   */
  combineDateTime(date: string, time: string): string | undefined {
    if (!date || !time) {
      return undefined;
    }

    const dateTimeString = `${date}T${time}`;
    const parsedDateTime = dayjs(dateTimeString);

    if (!parsedDateTime.isValid()) {
      return undefined;
    }

    // Format the date-time
    return parsedDateTime.format();
  }

  /**
   * Add media assets to the entry.
   * @param {Keynote} entry - The entry object.
   * @param {any[]} assets - The assets array to be populated.
   * @param {string} slugId - The slug ID of the entry.
   */
  getMediaAssets(entry: IKeynote, assets: any[], slugId: string) {
    const { wistiaId, vimeoId, file, url } = entry.liveMedia || {};
    if (wistiaId) {
      assets.push({ wistiaId, parentId: slugId });
    }
    if (vimeoId) {
      assets.push({ vimeoId, parentId: slugId });
    }
    if (url) {
      assets.push({ url, parentId: slugId, entryType: 'VIDEO_URL' });
    }
  }

  /**
   * Transform the raw entry by adding assets.
   * @param {Keynote} entry - The entry object.
   * @returns {any} The transformed entry.
   */
  transformRawEntry(entry: IKeynote): any {
    super.transformRawEntry(entry);
    const assets: any[] = [];
    const slugId = this.getSlugId(entry);

    this.getMediaAssets(entry, assets, slugId);

    const transformedEntry = { ...entry, assets };
    console.log(
      `[transformedEntry ${this.modelName}] Transformed Entry `,
      JSON.stringify(transformedEntry, null, 2)
    );
    return transformedEntry;
  }

  /**
   * Transform the entry to the desired output format.
   * @param {Keynote} entry - The entry object.
   * @returns {CreateEntityInput} The transformed entry.
   */
  transform(entry: IKeynote): CreateEntityInput {
    super.transform(entry);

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

    return {
      slugId: this.getSlugId(entry),
      rootSlugId: null,
      entityType: 'EVENT',
      title: entry.title,
      description: toHTML(entry.agenda),
      publishAt: entry.publishedAt
        ? dayjs(entry.publishedAt).format('YYYY-MM-DD')
        : null,
      startTime: this.combineDateTime(entry.date, entry.time),
      liveState: this.convertStateToLiveState(entry.state),
      duration: entry.duration,
      redirectId: entry.eventSlug,
      visibility: this.convertEntryTypeToVisibility(entry.type),
      images,
      shareContent: null
    };
  }
}
