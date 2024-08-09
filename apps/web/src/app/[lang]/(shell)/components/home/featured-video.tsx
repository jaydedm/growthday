import { EntityPlayback } from '@/app/[lang]/(shell)/learn/components/playback/entity-playback';
import { HomeTimelineItem } from './home-timeline-item';
import { HomeEntityCard, HomeEntityCardProps } from './home-entity-card';

export function FeaturedVideo({ entity }: HomeEntityCardProps) {
  return (
    <HomeTimelineItem>
      <HomeEntityCard sharePathname="/featured" entity={entity}>
        <EntityPlayback entity={entity} />
      </HomeEntityCard>
    </HomeTimelineItem>
  );
}
