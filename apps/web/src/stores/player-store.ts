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
  pathname: string;
};

export type PlayerStore = {
  playerInstancesMap: Record<string, PlayerInstance>;
  miniPlayerEntityId: string | undefined;
  miniPlayerPosition: ControlPosition | undefined;
};

export const playerStore = createStore('player')<PlayerStore>(
  {
    playerInstancesMap: {},
    miniPlayerEntityId: undefined,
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
    miniPlayerInstance: (): PlayerInstance | undefined => {
      const miniPlayerEntityId = get.miniPlayerEntityId();
      return miniPlayerEntityId
        ? get.playerInstancesMap()[miniPlayerEntityId]
        : undefined;
    },
  }))
  .extendActions((set, get, api) => ({
    initPlayer: (
      entityId: string,
      props: VidstackPlayerProps,
      pathname: string
    ) => {
      const playerInstancesMap = get.playerInstancesMap();
      if (!playerInstancesMap[entityId]) {
        playerInstancesMap[entityId] = {
          node: createHtmlPortalNode(),
          ref: createRef<MediaPlayerInstance>(),
          props,
          pathname,
        };
        api.set.playerInstancesMap(Object.assign({}, playerInstancesMap));
      } else {
        playerInstancesMap[entityId].props = props ?? {};
        api.set.playerInstancesMap(Object.assign({}, playerInstancesMap));
      }
    },
    updatePlayerProps: (entityId: string, props: VidstackPlayerProps) => {
      const playerInstancesMap = get.playerInstancesMap();
      if (playerInstancesMap[entityId]) {
        playerInstancesMap[entityId].props = props;
        api.set.playerInstancesMap(Object.assign({}, playerInstancesMap));
      }
    },
    reset: () => {
      set.miniPlayerEntityId(undefined);
      set.playerInstancesMap({});
    },
  }));
