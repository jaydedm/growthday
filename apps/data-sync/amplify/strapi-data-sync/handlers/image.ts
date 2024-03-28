import { SyncHandler } from "../sync-handler";

export class ImageHandler extends SyncHandler {
  constructor() {
    super("Image");
  }

  async delete(rawEntryInput: any): Promise<any> {
    console.log(
      `[delete ${this.modelName}] Skipping deletion of image: `,
      rawEntryInput,
    );
    return rawEntryInput;
  }

  transform(entry: any): any {
    super.transform(entry);
    return {
      id: entry.id.toString(),
      height: entry.height,
      imageType: entry.imageType || "BACKGROUND",
      url: entry.url,
      width: entry.width,
    };
  }
}
