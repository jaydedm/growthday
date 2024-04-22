import { GetPlaybackMediaQuery } from './graphql/queries/get-playback-media.generated';
import { GetMediaQuery } from './graphql/queries/get-media.generated';
import { SearchMediaQuery } from './graphql/queries/search-media.generated';
import { ListNotesQuery } from './graphql/queries/list-notes.generated';

export type ListNotesData = NonNullable<
  NonNullable<ListNotesQuery['listNotes']>['items']
>;
export type ListNoteItem = ListNotesData[0];

export type ListMediaData = NonNullable<SearchMediaQuery['searchEntities']>;

export type ListMediaItem = NonNullable<NonNullable<ListMediaData>['items'][0]>;

export type GetMediaParentItem = NonNullable<
  NonNullable<GetMediaQuery['searchEntities']>['items'][0]
>;

export type GetMediaItem = Omit<GetMediaParentItem, 'childRelationships'>;

export type PlaybackMedia = NonNullable<
  GetPlaybackMediaQuery['getPlaybackMedia']
>;
