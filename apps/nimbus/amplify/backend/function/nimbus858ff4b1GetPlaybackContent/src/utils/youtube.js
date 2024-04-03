/**
 * Fetches youtube media from incoming asset
 *
 * @param {{assetType: string, locator: string}} asset - The graphql media asset
 * @returns {Promise<{src: string, poster?: string, thumbPreview?: object, tracks?: Array<object>}>} A promise that resolves youtube media
 */
async function getYoutubeMedia(asset) {
  return {
    src: `youtube/${asset.locator}`,
    poster: `https://img.youtube.com/vi/${asset.locator}/sddefault.jpg`,
  };
}

module.exports = {
  getYoutubeMedia,
};
