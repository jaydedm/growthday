'use client';

// import { MediaPlayback } from '@/app/[lang]/(shell)/learn/components/media-playback';
import { useLingui } from '@lingui/react';
import { HomeTimelineItem } from './home-timeline-item';
import {
  HomeMediaCard,
  // HomeMediaCardProps
} from './home-media-card';
import classes from './daily-fire.module.scss';

export function DailyFire({ entity }: any /* HomeMediaCardProps */ ) {
  const { i18n } = useLingui();

  return (
    <HomeTimelineItem active>
      <HomeMediaCard entity={entity}>
        {/* <MediaPlayback
          className={classes.player}
          title={i18n.t({ id: 'home.dailyFire', message: 'Daily Fire' })}
          subtitle={entity.title}
          entity={entity}
        /> */}
      </HomeMediaCard>
    </HomeTimelineItem>
  );
}
