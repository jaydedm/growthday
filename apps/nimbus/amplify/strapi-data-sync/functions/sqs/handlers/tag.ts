import { v5 as uuidV5 } from 'uuid';
import { TagModel } from '../appsync-models/tag';
import { CreateTagInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { SyncHandler } from '../sync-handler';

export class TagHandler extends SyncHandler {
  constructor() {
    super(TagModel);
  }

  transform(entry: any): CreateTagInput {
    super.transform(entry);
    return {
      id: uuidV5(entry.id.toString(), UUID_NAMESPACE),
      name: entry.name
    };
  }
}
