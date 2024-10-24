import { v5 as uuidV5 } from 'uuid';
import { toHTML } from '../../../../utils/html';
import { EntityModel } from '../appsync-models/entity';
import { toEntityImage } from '../custom-types/entity-image';
import { EnumCustomChallengeItemsType, ICustomChallengeItems } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateEntityInput, EntityType } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { AssetHandler } from './asset';

export type ChallengeTask = ICustomChallengeItems & {
  rootEntityId: string;
  order: number;
  publishAt: string | null;
};

export class ChallengeTaskHandler extends SyncHandler {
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
   * Generates a unique slug ID for a challenge task using UUID version 5.
   *
   * UUID version 5 generates a unique identifier based on a namespace identifier and a name.
   * In this context, the namespace is a constant value defined by `UUID_NAMESPACE`, and the name is
   * a combination of the `rootEntityId` of the challenge and the `id` of the task.
   *
   * The UUID namespace ensures that the same inputs (namespace and name) will always produce the same output UUID.
   * This is useful for generating consistent, reproducible unique identifiers.
   *
   * @param entry - The challenge task to generate the slug ID for.
   * @returns The generated slug ID as a string.
   */
  getSlugId(entry: ChallengeTask): string {
    return uuidV5(entry.rootEntityId + 'task' + entry.id, UUID_NAMESPACE);
  }

  /**
   * Transforms a raw challenge task entry into a processed entry.
   *
   * @param entry - The raw challenge task entry to transform.
   * @returns The transformed challenge task entry.
   */
  transformRawEntry(entry: ChallengeTask): any {
    super.transformRawEntry(entry);

    const entityId = this.getSlugId(entry);

    const assets = entry.url ? [{ url: entry.url, parentId: entityId }] : [];

    const transformedEntry = {
      ...entry,
      assets
    };

    console.debug(
      `[transformedEntry ${this.modelName}] Transformed Entry `,
      JSON.stringify(transformedEntry, null, 2)
    );
    return transformedEntry;
  }

  /**
   * Transforms a challenge task entry into a CreateEntityInput object.
   *
   * @param entry - The challenge task entry to transform.
   * @returns The transformed CreateEntityInput object.
   */
  transform(entry: ChallengeTask): CreateEntityInput {
    super.transform(entry);

    let entityType: EntityType = 'CHALLENGE_TASK_ITEM';

    if (
      [
        EnumCustomChallengeItemsType.Plan,
        EnumCustomChallengeItemsType.Goal,
        EnumCustomChallengeItemsType.Journal
      ].includes(entry.type!)
    ) {
      entityType = 'CHALLENGE_TASK_JOURNAL';
    } else if (entry.sharable) {
      entityType = 'CHALLENGE_TASK_SHARE';
    }

    return {
      id: this.getSlugId(entry),
      rootEntityId: entry.rootEntityId,
      title: entry.title ?? '',
      order: entry.order || 0,
      description: toHTML(entry.text),
      entityType,
      visibility: 'PUBLIC',
      liveState: 'ON_DEMAND',
      publishAt: entry.publishAt,
      images: entry.media?.map((image) => toEntityImage(image, 'BANNER')) ?? []
    };
  }
}
