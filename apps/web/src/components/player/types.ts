import { EntityType } from '@/__generated__/API';

/** Rudderstack analytics playback event names. */
export type PlaybackEventName = 
  "Video Playback Started" |
  "Video Playback Paused" |
  "Video Playback Interrupted" |
  "Video Playback Buffer Started" |
  "Video Playback Buffer Completed" |
  "Video Playback Seek Started" |
  "Video Playback Seek Completed" |
  "Video Playback Resumed" |
  "Video Playback Completed";

/** Rudderstack analytics payload for playback events. */
export type PlaybackEventMeta = {
  content_asset_id: string | string[];
  position: number;
  total_length: number;
  bitrate: number;
  framerate: number;
  video_player: string;
  sound: number;
  full_screen: boolean;
  quality: string;
  method?: string;
  livestream: boolean;
  playback_delay?: number;
  entity_id: string;
  root_entity_id?: string;
  entity_type?: EntityType;
  title?: string;
};

export type SendPlaybackMetricsOptions = {
  entity_id: string;
  root_entity_id?: string;
  entity_type?: EntityType;
  title?: string;
}
