import type { Schema } from "../../../data/resource";
import { getVimeoMedia } from "./vimeo";
import { getWistiaMedia } from "./wistia";
import { getYoutubeMedia } from "./youtube";

export const handler: Schema["getPlaybackMedia"]["functionHandler"] = async (
  event,
) => {
  const { assetType, locator } = event.arguments ?? {};

  switch (assetType) {
    case "VIMEO_ID":
      return getVimeoMedia(event.arguments);
    case "WISTIA_ID":
      return getWistiaMedia(event.arguments);
    case "YOUTUBE_ID":
      return getYoutubeMedia(event.arguments);
    default:
      return { src: locator };
  }
};
