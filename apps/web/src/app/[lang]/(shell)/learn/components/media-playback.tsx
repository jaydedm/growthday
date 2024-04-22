'use client';

import { AssetType } from '@/API';
import { roundOff } from '@/utils/round-off';
import { useRecentPlayedEntityApi } from '../api/recent-played';
import { useRunBeforeUnload } from '@/hooks/use-run-before-unload';
import { MediaPlayerInstance } from '@vidstack/react';
import { useCallback, useEffect, useRef } from 'react';
import { GetPlaybackMedia } from '../graphql/queries/get-playback-media.generated';
import { Player, PlayerProps } from '@/components/player';
import { useGraphqlQuery } from '@/utils/react-query-client';

export type MediaPlaybackProps = {
  assetType: AssetType;
  locator: string;
  poster?: string;
  childrenEntityIds?: string[];
  parentEntityId?: string;
  entityId: string;
  title?: string;
  subtitle?: string;
};

export function MediaPlayback({
  locator,
  assetType,
  poster,
  title,
  subtitle,
  childrenEntityIds,
  parentEntityId,
  entityId,
}: MediaPlaybackProps) {
  const playerRef = useRef<MediaPlayerInstance>(null);

  const { data } = useGraphqlQuery(GetPlaybackMedia, {
    input: {
      assetType,
      locator,
    },
  });

  const { currentProgress, updateProgress, isCurrentProgressLoading } =
    useRecentPlayedEntityApi({
      childrenEntityIds,
      parentEntityId,
      entityId,
    });

  const handleUpdateProgress = useCallback(async () => {
    const player = playerRef.current;
    if (player) {
      const percentComplete = roundOff(
        (player.currentTime / player.duration) * 100
      );
      await updateProgress(percentComplete);
    }
  }, [updateProgress]);

  const { enable, disable } = useRunBeforeUnload(handleUpdateProgress, {
    runOnUnmount: true,
  });

  const handlePlay = () => {
    enable();
  };

  const handlePause = async () => {
    await handleUpdateProgress();
    disable();
  };

  const playerProps = data?.['playbackMedia'] as PlayerProps;

  useEffect(() => {
    const player = playerRef.current;
    if (player) {
      const unsubscribe = player.subscribe(({ started, duration }) => {
        if (duration && !started && !isCurrentProgressLoading) {
          if (currentProgress) {
            player.currentTime = (currentProgress / 100) * player.duration;
          }
          void player.play();
          unsubscribe();
        }
      });
      return () => unsubscribe?.();
    }
  }, [currentProgress, isCurrentProgressLoading]);

  return (
    <Player
      {...playerProps}
      playerRef={playerRef}
      assetType={assetType}
      poster={poster || playerProps?.poster}
      storage="gd-vidstack-player"
      onPlay={handlePlay}
      onPause={handlePause}
      title={title}
      subtitle={subtitle}
    />
  );
}
