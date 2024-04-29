/**
 * Fetches vimeo media from incoming asset
 *
 * @param {{assetType: string, locator: string}} asset - The graphql media asset
 * @returns {Promise<{src: string, poster?: string, thumbPreview?: object, tracks?: Array<object>}>} A promise that resolves vimeo media
 */
async function getVimeoMedia(asset) {
  try {
    const data = await fetch(
      `https://player.vimeo.com/video/${asset.locator}/config`,
    ).then((res) => res.json());
    const poster = data?.video?.thumbs?.base;
    let thumbPreview;
    let src = "";
    const tracks = [];
    if (data?.request?.text_tracks) {
      data.request.text_tracks.forEach((track) => {
        tracks.push({
          lang: track.lang,
          src: `https://player.vimeo.com${track.url}`,
          kind: track.kind,
          label: track.label,
          ...(track.lang.startsWith("en") ? { isDefault: true } : {}),
        });
      });
    }
    const thumb = data?.request?.thumb_preview;
    if (thumb) {
      thumbPreview = {
        url: thumb.url,
        width: thumb.width,
        height: thumb.height,
        duration: data.video.duration,
        frameCount: thumb.frames,
        frameWidth: thumb.frame_width,
        frameHeight: thumb.frame_height,
      };
    }
    const { cdns, default_cdn } = data.request?.files?.hls || {};
    if (cdns && Object.keys(cdns).length) {
      if (default_cdn && cdns[default_cdn]?.url) {
        src = cdns[default_cdn].url;
      }
      if (!src) {
        const firstHlsUrl = cdns[Object.keys(cdns)[0]].url;
        if (firstHlsUrl) {
          src = firstHlsUrl;
        }
      }
    }
    if (!src) {
      if (data.request?.files?.progressive?.length) {
        const progressive = data.request.files.progressive;
        const progressiveUrl = progressive.sort(
          (a, b) => b.width - a.width,
        )?.[0]?.url;
        if (progressiveUrl) {
          src = progressiveUrl;
        }
      }
    }

    return { src, thumbPreview, poster, tracks };
  } catch (e) {
    return {
      src: `vimeo/${asset.locator}`,
    };
  }
}

module.exports = {
  getVimeoMedia,
};
