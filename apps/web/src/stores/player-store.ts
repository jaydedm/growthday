'use client';

/**
 * @file This module defines a player store and related utilities for managing media player instances.
 */

import type { VidstackPlayerProps } from '@/components/player/components/vidstack-player';
import { idbStorage } from '@/stores/idb-storage';
import { safeJsonParse, safeJsonStringify } from '@/utils/safe-json';
import { LocalMediaStorage, MediaPlayerInstance, Src } from '@vidstack/react';
import { createRef, RefObject } from 'react';
import { ControlPosition } from 'react-draggable';
import { createHtmlPortalNode, HtmlPortalNode } from 'react-reverse-portal';
import { createStore } from 'zustand-x';

/**
 * Represents a player instance with its associated properties and references.
 */
type PlayerInstance = {
  ref: RefObject<MediaPlayerInstance>;
  props: VidstackPlayerProps;
  node: HtmlPortalNode;
  pathname: string;
};

/**
 * Defines the structure of the player store.
 */
export type PlayerStore = {
  playerInstancesMap: Record<string, PlayerInstance>;
  miniPlayerEntityId: string | undefined;
  miniPlayerPosition: ControlPosition | undefined;
};

/**
 * Class for managing local media storage for a player.
 * Extends `LocalMediaStorage` to add functionality for storing media times in IndexedDB.
 */
// @ts-ignore
class PlayerLocalMediaStorage extends LocalMediaStorage {
  private mediaStorageId = 'vds-media';
  private _data: any;

  /**
   * Retrieves media times from storage.
   * @returns A promise that resolves to a record of media times.
   */
  async getMediaTimes() {
    const mediaTimes = await idbStorage.getItem(this.mediaStorageId);
    return safeJsonParse<Record<string, string>>(mediaTimes) || {};
  }

  /**
   * Saves media times to storage.
   * @param mediaId - The ID of the media.
   * @param data - The time data to save.
   */
  async saveMediaTimes(mediaId: string, data: string) {
    const savedMediaTimes = await this.getMediaTimes();
    savedMediaTimes[mediaId] = data;
    await idbStorage.setItem(
      this.mediaStorageId,
      safeJsonStringify(savedMediaTimes)
    );
  }

  /**
   * Handles changes in media source.
   * @param src - The new media source.
   * @param mediaId - The ID of the media.
   * @param playerId - The ID of the player.
   */
  async onChange(src: Src, mediaId: string | null, playerId = 'vds-player') {
    const savedData = await idbStorage.getItem(playerId);
    const savedMediaTimes = await this.getMediaTimes();
    const savedTime = mediaId ? savedMediaTimes[mediaId] : null;

    this.playerId = playerId;
    this.mediaId = mediaId;

    this._data = {
      volume: null,
      muted: null,
      audioGain: null,
      lang: null,
      captions: null,
      rate: null,
      quality: null,
      ...(savedData ? safeJsonParse(savedData) : {}),
      time: savedTime ? +savedTime : null
    };
  }

  /**
   * Saves the current player state.
   */
  protected save() {
    if (!this.playerId) return;
    const data = safeJsonStringify({ ...this._data, time: undefined });
    idbStorage.setItem(this.playerId, data);
  }

  /**
   * Saves the current media time.
   */
  private saveTime() {
    if (!this.mediaId) return;
    const data = (this._data.time ?? 0).toString();
    this.saveMediaTimes(this.mediaId, data);
  }

  /**
   * Resets the storage, removing all saved data.
   */
  reset() {
    if (this.playerId) {
      idbStorage.removeItem(this.playerId);
    }
    if (this.mediaStorageId) {
      idbStorage.removeItem(this.mediaStorageId);
    }
  }
}

/**
 * Instance of PlayerLocalMediaStorage for global use.
 */
export const playerLocalMediaStorage = new PlayerLocalMediaStorage();

/**
 * Zustand store for managing player instances and their states.
 * Includes methods for initializing, updating, and resetting player instances.
 */
export const playerStore = createStore('player')<PlayerStore>(
  {
    playerInstancesMap: {},
    miniPlayerEntityId: undefined,
    miniPlayerPosition: undefined
  },
  {
    persist: {
      enabled: true,
      partialize: (state) =>
        ({ miniPlayerPosition: state.miniPlayerPosition }) as PlayerStore
    }
  }
)
  .extendSelectors((_, get) => ({
    /**
     * Retrieves a player instance by its key.
     * @param key - The key of the player instance.
     * @returns The player instance or undefined if not found.
     */
    playerInstance: (key: string): PlayerInstance | undefined => {
      return get.playerInstancesMap()[key];
    },
    /**
     * Retrieves the mini player instance.
     * @returns The mini player instance or undefined if not set.
     */
    miniPlayerInstance: (): PlayerInstance | undefined => {
      const miniPlayerEntityId = get.miniPlayerEntityId();
      return miniPlayerEntityId
        ? get.playerInstancesMap()[miniPlayerEntityId]
        : undefined;
    }
  }))
  .extendActions((set, get, api) => ({
    /**
     * Initializes a player instance.
     * @param entityId - The ID of the player entity.
     * @param props - The properties for the player.
     * @param pathname - The pathname associated with the player.
     */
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
          pathname
        };
        api.set.playerInstancesMap(Object.assign({}, playerInstancesMap));
      } else {
        playerInstancesMap[entityId].props = props ?? {};
        api.set.playerInstancesMap(Object.assign({}, playerInstancesMap));
      }
    },
    /**
     * Updates the properties of a player instance.
     * @param entityId - The ID of the player entity.
     * @param props - The updated properties for the player.
     */
    updatePlayerProps: (entityId: string, props: VidstackPlayerProps) => {
      const playerInstancesMap = get.playerInstancesMap();
      if (playerInstancesMap[entityId]) {
        playerInstancesMap[entityId].props = props;
        api.set.playerInstancesMap(Object.assign({}, playerInstancesMap));
      }
    },
    /**
     * Pause all other players except for current player
     * @param currentEntityId - The ID of the player entity.
     */
    pauseOtherPlayers: (currentEntityId: string) => {
      const playerInstancesMap = get.playerInstancesMap();
      for (const [entityId, instance] of Object.entries(playerInstancesMap)) {
        if (entityId !== currentEntityId) {
          const player = instance.ref.current;
          if (player?.state?.playing) {
            player.pause();
          }
        }
      }
    },
    /**
     * Resets the player store and clears storage.
     */
    reset: () => {
      set.miniPlayerEntityId(undefined);
      set.playerInstancesMap({});
      playerLocalMediaStorage.reset();
    }
  }));
