import { a, defineFunction } from "@aws-amplify/backend";
import { playbackHandler } from "../../functions/queries/playback-handler/resource";

export const playbackMediaSchema = {
  Track: a.customType({
    lang: a.string().required(),
    label: a.string().required(),
    src: a.string(),
    content: a.string(),
    type: a.string(),
    kind: a.string(),
    isDefault: a.boolean(),
  }),

  ThumbPreview: a.customType({
    width: a.float().required(),
    height: a.float().required(),
    duration: a.float().required(),
    url: a.string().required(),
    frameWidth: a.integer().required(),
    frameHeight: a.integer().required(),
    frameCount: a.integer().required(),
  }),

  PlaybackMediaResponse: a.customType({
    src: a.string().required(),
    poster: a.string(),
    thumbPreview: a.ref("ThumbPreview"),
    tracks: a.ref("Track").array(),
  }),

  playbackMedia: a
    .query()
    .arguments({
      locator: a.string().required(),
      type: a.string().required(),
    })
    .returns(a.ref("PlaybackMediaResponse"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(playbackHandler)),
};
