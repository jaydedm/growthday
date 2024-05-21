// import { LazyRecentPlayed, RecentPlayed } from '@/models';
// import { authStore } from '@/stores/auth-store';
// import round from 'lodash-es/round';
// import { DataStore } from '@aws-amplify/datastore';
// import { useCallback, useEffect, useState } from 'react';

// type ProgressEntityIdInput = {
//   entityId: string;
//   parentEntityId?: string;
//   childrenEntityIds?: string[];
// };

// async function calculateParentPlaybackProgress(
//   playbackPercentage: number = 0,
//   input: LazyRecentPlayed | undefined,
//   { childrenEntityIds = [], entityId }: ProgressEntityIdInput
// ): Promise<number> {
//   const percentageMap: Record<string, number> = {};

//   const children = (await input?.childrenRecentPlayed?.toArray()) ?? [];

//   children.forEach((item) => {
//     if (item) {
//       percentageMap[item.entityId] = item.playbackPercentage ?? 0;
//     }
//   });

//   percentageMap[entityId] = playbackPercentage;

//   const totalProgressPercentage = childrenEntityIds.reduce(
//     (total, childEntityId) => {
//       return total + (percentageMap[childEntityId] ?? 0);
//     },
//     0
//   );

//   return round(totalProgressPercentage / (childrenEntityIds.length || 1), 2);
// }

// export function useUpdateRecentPlayed({
//   childrenEntityIds,
//   parentEntityId,
//   entityId,
// }: ProgressEntityIdInput) {
//   const [isLoading, setIsLoading] = useState(false);
//   const owner = authStore.useTracked.user()?.userId ?? '';
//   const { recentPlayed: parentRecentPlayed } =
//     useGetRecentPlayed(parentEntityId);
//   const { recentPlayed } = useGetRecentPlayed(entityId);

//   const updateProgress = useCallback(
//     async (playbackPercentage: number) => {
//       if (!owner) return;
//       setIsLoading(true);
//       const lastPlayedAt = new Date().toISOString();
//       if (parentEntityId) {
//         const model = recentPlayed
//           ? RecentPlayed.copyOf(recentPlayed, (draft) => {
//               draft.playbackPercentage = playbackPercentage;
//               draft.lastPlayedAt = lastPlayedAt;
//             })
//           : new RecentPlayed({
//               entityId,
//               owner,
//               playbackPercentage,
//               lastPlayedAt,
//               recentPlayedChildrenRecentPlayedEntityId: parentEntityId,
//               recentPlayedChildrenRecentPlayedOwner: owner,
//             });

//         const parentPlaybackProgress = await calculateParentPlaybackProgress(
//           playbackPercentage,
//           parentRecentPlayed,
//           { parentEntityId, entityId, childrenEntityIds }
//         );

//         const parentModel = parentRecentPlayed
//           ? RecentPlayed.copyOf(parentRecentPlayed, (draft) => {
//               draft.playbackPercentage = parentPlaybackProgress;
//               draft.lastPlayedAt = lastPlayedAt;
//             })
//           : new RecentPlayed({
//               entityId: parentEntityId,
//               owner,
//               playbackPercentage: parentPlaybackProgress,
//               lastPlayedAt,
//             });

//         await Promise.all([DataStore.save(model), DataStore.save(parentModel)]);
//       } else {
//         const model = recentPlayed
//           ? RecentPlayed.copyOf(recentPlayed, (draft) => {
//               draft.playbackPercentage = playbackPercentage;
//               draft.lastPlayedAt = lastPlayedAt;
//             })
//           : new RecentPlayed({
//               entityId,
//               owner,
//               playbackPercentage,
//               lastPlayedAt,
//             });

//         await DataStore.save(model);
//       }
//       setIsLoading(false);
//     },
//     [
//       childrenEntityIds,
//       entityId,
//       owner,
//       parentEntityId,
//       parentRecentPlayed,
//       recentPlayed,
//     ]
//   );

//   return {
//     isLoading,
//     updateProgress,
//   };
// }

// export function useGetRecentPlayed(entityId?: string) {
//   const isSignedIn = authStore.useTracked.isSignedIn();
//   const [recentPlayed, setRecentPlayed] = useState<RecentPlayed>();
//   const [isLoading, setIsLoading] = useState(!!entityId);

//   useEffect(() => {
//     if (isSignedIn && entityId) {
//       const sub = DataStore.observeQuery(RecentPlayed, (r) =>
//         r.entityId.eq(entityId)
//       ).subscribe((observer) => {
//         setIsLoading(!observer.isSynced);
//         setRecentPlayed(observer.items[0]);
//       });
//       return () => {
//         sub.unsubscribe();
//       };
//     }
//   }, [entityId, isSignedIn]);

//   return { recentPlayed, isLoading };
// }
