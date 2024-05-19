import { Schema } from "../../../data/resource";

/**
 * Fetches youtube media from incoming asset
 */
export async function getYoutubeMedia(
  asset: Schema["playbackMedia"]["args"],
): Promise<Schema["playbackMedia"]["returnType"]> {
  return {
    src: `youtube/${asset.locator}`,
    poster: `https://img.youtube.com/vi/${asset.locator}/sddefault.jpg`,
  };
}

module.exports = {
  getYoutubeMedia,
};
