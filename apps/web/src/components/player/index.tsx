'use client';

import { AssetType } from '@/API';
import { useUpdatedValue } from '@/hooks/use-updated-value';
import { getPlayerInstanceKey, playerStore } from '@/stores/player-store';
import { compact } from '@/utils/compact';
import { MediaPlayEvent, TrackProps } from '@vidstack/react';
import { OutPortal } from 'react-reverse-portal';
import { GetPlaybackMedia } from './graphql/get-playback-media.generated';
import { useGraphqlQuery } from '@/utils/react-query-client';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { VidstackPlayerProps } from './components/vidstack-player';
import { getVttContent } from './utils/get-vtt-content';
import { createBlobUrl } from '@/utils/create-blob-url';

export type PlayerProps = VidstackPlayerProps;

export function Player(props: PlayerProps) {
  const { assetType, locator } = props;
  const keyRef = useUpdatedValue(getPlayerInstanceKey(assetType, locator));
  const playerInstance = playerStore.useTracked.playerInstance(keyRef.current);
  const playerInitialized = !!playerInstance;
  const playerRef = useUpdatedValue(playerInstance?.ref?.current);
  const onPlayRef = useUpdatedValue(props.onPlay);
  const thumbnailRef = useRef<string>();

  const { data } = useGraphqlQuery(
    GetPlaybackMedia,
    {
      input: {
        assetType,
        locator,
      },
    },
    {
      select: (queryData) => queryData.playbackMedia,
    }
  );

  const thumbnails = useMemo(() => {
    if (data?.thumbPreview) {
      const vttContent = getVttContent(data.thumbPreview);
      if (vttContent) {
        thumbnailRef.current = createBlobUrl(vttContent, 'text/vtt');
        return thumbnailRef.current;
      }
    }
    return '';
  }, [data?.thumbPreview]);

  const tracks = useMemo(() => compact(data?.tracks), [data?.tracks]);

  useEffect(
    () => () => {
      const thumbnail = thumbnailRef.current;
      if (thumbnail) {
        try {
          URL.revokeObjectURL(thumbnail);
        } catch {}
      }
    },
    []
  );

  useEffect(() => {
    const playerProps: VidstackPlayerProps = {
      ...props,
      thumbnails: props.thumbnails || thumbnails,
      viewType:
        props.viewType || assetType === AssetType.AudioUrl ? 'audio' : 'video',
      poster: props.poster || data?.poster || '',
      src: props.src || data?.src || '',
      tracks: props.tracks || (tracks as TrackProps[]),
    };

    if (!playerInitialized) {
      playerStore.set.initPlayer(keyRef.current, playerProps);
    } else {
      playerStore.set.updatePlayerProps(keyRef.current, playerProps);
    }
  }, [
    assetType,
    data?.poster,
    data?.src,
    playerInitialized,
    props,
    thumbnails,
    tracks,
    keyRef,
  ]);

  useEffect(() => {
    const miniPlayerKey = playerStore.get.miniPlayerKey();
    if (miniPlayerKey && keyRef.current && miniPlayerKey === keyRef.current) {
      playerStore.set.miniPlayerKey(undefined);
    }
  }, [keyRef]);

  useEffect(
    () => () => {
      const player = playerRef.current;
      if (player) {
        const playing = player.state.playing;
        if (playing) {
          playerStore.set.miniPlayerKey(keyRef.current);
        }
      }
    },
    [playerRef, keyRef]
  );

  const handlePlay = useCallback(
    (nativeEvent: MediaPlayEvent) => {
      if (playerStore.get.miniPlayerKey()) {
        playerStore.set.miniPlayerKey(undefined);
      }
      onPlayRef.current?.(nativeEvent);
    },
    [onPlayRef]
  );

  return (
    playerInstance && (
      <OutPortal node={playerInstance.node} onPlay={handlePlay} />
    )
  );
}
