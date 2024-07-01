import { MediaPlayback } from '@/app/[lang]/(shell)/learn/components/media-playback';
import { HomeTimelineItem } from './home-timeline-item';
import { HomeMediaCard, HomeMediaCardProps } from './home-media-card';

export function FeaturedVideo({ entity }: HomeMediaCardProps) {
  return (
    <HomeTimelineItem>
      <HomeMediaCard sharePathname="/featured" entity={entity}>
        <MediaPlayback entity={entity} />
      </HomeMediaCard>
    </HomeTimelineItem>
  );
}
