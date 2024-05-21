export default async function ReplayPage() {
  return <></>
}

// import {
//   EntityType,
//   SearchableNoteSortableFields,
//   SearchableSortDirection,
// } from '@/__generated__/API';
// import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
// import type { Metadata } from 'next';
// import { ListComments } from '../../graphql/queries/list-comments.generated';
// import {
//   GetEntity,
//   GetEntityQueryVariables,
// } from '../../graphql/queries/get-entity.generated';
// import {
//   fetchGraphqlQuery,
//   getServerQueryClient,
//   prefetchGraphqlQuery,
// } from '@/utils/react-query-server';
// import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
// import { DrawerLayout } from '@/components/layouts/drawer-layout';
// import { PageProps } from '@/types';
// import { notFound } from 'next/navigation';
// import { MediaSidebar } from '../../components/media-sidebar';
// import { MediaView } from '../../components/media-view';
// import { ListAllNotes } from '../../../notes/graphql/list-all-notes.generated';
// import { authStore } from '@/stores/auth-store';

// async function getReplay(replaySlugId: string) {
//   const variables: GetEntityQueryVariables = {
//     slugId: replaySlugId,
//     filter: { entityType: { eq: EntityType.REPLAY } },
//   };
//   const replayData = await fetchGraphqlQuery(GetEntity, variables);
//   return replayData.entities?.items[0];
// }

// export async function generateMetadata(
//   props: PageProps<{ slug: string }>
// ): Promise<Metadata> {
//   const replaySlugId = props.params.slug;
//   const replay = await getReplay(replaySlugId);
//   if (replay) {
//     return generateEntityMetadata(replay);
//   }
//   return {};
// }

// export default async function ReplayPage(props: PageProps<{ slug: string }>) {
//   const replaySlugId = props.params.slug;

//   const replay = await getReplay(replaySlugId);

//   if (!replay) {
//     return notFound();
//   }

//   await prefetchGraphqlQuery(ListAllNotes, {
//     limit: 20,
//     filter: {
//       _deleted: {
//         ne: true,
//       },
//       parentReferenceId: { eq: replay.id },
//     },
//     sort: [
//       {
//         field: SearchableNoteSortableFields.EntityPosition,
//         direction: SearchableSortDirection.Asc,
//       },
//       {
//         field: SearchableNoteSortableFields.Pinned,
//         direction: SearchableSortDirection.Desc,
//       },
//     ],
//   });

//   const userProfileOwner = authStore.get.user()?.userId!;
//   await prefetchGraphqlQuery(ListComments, {
//     entityId: replay.id,
//     userProfileOwner,
//   });

//   return (
//     <HydrationBoundary state={dehydrate(getServerQueryClient())}>
//       <DrawerLayout open drawerContent={<MediaSidebar entity={replay} />}>
//         <MediaView entity={replay} />
//       </DrawerLayout>
//     </HydrationBoundary>
//   );
// }
