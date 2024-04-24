import { AssetType } from '@/API';
import type { VidstackPlayerProps } from '@/components/player/components/vidstack-player';
import type { MediaPlayerInstance } from '@vidstack/react';
import { createRef, RefObject } from 'react';
import { ControlPosition } from 'react-draggable';
import { createHtmlPortalNode, HtmlPortalNode } from 'react-reverse-portal';
import { createStore } from 'zustand-x';

type PlayerInstance = {
  ref: RefObject<MediaPlayerInstance>;
  props: VidstackPlayerProps;
  node: HtmlPortalNode;
};

export type PlayerStore = {
  playerInstancesMap: Record<string, PlayerInstance>;
  miniPlayerKey: string | undefined;
  miniPlayerPosition: ControlPosition | undefined;
};

export function getPlayerInstanceKey(assetType: AssetType, locator: string) {
  return `${assetType}-${locator}`;
}

export const playerStore = createStore('player')<PlayerStore>(
  {
    playerInstancesMap: {},
    miniPlayerKey: undefined,
    miniPlayerPosition: undefined,
  },
  {
    persist: {
      enabled: true,
      partialize: (state) =>
        ({ miniPlayerPosition: state.miniPlayerPosition }) as PlayerStore,
    },
  }
)
  .extendSelectors((_, get) => ({
    playerInstance: (key: string): PlayerInstance | undefined => {
      return get.playerInstancesMap()[key];
    },
    playerRef: (key: string): RefObject<MediaPlayerInstance> | undefined => {
      return get.playerInstancesMap()[key]?.ref;
    },
    miniPlayerInstance: (): PlayerInstance | undefined => {
      const miniPlayerKey = get.miniPlayerKey();
      return miniPlayerKey
        ? get.playerInstancesMap()[miniPlayerKey]
        : undefined;
    },
  }))
  .extendActions((_, get, api) => ({
    initPlayer: (key: string, props: VidstackPlayerProps) => {
      const playerInstancesMap = get.playerInstancesMap();
      if (!playerInstancesMap[key]) {
        playerInstancesMap[key] = {
          node: createHtmlPortalNode(),
          ref: createRef<MediaPlayerInstance>(),
          props,
        };
        api.set.playerInstancesMap(Object.assign({}, playerInstancesMap));
      } else {
        playerInstancesMap[key].props = props ?? {};
        api.set.playerInstancesMap(Object.assign({}, playerInstancesMap));
      }
    },
    updatePlayerProps: (key: string, props: VidstackPlayerProps) => {
      const playerInstancesMap = get.playerInstancesMap();
      if (playerInstancesMap[key]) {
        playerInstancesMap[key].props = props;
        api.set.playerInstancesMap(Object.assign({}, playerInstancesMap));
      }
    },
  }));
