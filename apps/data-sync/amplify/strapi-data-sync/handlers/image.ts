import { CreateImageInput, ImageType } from "../../../__generated__/graphql";
import { SyncHandler } from "../sync-handler";

export class ImageHandler extends SyncHandler {
  imageType: ImageType;
  constructor(imageType: ImageType) {
    super("Image");
    this.imageType = imageType;
  }

  async delete(rawEntryInput: any): Promise<any> {
    console.log(
      `[delete ${this.modelName}] Skipping deletion of image: `,
      rawEntryInput,
    );
    return rawEntryInput;
  }

  transform(
    entry: any,
  ): Omit<CreateImageInput, "entityImagesId" | "shareImagesId"> {
    super.transform(entry);
    return {
      id: entry.id.toString(),
      height: entry.height,
      imageType: entry.imageType || this.imageType,
      url: entry.url,
      width: entry.width,
    };
  }
}
