import { GetPlaybackMediaQuery } from './graphql/get-playback-media.generated';
import { GetMediaQuery } from './graphql/get-media.generated';
import { SearchMediaQuery } from './graphql/search-media.generated';
import { ListNotesQuery } from './graphql/list-notes.generated';

export type ListNotesData = NonNullable<
  NonNullable<ListNotesQuery['listNotes']>['items']
>;
export type ListNoteItem = ListNotesData[0];

export type ListMediaData = NonNullable<SearchMediaQuery['searchMedia']>;

export type ListMediaItem = NonNullable<NonNullable<ListMediaData>['items'][0]>;

export type GetMediaParentItem = NonNullable<
  NonNullable<GetMediaQuery['searchMedia']>['items'][0]
>;

export type GetMediaItem = Omit<GetMediaParentItem, 'childRelationships'>;

export type PlaybackMedia = NonNullable<
  GetPlaybackMediaQuery['getPlaybackMedia']
>;
