import { CreateContentTagInput } from "../../../__generated__/graphql";
import { SyncHandler } from "../sync-handler";

export class ContentTagHandler extends SyncHandler {
  constructor() {
    super("ContentTag");
  }

  transform(entry: any): CreateContentTagInput {
    super.transform(entry);
    return {
      id: entry.id.toString(),
      name: entry.name,
    };
  }
}
