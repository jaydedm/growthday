'use client';

import { AssetType, ImageType } from '@/API';
import { AspectRatio } from '@/components/aspect-ratio';
import { Player, PlayerProps } from '@/components/player';
import { RestrictAuthenticated } from '@/components/restrict-authenticated';
import { useRunBeforeUnload } from '@/hooks/use-run-before-unload';
import { getPlayerInstanceKey, playerStore } from '@/stores/player-store';
import { roundOff } from '@/utils/round-off';
import { Trans } from '@lingui/macro';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useRecentPlayedEntityApi } from '../api/recent-played';
import { GetEntityItem, GetEntityParentItem } from '../types';
import { filterEntityRelationship } from '../utils/filter-entity-relationship';
import { findEntityAssets, findEntityImages } from '../utils/find-entity';

type MediaPlaybackChildProps = Pick<
  PlayerProps,
  'title' | 'subtitle' | 'className' | 'poster' | 'locator' | 'assetType'
> & {
  childrenEntityIds: string[];
  parentEntityId?: string;
  entityId: string;
};

function MediaPlaybackChild({
  childrenEntityIds,
  parentEntityId,
  entityId,
  ...playerProps
}: MediaPlaybackChildProps) {
  const key = getPlayerInstanceKey(playerProps.assetType, playerProps.locator);

  const { currentProgress, updateProgress, isCurrentProgressLoading } =
    useRecentPlayedEntityApi({
      childrenEntityIds,
      parentEntityId,
      entityId,
    });

  const handleUpdateProgress = useCallback(async () => {
    const playerRef = playerStore.get.playerRef(key);
    const player = playerRef?.current;
    if (player) {
      const percentComplete = roundOff(
        (player.currentTime / player.duration) * 100
      );
      await updateProgress(percentComplete);
    }
  }, [updateProgress, key]);

  const { enable, disable } = useRunBeforeUnload(handleUpdateProgress, {
    runOnUnmount: true,
  });

  const handlePlay = useCallback(() => {
    enable();
  }, [enable]);

  const handlePause = useCallback(async () => {
    await handleUpdateProgress();
    disable();
  }, [disable, handleUpdateProgress]);

  useEffect(() => {
    const playerRef = playerStore.get.playerRef(key);
    const player = playerRef?.current;
    if (player) {
      const unsubscribe = player.subscribe(({ started, duration }) => {
        if (duration && !started && !isCurrentProgressLoading) {
          if (currentProgress) {
            player.currentTime = (currentProgress / 100) * player.duration;
          }
          unsubscribe();
        }
      });
      return () => unsubscribe?.();
    }
  }, [key, currentProgress, isCurrentProgressLoading]);

  const isAudioPlayback = playerProps.assetType === AssetType.AudioUrl;

  return (
    <AspectRatio
      disabled={isAudioPlayback}
      minHeight={isAudioPlayback ? 164 : undefined}
    >
      <RestrictAuthenticated
        fallback={
          playerProps.poster && (
            <Image
              fill
              alt={playerProps.title ?? ''}
              src={playerProps.poster}
              style={{
                borderRadius: 'inherit',
              }}
            />
          )
        }
        buttonText={
          isAudioPlayback ? (
            <Trans id="restrict.loginToListen">Login to listen</Trans>
          ) : (
            <Trans id="restrict.loginToWatch">Login to watch</Trans>
          )
        }
      >
        <Player
          {...playerProps}
          storage="gd-vidstack-player"
          onPlay={handlePlay}
          onPause={handlePause}
        />
      </RestrictAuthenticated>
    </AspectRatio>
  );
}

export type MediaPlaybackProps = Pick<
  PlayerProps,
  'title' | 'subtitle' | 'className'
> & {
  parentEntity?: GetEntityParentItem;
  entity: GetEntityItem;
};

export function MediaPlayback({
  parentEntity,
  entity,
  ...playerProps
}: MediaPlaybackProps) {
  const thumbnailImage = useMemo(() => {
    const image =
      findEntityImages(entity, ImageType.Thumbnail, ImageType.Background)[0] ||
      findEntityImages(
        parentEntity,
        ImageType.Thumbnail,
        ImageType.Background
      )[0];

    return image?.url;
  }, [entity, parentEntity]);

  const asset = useMemo(() => {
    return findEntityAssets(
      entity,
      AssetType.VideoUrl,
      AssetType.WistiaId,
      AssetType.VimeoId,
      AssetType.YoutubeId,
      AssetType.AudioUrl
    )[0];
  }, [entity]);

  const childrenEntityIds = useMemo(
    () =>
      filterEntityRelationship(parentEntity, {
        withoutChildren: true,
      }).map((item) => item.id),
    [parentEntity]
  );

  if (!asset?.assetType || !asset?.locator) {
    return null;
  }

  return (
    <MediaPlaybackChild
      {...playerProps}
      entityId={entity.id}
      childrenEntityIds={childrenEntityIds}
      parentEntityId={parentEntity?.id}
      assetType={asset.assetType}
      locator={asset.locator}
      poster={thumbnailImage}
    />
  );
}
