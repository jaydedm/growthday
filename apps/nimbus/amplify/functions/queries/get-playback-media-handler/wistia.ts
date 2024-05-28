import { Schema } from "../../../data/resource";
import { jsonToSrt } from "./json-to-srt";

/**
 * Fetches wistia media from incoming asset
 */
export async function getWistiaMedia(
  asset: Schema["getPlaybackMedia"]["args"],
): Promise<Schema["getPlaybackMedia"]["returnType"]> {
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
      data?.media?.assets?.find((asset: any) => asset.type === "still_image")
        ?.url ?? ""
    ).replace(".bin", "/file.png");
    const storyboard = data?.media?.assets?.find(
      (asset: any) => asset.type === "storyboard",
    );

    const tracks: NonNullable<
      Schema["getPlaybackMedia"]["returnType"]
    >["tracks"] = [];
    if (captionData?.captions?.length) {
      captionData.captions.forEach((caption: any) => {
        if (caption?.hash?.lines?.length) {
          tracks.push({
            lang: caption.iso639_2_language_code,
            content: jsonToSrt(caption.hash.lines),
            trackType: "srt",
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
