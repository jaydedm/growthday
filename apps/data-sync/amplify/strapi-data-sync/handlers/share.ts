import { CreateShareInput, ImageType } from "../../../__generated__/graphql";
import { toMarkdown } from "../../utils/markdown";
import { SyncHandler } from "../sync-handler";
import { ImageHandler } from "./image";

export class ShareHandler extends SyncHandler {
  constructor() {
    super("Share", {
      hasMany: {
        landscapeImage: {
          modelKey: "shareImagesId",
          handler: new ImageHandler(ImageType.LANDSCAPE),
        },
        portraitImage: {
          modelKey: "shareImagesId",
          handler: new ImageHandler(ImageType.PORTRAIT),
        },
      },
    });
  }

  transform(entry: any): CreateShareInput {
    super.transform(entry);
    return {
      id: entry.id.toString(),
      title: entry.title,
      description: toMarkdown(entry.description),
    };
  }
}
