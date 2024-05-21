// import { MediaPlayback } from '@/app/[lang]/(shell)/learn/components/media-playback';
import { HomeTimelineItem } from './home-timeline-item';
import {
  HomeMediaCard,
  // HomeMediaCardProps
} from './home-media-card';

export function FeaturedVideo({ entity }: any /* HomeMediaCardProps */) {
  return (
    <HomeTimelineItem>
      <HomeMediaCard entity={entity}>
        {/* <MediaPlayback entity={entity} /> */}
      </HomeMediaCard>
    </HomeTimelineItem>
  );
}
