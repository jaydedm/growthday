import { createStore } from 'zustand-x';
import setField from 'lodash/set';
import { DailyCall } from '@daily-co/daily-js';

type MeetupsStoreRecord = {
  token?: string | null | undefined;
  isJoined?: boolean | null | undefined;
  call?: DailyCall | null | undefined;
};

type MeetupsStore = {
  meetups: Record<string, MeetupsStoreRecord>;
};

/**
 * A local state store for meetups.
 */
export const meetupsStore = createStore('challenges')<MeetupsStore>({
  meetups: {}
})
  .extendSelectors((_, get) => ({
    token: (slugId: string) => {
      return get.meetups()[slugId]?.token || null;
    },
    isJoined: (slugId: string) => {
      return get.meetups()[slugId]?.isJoined || null;
    },
    call: (slugId: string) => {
      return get.meetups()[slugId]?.call || null;
    }
  }))
  .extendActions((set) => ({
    setCallToken: (slugId: string, token: string | null | undefined) => {
      set.state((draft) => {
        setField(draft, ['meetups', slugId, 'token'], token);
      });
    },
    setCall: (slugId: string, call: DailyCall | null | undefined) => {
      set.state((draft) => {
        setField(draft, ['meetups', slugId, 'call'], call);
      });
    },
    setJoined: (slugId: string, joined: boolean | null | undefined) => {
      set.state((draft) => {
        setField(draft, ['meetups', slugId, 'isJoined'], joined);
      });
    },
    resetMeetup: (slug: string) => {
      set.state((draft) => {
        if (slug in draft.meetups) {
          const currentValue = draft.meetups[slug];
          if (currentValue.call && !currentValue.call.isDestroyed()) {
            currentValue.call.destroy();
          }
          draft.meetups[slug] = {};
        }
      });
    }
  }));
