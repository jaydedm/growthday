import { a } from '@aws-amplify/backend';
import { getPlaybackMediaHandler } from '../../functions/queries/get-playback-media-handler/resource';

export const playbackMediaSchema = {
  Track: a.customType({
    lang: a.string().required(),
    label: a.string().required(),
    src: a.string(),
    content: a.string(),
    trackType: a.string(),
    kind: a.string(),
    isDefault: a.boolean()
  }),

  ThumbPreview: a.customType({
    width: a.float().required(),
    height: a.float().required(),
    duration: a.float().required(),
    url: a.string().required(),
    frameWidth: a.integer().required(),
    frameHeight: a.integer().required(),
    frameCount: a.integer().required()
  }),

  PlaybackMedia: a.customType({
    src: a.string().required(),
    poster: a.string(),
    thumbPreview: a.ref('ThumbPreview'),
    tracks: a.ref('Track').array()
  }),

  getPlaybackMedia: a
    .query()
    .arguments({
      locator: a.string().required(),
      assetType: a.string().required()
    })
    .returns(a.ref('PlaybackMedia'))
    .authorization((allow) => [allow.authenticated(), allow.guest(), allow.publicApiKey()])
    .handler(a.handler.function(getPlaybackMediaHandler))
};
