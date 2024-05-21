// import { GetPlaybackMediaQuery } from '@/components/player/graphql/get-playback-media.generated';
// import { ListCommentsQuery } from './graphql/queries/list-comments.generated';
// import { GetEntityQuery } from './graphql/queries/get-entity.generated';
// import { ListEntitiesQuery } from './graphql/queries/list-entities.generated';

// export type ListEntityData = NonNullable<
//   NonNullable<ListEntitiesQuery['entities']>['items']
// >;

// export type ListEntityItem = NonNullable<ListEntityData[number]>;

// export type GetEntityParentItem = NonNullable<
//   NonNullable<GetEntityQuery['entities']>['items'][number]
// >;

// export type GetEntityItem = Omit<GetEntityParentItem, 'children'>;

// export type PlaybackMedia = NonNullable<GetPlaybackMediaQuery['playbackMedia']>;

// export type ListCommentsData = NonNullable<
//   NonNullable<ListCommentsQuery['comments']>['items']
// >;
// export type ListCommentItem = NonNullable<ListCommentsData[number]>;
