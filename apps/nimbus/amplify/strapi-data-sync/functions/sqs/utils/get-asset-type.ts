import { AssetType } from '../types';

const YOUTUBE_VIDEO_ID_REGEX =
  /(http:|https:|)(\/\/)?(www.|m.)?(youtu(be\.com|\.be|be\.googleapis\.com))\/(embed\/|watch\?v=|v\/)?([A-Za-z0-9._%-]*)(&\S+)?/i;

const VIMEO_VIDEO_ID_REGEX =
  /(http:|https:|)(\/\/)?(player.|www.|m.)?(vimeo\.com)\/(video\/|event\/)?([A-Za-z0-9._%-]*)(&\S+)?/i;

const WISTIA_VIDEO_ID_REGEX =
  /(http:|https:|)(\/\/)?(home.|fast.|www.|m.)?(wistia\.(com|net)|wi\.st)\/(medias\/|embed\/)?(playlists\/|iframe\/)?([A-Za-z0-9._%-]*)(&\S+)?/i;

const AUDIO_EXTENSIONS =
  /\.(m4a|m4b|mp4a|mpga|mp2|mp2a|mp3|m2a|m3a|wav|weba|aac|oga|spx)($|\?)/i;

const VIDEO_EXTENSIONS =
  /\.(mp4|avi|mov|flv|wmv|mkv|m4v|webm|ogv|mpg|mpeg|vob|rm|3gp|divx|xvid|ts|m2ts|mts|mpd|m3u8)($|\?)/i;

const IMAGE_EXTENSION = /\.(png|jpg)($|\?)/i;

const DOC_EXTENSION = /\.(pdf)($|\?)/i;

function retrieveYoutubeIdFromUrl(input?: string | null) {
  return input?.match(YOUTUBE_VIDEO_ID_REGEX)?.[7] || null;
}

function retrieveVimeoIdFromUrl(input?: string | null) {
  return input?.match(VIMEO_VIDEO_ID_REGEX)?.[6] || null;
}

function retrieveWistiaIdFromUrl(input?: string | null) {
  return input?.match(WISTIA_VIDEO_ID_REGEX)?.[8] || null;
}

export function getAssetTypeFromUrl(input?: string): {
  locator: string;
  assetType?: AssetType;
} {
  if (input) {
    switch (true) {
      case input.includes('youtu'): {
        const youtubeId = retrieveYoutubeIdFromUrl(input);
        return { locator: youtubeId || input, assetType: 'YOUTUBE_ID' };
      }
      case input.includes('vimeo'): {
        const vimeoId = retrieveVimeoIdFromUrl(input);
        return {
          locator: vimeoId || input,
          assetType: 'VIMEO_ID'
        };
      }
      case input.includes('wistia') || input.includes('wi.st'): {
        const wistiaId = retrieveWistiaIdFromUrl(input);
        return { locator: wistiaId || input, assetType: 'WISTIA_ID' };
      }
      case VIDEO_EXTENSIONS.test(input):
        return { locator: input, assetType: 'VIDEO_URL' };
      case AUDIO_EXTENSIONS.test(input):
        return { locator: input, assetType: 'AUDIO_URL' };
      case DOC_EXTENSION.test(input):
        return { locator: input, assetType: 'PDF_URL' };
      case IMAGE_EXTENSION.test(input):
        return { locator: input, assetType: 'IMAGE_URL' };
    }
  }
  return { locator: input ?? '' };
}

export function getAssetTypeFromType(input?: string): AssetType | undefined {
  if (input) {
    switch (true) {
      case input.includes('youtu'):
        return 'YOUTUBE_ID';
      case input.includes('vimeo'):
        return 'VIMEO_ID';
      case input.includes('wistia') || input.includes('wi.st'):
        return 'WISTIA_ID';
      case input.includes('video'):
        return 'VIDEO_URL';
      case input.includes('audio'):
        return 'AUDIO_URL';
      case input.includes('pdf'):
        return 'PDF_URL';
      case input.includes('image') ||
        input.includes('png') ||
        input.includes('jpg'):
        return 'IMAGE_URL';
    }
  }
}
