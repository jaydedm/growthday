import dayjs from 'dayjs';
import { EntityModel } from '../appsync-models/entity';
import { CreateEntityInput } from '../types';
import { toHTML } from '../../../../utils/html';
import { toEntityImage } from '../custom-types/entity-image';
import { SyncHandler } from '../sync-handler';
import { AssetHandler } from './asset';
import { flattenKeywords } from '../utils/flatten-keywords';

export class CourseLessonHandler extends SyncHandler {
  constructor() {
    super(EntityModel, {
      hasMany: {
        assets: {
          modelKey: 'entityId',
          handler: new AssetHandler()
        },
        worksheets: {
          modelKey: 'entityId',
          handler: new AssetHandler()
        }
      }
    });
  }

  getSlugId(entry: any) {
    return entry.titleUid;
  }

  transformRawEntry(entry: any): any {
    super.transformRawEntry(entry);
    let assets: any[] = [];
    const slugId = this.getSlugId(entry);

    const fileExists = (inputUrl: string) =>
      assets.some((content) => content.url === inputUrl);

    // Support for wistia id
    if (entry.media?.wistiaId) {
      assets.push({
        wistiaId: entry.media.wistiaId,
        parentId: slugId
      });
    }

    // Support for vimeo id
    if (entry.media?.vimeoId) {
      assets.push({
        vimeoId: entry.media.vimeoId,
        parentId: slugId
      });
    }

    // Support for uploaded audio files
    if (entry.media?.file) {
      assets.push({ ...entry.media.file, parentId: slugId });
    }

    // Support for external mp3 or video links
    if (entry.media?.url && !fileExists(entry.media.url)) {
      assets.push({
        url: entry.media.url,
        parentId: slugId
      });
    }

    // Support for old audio contents array
    if (entry.audioContents?.length) {
      entry.audioContents.forEach((audioContent: any) => {
        if (!fileExists(audioContent.url)) {
          assets.push({ ...audioContent, parentId: slugId });
        }
      });
    }

    // Support for old mp3Content
    if (entry.mp3Content && !fileExists(entry.mp3Content.url)) {
      assets.push({ ...entry.mp3Content, parentId: slugId });
    }

    // Support for old mp3Link
    if (
      entry.mp3Link &&
      !fileExists(entry.mp3Link) &&
      entry.mp3Link.endsWith('.mp3')
    ) {
      assets.push({
        url: entry.mp3Link,
        parentId: slugId
      });
    }

    let worksheets: any[] = [...(entry.worksheets || [])].map((sheet) => ({
      ...(sheet.link ? { url: sheet.link } : {}),
      ...(sheet.file ? sheet.file : {}),
      ...(sheet.name ? { name: sheet.name } : {}),
      parentId: slugId
    }));

    // Backward compatibility
    if (
      entry.worksheetContents?.url &&
      !worksheets.some(
        (worksheet) => worksheet.url === entry.worksheetContents.url
      )
    ) {
      worksheets.push({ ...entry.worksheetContents, parentId: slugId });
    }

    worksheets = worksheets.filter((worksheet) => worksheet.url);

    const transformedEntry = {
      ...entry,
      assets,
      worksheets
    };

    console.log(
      `[transformedEntry ${this.modelName}] Transformed Entry `,
      JSON.stringify(transformedEntry, null, 2)
    );
    return transformedEntry;
  }

  transform(entry: any): CreateEntityInput {
    super.transform(entry);
    return {
      slugId: this.getSlugId(entry),
      rootSlugId: entry.rootSlugId,
      title: entry.title,
      order: entry.order || 0,
      description: toHTML(entry.description),
      entityType: 'COURSE_LESSON',
      visibility: 'PUBLIC',
      liveState: 'ON_DEMAND',
      keywords: flattenKeywords([
        ...(entry.rootKeywordGroups || []),
        ...(entry.keywordGroups || [])
      ]),
      publishAt: entry.publishedAt
        ? dayjs(entry.publishedAt).format('YYYY-MM-DD')
        : null,
      images: [
        ...(entry.background
          ? [toEntityImage(entry.background, 'BACKGROUND')]
          : []),
        ...(entry.media?.cover || entry.thumbnail
          ? [toEntityImage(entry.media?.cover || entry.thumbnail, 'THUMBNAIL')]
          : [])
      ]
    };
  }
}
