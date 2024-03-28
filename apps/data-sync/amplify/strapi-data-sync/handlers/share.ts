import { SyncHandler } from "../sync-handler";
import { ImageHandler } from "./image";

export class ShareHandler extends SyncHandler {
  constructor() {
    super("Share", {
      hasMany: {
        images: {
          modelKey: "shareImagesId",
          handler: new ImageHandler(),
        },
      },
    });
  }

  transformRawEntry(entry: any): any {
    super.transformRawEntry(entry);

    return {
      ...entry,
      images: [
        ...(entry.landscapeImage
          ? [{ ...entry.landscapeImage, imageType: "LANDSCAPE" }]
          : []),
        ...(entry.portraitImage
          ? [{ ...entry.portraitImage, imageType: "PORTRAIT" }]
          : []),
      ],
    };
  }

  transform(entry: any): any {
    super.transform(entry);
    return {
      id: entry.id.toString(),
      title: entry.title,
      description: entry.description,
    };
  }
}
