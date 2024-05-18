import { v5 as uuidV5 } from "uuid";
import { CreateTagInput, EntityType } from "../../../__generated__/graphql";
import { UUID_NAMESPACE } from "../../utils/uuid-namespace";
import { SyncHandler } from "../sync-handler";

export class TagHandler extends SyncHandler {
  constructor() {
    super("Tag");
  }

  transform(entry: any): CreateTagInput {
    super.transform(entry);
    return {
      id: uuidV5(entry.id.toString(), UUID_NAMESPACE),
      name: entry.name,
    };
  }
}
