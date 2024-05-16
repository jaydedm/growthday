const { getVimeoMedia } = require("./utils/vimeo");
const { getWistiaMedia } = require("./utils/wistia");
const { getYoutubeMedia } = require("./utils/youtube");

/**
 * @type {import('@types/aws-lambda').AppSyncResolverHandler}
 */
exports.handler = async (event) => {
  const { locator, assetType } = event.arguments.input ?? {};

  switch (assetType) {
    case "VIMEO_ID":
      return getVimeoMedia({ locator, assetType });
    case "WISTIA_ID":
      return getWistiaMedia({ locator, assetType });
    case "YOUTUBE_ID":
      return getYoutubeMedia({ locator, assetType });
    default:
      return { src: locator };
  }
};
