import { SyncHandler } from "../sync-handler";
import { ImageHandler } from "./image";

export class ShareHandler extends SyncHandler {
  constructor() {
    super("Share", {
      relationships: {
        landscapeImage: {
          targetKey: "shareLandscapeImageId",
          relatedHandler: new ImageHandler(),
        },
        portraitImage: {
          targetKey: "sharePortraitImageId",
          relatedHandler: new ImageHandler(),
        },
      },
    });
  }

  transformEntry(entry: any): any {
    super.transformEntry(entry);
    return {
      id: entry.id.toString(),
      title: entry.title,
      description: entry.description,
    };
  }
}
