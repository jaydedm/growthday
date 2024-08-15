import { EntityRelationsModel } from '../appsync-models/entity';
import { CreateEntityRelationsInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { SyncHandler } from '../sync-handler';
import { ChallengeTaskHandler } from './challenge-task';
import { v5 as uuidV5 } from 'uuid';

export class ChallengeDayRelationshipsHandler extends SyncHandler {
  constructor() {
    super(EntityRelationsModel, {
      hasMany: {
        tasks: {
          modelKey: 'parentId',
          handler: new ChallengeTaskHandler()
        }
      }
    });
  }

  /**
   * Generates a unique ID for the relationship entry using UUID version 5.
   *
   * UUID version 5 generates a unique identifier based on a namespace identifier and a name.
   * In this context, the namespace is a constant value defined by `UUID_NAMESPACE`, and the name is
   * the `parentId` of the entry.
   *
   * The UUID namespace ensures that the same inputs (namespace and name) will always produce the same output UUID.
   * This is useful for generating consistent, reproducible unique identifiers.
   *
   * @param entry - The relationship entry to generate the ID for.
   * @returns The generated ID as a string.
   */
  getId(entry: any): string {
    return uuidV5(entry.parentId, UUID_NAMESPACE);
  }

  /**
   * Transforms a relationship entry into a format suitable for entity relations.
   *
   * @param entry - The relationship entry to transform.
   * @returns An object containing the transformed relationship entry, excluding parentId and childId.
   */
  transform(
    entry: any
  ): Omit<CreateEntityRelationsInput, 'parentId' | 'childId'> {
    super.transform(entry);
    return {
      id: this.getId(entry)
    };
  }
}
