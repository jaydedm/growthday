'use client';

import './vidstack-player.scss';
import { useTheme } from '@mui/material';
import { usePlayerTranslations } from '../utils/use-player-translations';
import {
  MediaPlayer,
  MediaPlayerProps,
  MediaPlayerQuery,
  MediaProvider,
  Track,
  TrackProps,
} from '@vidstack/react';
import {
  DefaultAudioLayout,
  DefaultAudioLayoutProps,
  defaultLayoutIcons,
  DefaultVideoLayout,
} from '@vidstack/react/player/layouts/default';
import { Poster } from '@vidstack/react';
import { DefaultVideoLayoutProps } from '@vidstack/react/player/layouts/default';

export type VidstackPlayerProps = Omit<Partial<MediaPlayerProps>, 'ref'> & {
  poster?: string;
  thumbnails?: string;
  tracks?: TrackProps[];
  smallLayoutWhen?: boolean | MediaPlayerQuery;
  playerRef?: MediaPlayerProps['ref'];
};

/**
 * Renders a Vidstack media player component with customizable properties and layout configurations.
 *
 * This component is a wrapper around the `MediaPlayer` component from `@vidstack/react`, designed to
 * provide a flexible and extensible media player experience. It supports both video and audio media types,
 * and allows for the inclusion of custom poster images, thumbnail previews for video scrubbing, and text
 * tracks for captions or subtitles. The player's layout can adapt based on the provided `smallLayoutWhen`
 * condition, which defines when to switch to a more compact layout. Internationalization support is integrated
 * through the `useTranslation` hook to provide localized text for player controls and messages.
 *
 * @param VidstackPlayerProps - An object containing optional properties for the media player, including:
 *                              - `poster`: URL for a poster image to display before playback starts.
 *                              - `thumbnails`: URL for a VTT file with thumbnail preview data.
 *                              - `tracks`: An array of `TrackProps` objects for text tracks.
 *                              - `smallLayoutWhen`: A condition (boolean or media query) to determine when to use a small layout.
 *                              - `...props`: Additional `MediaPlayerProps` to pass to the `MediaPlayer` component.
 * @returns A `MediaPlayer` component configured with video/audio layouts, poster, thumbnails, and text tracks.
 */
export function VidstackPlayer({
  thumbnails,
  tracks,
  smallLayoutWhen,
  playerRef,
  ...props
}: VidstackPlayerProps) {
  const { palette } = useTheme();
  const translations = usePlayerTranslations();

  const layoutProps: DefaultVideoLayoutProps | DefaultAudioLayoutProps = {
    icons: defaultLayoutIcons,
    thumbnails,
    translations,
    smallLayoutWhen:
      smallLayoutWhen ?? (({ width, height }) => width < 400 || height < 220),
    noModal: true,
    noScrubGesture: false,
    colorScheme: palette.mode,
  };

  return (
    <MediaPlayer src="" {...props} ref={playerRef}>
      <MediaProvider />
      {props.poster && (
        <Poster className="vds-poster" src={props.poster} alt="" />
      )}
      {tracks?.map((track) => <Track key={track.lang} {...track} />)}
      <DefaultVideoLayout {...layoutProps} />
      <DefaultAudioLayout {...layoutProps} />
    </MediaPlayer>
  );
}
