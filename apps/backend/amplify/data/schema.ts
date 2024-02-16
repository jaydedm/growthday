import { a, type ClientSchema } from "@aws-amplify/backend";
import { AssetModel } from "./models/asset";
import { ContentTagModel } from "./models/content-tag";
import { MediaModel } from "./models/media";
import { ImageModel } from "./models/image";
import { ShareModel } from "./models/share";
import { CommentModel } from "./models/comment";
import { UserProfileModel } from "./models/user-profile";
import { NoteModel } from "./models/note";

export const schema = a
  .schema({
    Asset: AssetModel,
    ContentTag: ContentTagModel,
    Media: MediaModel,
    Image: ImageModel,
    Share: ShareModel,
    Comment: CommentModel,
    UserProfile: UserProfileModel,
    Note: NoteModel,
  })
  .authorization([a.allow.private("iam")]);

export type Schema = ClientSchema<typeof schema>;
