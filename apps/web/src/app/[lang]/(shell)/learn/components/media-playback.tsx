'use client';

import { AssetType } from '@/API';
import { MediaPlayerInstance } from '@vidstack/react';
import { useRef } from 'react';
import { GetPlaybackMedia } from '../graphql/queries/get-playback-media.generated';
import { Player, PlayerProps } from '@/components/player';
import { useGraphqlQuery } from '@/utils/react-query-client';

export type MediaPlaybackProps = {
  assetType: AssetType;
  locator: string;
  poster?: string;
};

export function MediaPlayback({
  locator,
  assetType,
  poster,
}: MediaPlaybackProps) {
  const playerRef = useRef<MediaPlayerInstance>(null);

  const { data } = useGraphqlQuery(GetPlaybackMedia, {
    input: {
      assetType,
      locator,
    },
  });

  const playerProps = (data as any)?.['getPlaybackMedia'] as PlayerProps;

  return (
    <Player
      {...playerProps}
      playerRef={playerRef}
      assetType={assetType}
      poster={poster || playerProps?.poster}
    />
  );
}
