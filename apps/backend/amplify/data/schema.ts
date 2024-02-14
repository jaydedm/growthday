import { a, type ClientSchema } from "@aws-amplify/backend";
import { AssetModel } from "./models/asset";
import { ContentTagModel } from "./models/content-tag";
import { MediaModel, MediaUserModel } from "./models/media";
import { ImageModel } from "./models/image";
import { ShareModel } from "./models/share";
import { CommentModel } from "./models/comment";
import { UserProfileModel } from "./models/user-profile";
import { NotesModel } from "./models/notes";

export const schema = a.schema({
  Asset: AssetModel,
  ContentTag: ContentTagModel,
  Media: MediaModel,
  MediaUser: MediaUserModel,
  Image: ImageModel,
  Share: ShareModel,
  Comment: CommentModel,
  UserProfile: UserProfileModel,
  //Notes: NotesModel,
});

export type Schema = ClientSchema<typeof schema>;