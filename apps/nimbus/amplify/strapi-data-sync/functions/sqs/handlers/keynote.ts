import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { toHTML } from '../../../../utils/html';
import { EntityModel } from '../appsync-models/entity';
import { toEntityImage } from '../custom-types/entity-image';
import { toRequiredEntitlements } from '../custom-types/required-entitlements';
import { EnumKeynoteState, EnumKeynoteType, IKeynote } from '../strapi/keynote';
import { SyncHandler } from '../sync-handler';
import { CreateEntityInput, EntityLiveState, EntityVisibility } from '../types';
import { AssetHandler } from './asset';
import { ChatRoomHandler } from './chat-room';
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * @class KeynoteHandler
 * @extends SyncHandler
 *
 * This class extends the SyncHandler to handle syncing keynote entries from
 * Strapi to the AppSync layer. It maps Strapi data models to the appropriate
 * AppSync models, handling various Strapi event types (CREATE, UPDATE, DELETE).
 *
 * This handler specifically processes keynote entries, transforming them into
 * the correct format for AppSync and managing related media assets.
 */
export class KeynoteHandler extends SyncHandler {
  constructor() {
    super(EntityModel, {
      hasMany: {
        assets: {
          modelKey: 'entityId',
          handler: new AssetHandler()
        }
      },
      hasOne: {
        chatroom: {
          modelKey: 'entityId',
          handler: new ChatRoomHandler()
        }
      }
    });
  }

  /**
   * Retrieves the slug ID from the entry.
   *
   * @param entry - The entry object.
   * @returns The slug ID.
   * @throws If the slug is missing in the entry.
   */
  getSlugId(entry: IKeynote): string {
    if (!entry || !entry.slug) {
      this.logger.error('Invalid entry: slug is required', { entry });
      throw new Error('Invalid entry: slug is required');
    }
    return entry.slug;
  }

  /**
   * Converts the keynote state to a corresponding live state.
   *
   * @param state - The state string.
   * @returns The corresponding live state.
   */
  convertStateToLiveState(state: EnumKeynoteState): EntityLiveState {
    switch (state) {
      case EnumKeynoteState.STARTS_IN_FUTURE:
        return 'UPCOMING';
      case EnumKeynoteState.LIVE:
        return 'LIVE';
      case EnumKeynoteState.ENDED:
        return 'ENDED';
      case EnumKeynoteState.REPLAY:
        return 'ON_DEMAND';
      case EnumKeynoteState.REDIRECT_TO_EVENT:
        return 'REDIRECT';
    }
  }

  /**
   * Converts the entry type to visibility.
   *
   * @param type - The entry type.
   * @returns The visibility status.
   */
  convertEntryTypeToVisibility(type: EnumKeynoteType): EntityVisibility {
    switch (type) {
      case EnumKeynoteType.PUBLIC:
        return 'PUBLIC';
      case EnumKeynoteType.PRIVATE:
        return 'PRIVATE';
    }
  }

  /**
   * Combines the date and time into a single date-time string using Day.js.
   *
   * @param date - The date string (in YYYY-MM-DD format).
   * @param time - The time string (in HH:mm:ss format).
   * @returns The combined and formatted date-time string, or undefined if invalid.
   */
  combineDateAndTimeToISO(date: string, time: string): string | undefined {
    if (!date || !time) {
      this.logger.warn('Date or time is missing', { date, time });
      return undefined;
    }

    const dateTimeString = `${date}T${time}`;
    try {
      const parsedDateTime = dayjs.tz(dateTimeString, 'America/Los_Angeles');
      // Return the formatted date-time string in ISO form.
      return parsedDateTime.toISOString();
    } catch (error) {
      this.logger.warn(
        `Invalid date-time string: ${dateTimeString} error: ${error}`
      );
      return undefined;
    }
  }

  /**
   * Adds media assets to the entry.
   *
   * @param entry - The entry object.
   * @param assets - The assets array to be populated.
   * @param entityId - The slug ID of the entry.
   */
  getMediaAssets(entry: IKeynote, assets: any[], entityId: string): void {
    const { wistiaId, vimeoId, file, url } = entry.liveMedia || {};
    if (wistiaId) {
      assets.push({ wistiaId, parentId: entityId });
    }
    if (vimeoId) {
      assets.push({ vimeoId, parentId: entityId });
    }
    if (url) {
      assets.push({ url, parentId: entityId, entryType: 'VIDEO_URL' });
    }
  }

  /**
   * Transforms the raw entry by adding assets.
   *
   * @param entry - The entry object.
   * @returns The transformed entry.
   */
  transformRawEntry(entry: IKeynote): any {
    super.transformRawEntry(entry);
    const entityId = this.getSlugId(entry);

    // Collect Assets
    const assets: any[] = [];
    if (entry.liveMedia) {
      this.getMediaAssets(entry, assets, entityId);
    }
    // TODO: handle the Replay Assets

    // Add a chatroom entry to trigger creation of a new one.
    const chatroom = {
      entityId: entityId
    };

    const transformedEntry = { ...entry, assets, chatroom };
    this.logger.info('Transformed entry', { transformedEntry });
    return transformedEntry;
  }

  /**
   * Transforms the entry to the desired output format.
   *
   * @param entry - The entry object.
   * @returns The transformed entry.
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

    const transformedEntry: CreateEntityInput = {
      id: this.getSlugId(entry),
      rootEntityId: null,
      entityType: 'EVENT',
      title: entry.title,
      description: toHTML(entry.agenda),
      requiredEntitlements: toRequiredEntitlements(entry.entitlement),
      enforceEntitlementsAt: entry.entitlement?.enforceEntitlementsAt,
      publishAt: entry.publishedAt
        ? dayjs(entry.publishedAt).format('YYYY-MM-DD')
        : null,
      startTime: this.combineDateAndTimeToISO(entry.date, entry.time),
      liveState: this.convertStateToLiveState(entry.state),
      duration: entry.duration,
      redirectId: entry.eventSlug,
      visibility: this.convertEntryTypeToVisibility(entry.type),
      images,
      shareContent: null
    };

    this.logger.info('Final transformed entry', { transformedEntry });
    return transformedEntry;
  }
}
