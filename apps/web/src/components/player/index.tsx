'use client';

import { AssetType } from '@/API';
import { useUpdatedValue } from '@/hooks/use-updated-value';
import { playerStore } from '@/stores/player-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import compact from 'lodash-es/compact';
import { createQueryKey } from '@/utils/create-query-key';
import { useQuery } from '@tanstack/react-query';
import { MediaPlayEvent, TrackProps } from '@vidstack/react';
import { OutPortal } from 'react-reverse-portal';
import { GetPlaybackMedia } from './graphql/get-playback-media.generated';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { VidstackPlayerProps } from './components/vidstack-player';
import { getVttContent } from './utils/get-vtt-content';
import { createBlobUrl } from '@/utils/create-blob-url';

export type PlayerProps = VidstackPlayerProps & {
  entityId: string;
  assetType: AssetType;
  locator: string;
};

export function Player(props: PlayerProps) {
  const { assetType, locator } = props;
  const entityIdRef = useUpdatedValue(props.entityId);
  const playerInstance = playerStore.useTracked.playerInstance(
    entityIdRef.current
  );
  const playerInitialized = !!playerInstance;
  const playerRef = useUpdatedValue(playerInstance?.ref?.current);
  const onPlayRef = useUpdatedValue(props.onPlay);
  const thumbnailRef = useRef<string>();

  const variables = {
    input: {
      assetType,
      locator,
    },
  };

  const queryKey = createQueryKey(GetPlaybackMedia, variables);
  const graphqlClient = useGraphqlClient();

  const { data } = useQuery({
    queryKey,
    async queryFn() {
      const response = await graphqlClient.graphql({
        query: GetPlaybackMedia,
        variables,
      });
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    select: (queryData) => queryData.playbackMedia,
  });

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
    const { assetType, locator, entityId, ...restProps } = props;
    const playerProps: VidstackPlayerProps = {
      ...restProps,
      thumbnails: props.thumbnails || thumbnails,
      viewType:
        props.viewType || assetType === AssetType.AudioUrl ? 'audio' : 'video',
      poster: props.poster || data?.poster || '',
      src: props.src || data?.src || '',
      tracks: props.tracks || (tracks as TrackProps[]),
    };

    if (!playerInitialized) {
      playerStore.set.initPlayer(
        entityIdRef.current,
        playerProps,
        window.location.pathname
      );
    } else {
      playerStore.set.updatePlayerProps(entityIdRef.current, playerProps);
    }
  }, [
    assetType,
    data?.poster,
    data?.src,
    playerInitialized,
    props,
    thumbnails,
    tracks,
    entityIdRef,
  ]);

  useEffect(() => {
    const miniPlayerEntityId = playerStore.get.miniPlayerEntityId();
    if (
      miniPlayerEntityId &&
      entityIdRef.current &&
      miniPlayerEntityId === entityIdRef.current
    ) {
      playerStore.set.miniPlayerEntityId(undefined);
    }
  }, [entityIdRef]);

  useEffect(
    () => () => {
      const player = playerRef.current;
      if (player) {
        const playing = player.state.playing;
        if (playing) {
          playerStore.set.miniPlayerEntityId(entityIdRef.current);
        }
      }
    },
    [playerRef, entityIdRef]
  );

  const handlePlay = useCallback(
    (nativeEvent: MediaPlayEvent) => {
      if (playerStore.get.miniPlayerEntityId()) {
        playerStore.set.miniPlayerEntityId(undefined);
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
