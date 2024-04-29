const { jsonToSrt } = require("./json-to-srt");

/**
 * Fetches wistia media from incoming asset
 *
 * @param {{assetType: string, locator: string}} asset - The graphql media asset
 * @returns {Promise<{src: string, poster?: string, thumbPreview?: object, tracks?: Array<object>}>} A promise that resolves wistia media
 */
async function getWistiaMedia(asset) {
  const src = `https://fast.wistia.com/embed/medias/${asset.locator}.m3u8`;
  try {
    const [data, captionData] = await Promise.all([
      fetch(`https://fast.wistia.com/embed/medias/${asset.locator}.json`).then(
        (res) => res.json(),
      ),
      fetch(
        `https://fast.wistia.com/embed/captions/${asset.locator}.json`,
      ).then((res) => res.json()),
    ]);
    const poster = (
      data?.media?.assets?.find((asset) => asset.type === "still_image")?.url ??
      ""
    ).replace(".bin", "/file.png");
    const storyboard = data?.media?.assets?.find(
      (asset) => asset.type === "storyboard",
    );

    const tracks = [];
    if (captionData?.captions?.length) {
      captionData.captions.forEach((caption) => {
        if (caption?.hash?.lines?.length) {
          tracks.push({
            lang: caption.iso639_2_language_code,
            content: jsonToSrt(caption.hash.lines),
            type: "srt",
            kind: "captions",
            label: caption.english_name,
            ...(caption.iso639_2_language_code.startsWith("en")
              ? { isDefault: true }
              : {}),
          });
        }
      });
    }

    let thumbPreview;
    if (storyboard) {
      thumbPreview = {
        url: storyboard.url.replace(".bin", "/file.png"),
        width: storyboard.width,
        height: storyboard.height,
        frameCount: storyboard.metadata.frame_count,
        frameWidth: storyboard.metadata.frame_width,
        frameHeight: storyboard.metadata.frame_height,
        duration: data.media.duration,
      };
    }

    return { src, poster, thumbPreview, tracks };
  } catch (e) {
    return { src };
  }
}

module.exports = {
  getWistiaMedia,
};
