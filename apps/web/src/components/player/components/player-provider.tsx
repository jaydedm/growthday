'use client';

import { authStore } from '@/stores/auth-store';
import { playerStore } from '@/stores/player-store';
import { useEffect } from 'react';
import { InPortal } from 'react-reverse-portal';
import { MiniPlayer } from './mini-player';
import { VidstackPlayer } from './vidstack-player';

export function PlayerProvider() {
  const playerInstancesMap = playerStore.use.playerInstancesMap();
  useEffect(
    () =>
      authStore.store.subscribe((state) => {
        if (!state.userState) {
          playerStore.set.reset();
        }
      }),
    []
  );
  return (
    <>
      {Object.entries(playerInstancesMap).map(
        ([key, { ref, props, node, pathname }]) => (
          <InPortal key={key} node={node}>
            <VidstackPlayer {...props} playerRef={ref} pathname={pathname} />
          </InPortal>
        )
      )}
      <MiniPlayer />
    </>
  );
}
