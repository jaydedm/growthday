import { ListCommentsQuery } from './graphql/queries/list-comments.generated';
import { GetPlaybackMediaQuery } from './graphql/queries/get-playback-media.generated';
import {
  GetEntity,
  GetEntityQuery,
} from './graphql/queries/get-entity.generated';
import { ListEntitiesQuery } from './graphql/queries/list-entities.generated';
import { ListNotesQuery } from './graphql/queries/list-notes.generated';

export type ListNotesData = NonNullable<
  NonNullable<ListNotesQuery['notes']>['items']
>;
export type ListNoteItem = NonNullable<ListNotesData[number]>;

export type ListEntityData = NonNullable<
  NonNullable<ListEntitiesQuery['entities']>['items']
>;

export type ListEntityItem = NonNullable<ListEntityData[number]>;

export type GetEntityParentItem = NonNullable<
  NonNullable<GetEntityQuery['entities']>['items'][number]
>;

export type GetEntityItem = Omit<GetEntityParentItem, 'children'>;

export type PlaybackMedia = NonNullable<GetPlaybackMediaQuery['playbackMedia']>;

export type ListCommentsData = NonNullable<
  NonNullable<ListCommentsQuery['comments']>['items']
>;
export type ListCommentItem = NonNullable<ListCommentsData[number]>;
