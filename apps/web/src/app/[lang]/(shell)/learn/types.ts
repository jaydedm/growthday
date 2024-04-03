import { GetPlaybackMediaQueryQuery } from './graphql/get-playback-media-query.generated';
import { GetCourseQueryQuery } from './graphql/get-course-query.generated';
import { GetReplayQueryQuery } from './graphql/get-replay-query.generated';
import { ListMediaQueryQuery } from './graphql/list-media-query.generated';

export type ListMediaData =
  | ListMediaQueryQuery['courses']
  | ListMediaQueryQuery['replays'];

export type ListMediaItem = NonNullable<NonNullable<ListMediaData>['items'][0]>;

export type GetMediaData = NonNullable<
  NonNullable<GetCourseQueryQuery['searchMedia']>['items'][0]
>;

export type GetMediaItem = NonNullable<
  NonNullable<GetReplayQueryQuery['searchMedia']>['items'][0]
>;

export type PlaybackMedia = NonNullable<
  GetPlaybackMediaQueryQuery['getPlaybackMedia']
>;
