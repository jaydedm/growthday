import { v4 as uuidV4 } from "uuid";
import { CreateImageInput, ImageType } from "../../../__generated__/graphql";
import { SyncHandler } from "../sync-handler";

export class ImageHandler extends SyncHandler {
  imageType: ImageType;
  constructor(imageType: ImageType) {
    super("Image");
    this.imageType = imageType;
  }

  transform(
    entry: any,
  ): Omit<CreateImageInput, "entityImagesId" | "shareImagesId"> {
    super.transform(entry);
    return {
      id: uuidV4(),
      height: entry.height,
      imageType: entry.imageType || this.imageType,
      url: entry.url,
      width: entry.width,
    };
  }
}
