'use client';

import { EntityPlayback } from '@/app/[lang]/(shell)/learn/components/playback/entity-playback';
import { useLingui } from '@lingui/react';
import { HomeTimelineItem } from './home-timeline-item';
import { HomeEntityCard, HomeEntityCardProps } from './home-entity-card';
import classes from './daily-fire.module.scss';

export function DailyFire({ entity }: HomeEntityCardProps) {
  const { i18n } = useLingui();

  return (
    <HomeTimelineItem active>
      <HomeEntityCard sharePathname="/dailyfire" entity={entity}>
        <EntityPlayback
          className={classes.player}
          title={i18n.t({ id: 'home.dailyFire', message: 'Daily Fire' })}
          subtitle={entity.title}
          entity={entity}
        />
      </HomeEntityCard>
    </HomeTimelineItem>
  );
}
