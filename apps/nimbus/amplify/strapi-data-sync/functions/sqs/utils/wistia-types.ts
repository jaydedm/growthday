export interface MediaAsset {
  type?: string;
  slug?: string;
  display_name?: string;
  details?: any;
  width?: number;
  height?: number;
  ext?: string;
  size?: number;
  bitrate?: number;
  public?: boolean;
  status?: number;
  progress?: number;
  metadata?: any;
  url?: string;
  created_at?: number;
  segment_duration?: number;
  opt_vbitrate?: number;
}

export interface Stats {
  loadCount?: number;
  playCount?: number;
  uniqueLoadCount?: number;
  uniquePlayCount?: number;
  averageEngagement?: number;
}

export interface Media {
  accountId?: number;
  name?: string;
  seoDescription?: string;
  duration?: number;
  assets?: MediaAsset[];
  hashedId: string;
  mediaType?: string;
  stats?: Stats;
}

export interface WistiaResponse {
  media: Media;
}
