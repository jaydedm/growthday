'use client';

import { AssetType, EntityImageType, EntityType } from '@/__generated__/API';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { useRunBeforeUnload } from '@/hooks/use-run-before-unload';
import { playerStore } from '@/stores/player-store';
import { clsx } from 'clsx';
import round from 'lodash-es/round';
import { useGetRecentlyPlayed } from '../../api/recently-played/get';
import { useUpdateRecentlyPlayed } from '../../api/recently-played/update';
import { AspectRatio } from '@/components/aspect-ratio';
import { Player, PlayerProps } from '@/components/player';
import { RestrictAuthenticated } from '@/components/restrict-authenticated';
import { Trans } from '@lingui/macro';
import Image from 'next/image';
import { useCallback, useEffect, useMemo } from 'react';
import { filterEntityRelationship } from '@/utils/filter-entity-relationship';
import { findEntityAssets, findEntityImages } from '@/utils/find-entity';
import './entity-playback.scss';
import { useLingui } from '@lingui/react';
import useStableCallback from '@/hooks/use-stable-callback';

type EntityPlaybackChildProps = Pick<
  PlayerProps,
  | 'title'
  | 'subtitle'
  | 'footer'
  | 'className'
  | 'poster'
  | 'locator'
  | 'assetType'
  | 'onTimeUpdate'
> & {
  childrenEntityIds: string[];
  parentEntityId?: string;
  entityId: string;
  entityType: EntityType;
  images: EntityItem['images'];
};

function EntityPlaybackChild({
  childrenEntityIds,
  parentEntityId,
  entityId,
  entityType,
  images,
  ...playerProps
}: EntityPlaybackChildProps) {
  const { recentPlayed, isLoading: isProgressLoading } = useGetRecentlyPlayed({
    parentEntityId,
    entityId
  });

  const { mutateAsync: updateProgress } = useUpdateRecentlyPlayed({
    entityId,
    parentEntityId,
    childrenEntityIds,
    entityType,
    images
  });

  const handleUpdateProgress = useCallback(async () => {
    const player = playerStore.get.playerInstance(entityId)?.ref?.current;
    if (player) {
      const progressPercentage = round(
        (player.currentTime / player.duration) * 100,
        2
      );
      await updateProgress(progressPercentage);
    }
  }, [updateProgress, entityId]);

  const { enable, disable } = useRunBeforeUnload(handleUpdateProgress, {
    runOnUnmount: true
  });

  const handlePlay = useCallback(() => {
    enable();
  }, [enable]);

  const handlePause = useCallback(async () => {
    await handleUpdateProgress();
    disable();
  }, [disable, handleUpdateProgress]);

  const progressPercentage = recentPlayed?.playbackPercentage ?? 0;

  useEffect(() => {
    const player = playerStore.get.playerInstance(entityId)?.ref?.current;
    if (player) {
      const unsubscribe = player.subscribe(({ started, duration }) => {
        if (duration && !started && !isProgressLoading) {
          if (progressPercentage) {
            setTimeout(() => {
              player.currentTime = (progressPercentage / 100) * player.duration;
            });
          }
          try {
            unsubscribe?.();
          } catch (e) {}
        }
      });
      return () => {
        try {
          unsubscribe?.();
        } catch (e) {}
      };
    }
  }, [entityId, progressPercentage, isProgressLoading]);

  const isAudioPlayback = playerProps.assetType === AssetType.AUDIO_URL;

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
                borderRadius: 'inherit'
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
          entityId={entityId}
          storage="gd-vidstack-player"
          onPlay={handlePlay}
          onPause={handlePause}
        />
      </RestrictAuthenticated>
    </AspectRatio>
  );
}

export type EntityPlaybackProps = Pick<
  PlayerProps,
  'title' | 'subtitle' | 'className' | 'onTimeUpdate'
> & {
  parentEntity?: ParentEntityItem | EntityItem | null;
  entity: EntityItem;
};

export function EntityPlayback({
  parentEntity,
  entity,
  ...playerProps
}: EntityPlaybackProps) {
  const { i18n } = useLingui();

  const thumbnailImage = useMemo(() => {
    const image =
      findEntityImages(
        entity,
        EntityImageType.THUMBNAIL,
        EntityImageType.BACKGROUND
      )[0] ||
      findEntityImages(
        parentEntity,
        EntityImageType.THUMBNAIL,
        EntityImageType.BACKGROUND
      )[0];

    return image?.url;
  }, [entity, parentEntity]);

  const asset = useMemo(() => {
    return findEntityAssets(
      entity,
      AssetType.VIDEO_URL,
      AssetType.WISTIA_ID,
      AssetType.VIMEO_ID,
      AssetType.YOUTUBE_ID,
      AssetType.AUDIO_URL
    )[0];
  }, [entity]);

  const childrenEntityIds = useMemo(
    () =>
      filterEntityRelationship(parentEntity, {
        withoutChildren: true
      }).map((item) => item.slugId),
    [parentEntity]
  );

  if (!asset?.assetType || !asset?.locator) {
    return null;
  }

  const entityType = (parentEntity?.entityType ||
    entity.entityType) as unknown as EntityType;

  const defaultTitle =
    entityType === EntityType.DAILYFIRE
      ? i18n.t({ id: 'entity.dailyFire', message: 'Daily Fire' })
      : entity.title;

  const defaultSubtitle =
    entityType === EntityType.DAILYFIRE ? entity.title : '';

  const defaultFooter =
    entityType === EntityType.DAILYFIRE ? entity.description : '';

  return (
    <EntityPlaybackChild
      title={defaultTitle}
      subtitle={defaultSubtitle}
      footer={defaultFooter}
      {...playerProps}
      className={clsx(
        playerProps.className,
        entityType === EntityType.DAILYFIRE && 'daily-fire-player'
      )}
      images={parentEntity?.images || entity.images}
      entityType={entityType}
      entityId={entity.slugId}
      childrenEntityIds={childrenEntityIds}
      parentEntityId={parentEntity?.slugId}
      assetType={asset.assetType as unknown as AssetType}
      locator={asset.locator}
      poster={thumbnailImage}
    />
  );
}
