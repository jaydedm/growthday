'use client';

import './vidstack-player.scss';
import { RenderHTML } from '@/libs/editor/html';
import { useTheme } from '@mui/material';
import { useCallback } from 'react';
import { usePlayerTranslations } from '../utils/use-player-translations';
import {
  isHLSProvider,
  MediaPlayer,
  MediaPlayerProps,
  MediaPlayerQuery,
  MediaProvider,
  MediaProviderAdapter,
  Track,
  TrackProps
} from '@vidstack/react';
import {
  DefaultAudioLayout,
  DefaultAudioLayoutProps,
  defaultLayoutIcons,
  DefaultVideoLayout,
  DefaultVideoLayoutProps
} from '@vidstack/react/player/layouts/default';
import { Poster } from '@vidstack/react';
import { BackwardSeekButton } from './controls/seek-button';
import { ForwardSeekButton } from './controls/seek-button';
import { BigPlayButton } from './controls/big-play-button';
import { SettingsMenu } from './controls/settings-menu';
import { SpeedMenu } from './controls/speed-menu';
import { TimeControl } from './controls/time-control';
import { DragHandle } from './controls/drag-handle';
import { OpenLink } from './controls/open-link';
import { CloseButton } from './controls/close-button';
import { UserCount } from './controls/user-count';

export type VidstackPlayerProps = Omit<Partial<MediaPlayerProps>, 'ref'> & {
  subtitle?: string;
  thumbnails?: string;
  tracks?: TrackProps[];
  smallLayoutWhen?: boolean | MediaPlayerQuery;
  playerRef?: MediaPlayerProps['ref'];
  pathname?: string;
  footer?: string | null;
  viewerCount?: number;
};

function onProviderChange(provider: MediaProviderAdapter | null) {
  // vidstack reference: https://www.vidstack.io/docs/player/api/providers/hls?styling=default-theme#configuring
  // hls.js reference: https://github.com/video-dev/hls.js/blob/master/docs/API.md#fine-tuning
  if (isHLSProvider(provider)) {
    provider.config = {
      maxBufferLength: 5, // Buffer only a few seconds in advance
      maxMaxBufferLength: 10 // Maximum buffer limit which player will never cross
    };
  }
}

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
  title,
  subtitle,
  pathname,
  footer,
  viewerCount,
  ...props
}: VidstackPlayerProps) {
  const { palette } = useTheme();
  const translations = usePlayerTranslations();

  const smallAudioLayoutQuery = useCallback<MediaPlayerQuery>(({ width }) => {
    return width < 600;
  }, []);

  const smallVideoLayoutQuery = useCallback<MediaPlayerQuery>(
    ({ width, height }) => {
      return width < 440 || height < 220;
    },
    []
  );

  const layoutProps: DefaultVideoLayoutProps | DefaultAudioLayoutProps = {
    icons: defaultLayoutIcons,
    thumbnails,
    translations,
    noModal: true,
    noScrubGesture: true,
    colorScheme: palette.mode,
    showTooltipDelay: 300,
    seekStep: 15,
    noAudioGain: true,
    children: (
      <>
        {props.poster && (
          <Poster className="vds-poster" src={props.poster} alt={title || ''} />
        )}
        <span className="vds-heading">
          {title && <span className="vds-heading-title">{title}</span>}
          {subtitle && <span className="vds-heading-subtitle">{subtitle}</span>}
        </span>
      </>
    )
  };

  return (
    <MediaPlayer
      src=""
      // @ts-ignore
      onProviderChange={onProviderChange}
      playsInline
      {...props}
      ref={playerRef}
    >
      <MediaProvider />
      {tracks?.map((track) => <Track key={track.lang} {...track} />)}
      <DefaultVideoLayout
        {...layoutProps}
        smallLayoutWhen={smallLayoutWhen || smallVideoLayoutQuery}
        slots={{
          topControlsGroupEnd: (
            <>
              <OpenLink href={pathname} />
              <DragHandle />
              <CloseButton />
            </>
          ),
          smallLayout: {
            settingsMenu: <SettingsMenu placement="bottom end" />,
            afterLiveButton: (
              <UserCount viewerCount={viewerCount} />
            )
          },
          largeLayout: {
            settingsMenu: <SettingsMenu />,
            centerControlsGroupCenter: <BigPlayButton />,
            afterPlayButton: (
              <>
                <BackwardSeekButton />
                <ForwardSeekButton />
              </>
            ),
            topControlsGroupEnd: (
              <UserCount viewerCount={viewerCount} />
            )
          }
        }}
      />
      <DefaultAudioLayout
        {...layoutProps}
        smallLayoutWhen={smallLayoutWhen || smallAudioLayoutQuery}
        slots={{
          afterSettingsMenu: (
            <div className="mini-buttons">
              <OpenLink href={pathname} />
              <DragHandle />
              <CloseButton />
            </div>
          ),
          settingsMenu: <SettingsMenu />,
          afterPlayButton: (
            <>
              <BackwardSeekButton />
              <ForwardSeekButton />
              <TimeControl />
            </>
          ),
          beforeCaptionButton: <SpeedMenu />,
          seekBackwardButton: null,
          seekForwardButton: null
        }}
      />
      {footer && <RenderHTML className="vds-footer">{footer}</RenderHTML>}
    </MediaPlayer>
  );
}
