// 'use client';

// import { AssetType, EntityImageType } from '@/__generated__/API';
// import { AspectRatio } from '@/components/aspect-ratio';
// import { Player, PlayerProps } from '@/components/player';
// import { RestrictAuthenticated } from '@/components/restrict-authenticated';
// import { useRunBeforeUnload } from '@/hooks/use-run-before-unload';
// import { playerStore } from '@/stores/player-store';
// import round from 'lodash-es/round';
// import { Trans } from '@lingui/macro';
// import Image from 'next/image';
// import { useCallback, useEffect, useMemo } from 'react';
// import {
//   useGetRecentPlayed,
//   useUpdateRecentPlayed,
// } from '../api/recent-played';
// import { GetEntityItem, GetEntityParentItem } from '../types';
// import { filterEntityRelationship } from '../../../../../utils/filter-entity-relationship';
// import {
//   findEntityAssets,
//   findEntityImages,
// } from '../../../../../utils/find-entity';

// type MediaPlaybackChildProps = Pick<
//   PlayerProps,
//   'title' | 'subtitle' | 'className' | 'poster' | 'locator' | 'type'
// > & {
//   childrenEntityIds: string[];
//   parentEntityId?: string;
//   entityId: string;
// };

// function MediaPlaybackChild({
//   childrenEntityIds,
//   parentEntityId,
//   entityId,
//   ...playerProps
// }: MediaPlaybackChildProps) {
//   const { recentPlayed, isLoading: isProgressLoading } =
//     useGetRecentPlayed(entityId);

//   const { updateProgress } = useUpdateRecentPlayed({
//     entityId,
//     parentEntityId,
//     childrenEntityIds,
//   });

//   const handleUpdateProgress = useCallback(async () => {
//     const player = playerStore.get.playerInstance(entityId)?.ref?.current;
//     if (player) {
//       const progressPercentage = round(
//         (player.currentTime / player.duration) * 100,
//         2
//       );
//       await updateProgress(progressPercentage);
//     }
//   }, [updateProgress, entityId]);

//   const { enable, disable } = useRunBeforeUnload(handleUpdateProgress, {
//     runOnUnmount: true,
//   });

//   const handlePlay = useCallback(() => {
//     enable();
//   }, [enable]);

//   const handlePause = useCallback(async () => {
//     await handleUpdateProgress();
//     disable();
//   }, [disable, handleUpdateProgress]);

//   const progressPercentage = recentPlayed?.playbackPercentage ?? 0;

//   useEffect(() => {
//     const player = playerStore.get.playerInstance(entityId)?.ref?.current;
//     if (player) {
//       const unsubscribe = player.subscribe(({ started, duration }) => {
//         if (duration && !started && !isProgressLoading) {
//           if (progressPercentage) {
//             player.currentTime = (progressPercentage / 100) * player.duration;
//           }
//           try {
//             unsubscribe?.();
//           } catch (e) {}
//         }
//       });
//       return () => {
//         try {
//           unsubscribe?.();
//         } catch (e) {}
//       };
//     }
//   }, [entityId, progressPercentage, isProgressLoading]);

//   const isAudioPlayback = playerProps.type === AssetType.AUDIO_URL;

//   return (
//     <AspectRatio
//       disabled={isAudioPlayback}
//       minHeight={isAudioPlayback ? 164 : undefined}
//     >
//       <RestrictAuthenticated
//         fallback={
//           playerProps.poster && (
//             <Image
//               fill
//               alt={playerProps.title ?? ''}
//               src={playerProps.poster}
//               style={{
//                 borderRadius: 'inherit',
//               }}
//             />
//           )
//         }
//         buttonText={
//           isAudioPlayback ? (
//             <Trans id="restrict.loginToListen">Login to listen</Trans>
//           ) : (
//             <Trans id="restrict.loginToWatch">Login to watch</Trans>
//           )
//         }
//       >
//         <Player
//           {...playerProps}
//           entityId={entityId}
//           storage="gd-vidstack-player"
//           onPlay={handlePlay}
//           onPause={handlePause}
//         />
//       </RestrictAuthenticated>
//     </AspectRatio>
//   );
// }

// export type MediaPlaybackProps = Pick<
//   PlayerProps,
//   'title' | 'subtitle' | 'className'
// > & {
//   parentEntity?: GetEntityParentItem;
//   entity: GetEntityItem;
// };

// export function MediaPlayback({
//   parentEntity,
//   entity,
//   ...playerProps
// }: MediaPlaybackProps) {
//   const thumbnailImage = useMemo(() => {
//     const image =
//       findEntityImages(
//         entity,
//         EntityImageType.THUMBNAIL,
//         EntityImageType.BACKGROUND
//       )[0] ||
//       findEntityImages(
//         parentEntity,
//         EntityImageType.THUMBNAIL,
//         EntityImageType.BACKGROUND
//       )[0];

//     return image?.url;
//   }, [entity, parentEntity]);

//   const asset = useMemo(() => {
//     return findEntityAssets(
//       entity,
//       AssetType.VIDEO_URL,
//       AssetType.WISTIA_ID,
//       AssetType.VIMEO_ID,
//       AssetType.YOUTUBE_ID,
//       AssetType.AUDIO_URL
//     )[0];
//   }, [entity]);

//   const childrenEntityIds = useMemo(
//     () =>
//       filterEntityRelationship(parentEntity, {
//         withoutChildren: true,
//       }).map((item) => item.id),
//     [parentEntity]
//   );

//   if (!asset?.type || !asset?.locator) {
//     return null;
//   }

//   return (
//     <MediaPlaybackChild
//       {...playerProps}
//       entityId={entity.id}
//       childrenEntityIds={childrenEntityIds}
//       parentEntityId={parentEntity?.id}
//       type={asset.type}
//       locator={asset.locator}
//       poster={thumbnailImage}
//     />
//   );
// }
