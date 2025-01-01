import orderBy from "lodash-es/orderBy";
import { RecentlyPlayedItem } from "../api/recently-played/types";
import { isMediaComplete } from '@/app/[lang]/(shell)/learn/utils/is-media-complete';

export function getLastRecentlyPlayedChild(recentlyPlayed: RecentlyPlayedItem) {
  if (Array.isArray(recentlyPlayed?.children)) {
    const filteredItems = recentlyPlayed.children.filter((child) => !!(child?.playbackPercentage && !isMediaComplete(child.playbackPercentage)));
    return orderBy(filteredItems, 'lastPlayedAt', 'desc').at(0)
  }

  return undefined;
}