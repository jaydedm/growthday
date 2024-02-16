import { SyncHandler } from "../sync-handler";

export class ImageHandler extends SyncHandler {
  constructor() {
    super("Image");
  }

  transformEntry(entry: any): any {
    super.transformEntry(entry);
    return {
      id: entry.id.toString(),
      height: entry.height,
      imageType: "BACKGROUND",
      url: entry.url,
      width: entry.width,
    };
  }
}
