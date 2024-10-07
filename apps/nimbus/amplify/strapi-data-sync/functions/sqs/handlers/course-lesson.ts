import dayjs from 'dayjs';
import { EntityModel } from '../appsync-models/entity';
import { CreateEntityInput } from '../types';
import { toHTML } from '../../../../utils/html';
import { toEntityImage } from '../custom-types/entity-image';
import { SyncHandler } from '../sync-handler';
import { AssetHandler } from './asset';
import { flattenKeywords } from '../utils/flatten-keywords';
import { AssetsBuilder } from '../utils/asset-builder';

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

    const slugId = this.getSlugId(entry);
    const assets: any[] = new AssetsBuilder(entry, slugId)
      .transform()
      .transformOldAudioAssets()
      .build();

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
