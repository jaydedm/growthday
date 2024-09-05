'use client';

import { useGetLifescoreByParentId } from '@/app/[lang]/(shell)/life-scores/api/read';
import { LifescoreType } from '@/app/[lang]/(shell)/life-scores/assessments/constants/labels';
import { Loading } from '@/components/loading';
import { Box, Card, CardHeader, Typography } from '@mui/material';
import { DashboardCardProps } from './types';
import { Trans } from '@lingui/macro';
import { useLifescoreState } from '../../../life-scores/assessments/hooks/use-lifescore-state';
import { Carousel } from '@/components/carousel';
import { MutableRefObject, useEffect, useRef, useState } from 'react';
import { SwiperClass, SwiperRef } from 'swiper/react';
import { lifescoresStore } from '@/stores/lifescore-store';
import { AssessmentTopScoreSectionContainer } from '../../../life-scores/assessments/components/daily-assessment-top-section-container';
import classes from './lifescore-card.module.scss';
import useStableCallback from '@/hooks/use-stable-callback';
import { LifescoreHistoryCard } from '../../../life-scores/components/lifescore-history-card';

type LifescoreCreateCardProps = {
  lifescoreType: LifescoreType;
  parentId: string;
  onComplete: () => void;
};

function LifescoreCreateCard({
  lifescoreType,
  parentId,
  onComplete
}: LifescoreCreateCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef<SwiperRef>(null) as MutableRefObject<SwiperRef>;

  const {
    scores,
    currentStep,
    onScoreClick,
    scoresNames,
    habits,
    isPending,
    isSuccess
  } = useLifescoreState(lifescoreType, { parentId });

  useEffect(() => {
    if (isSuccess) {
      onComplete();
    }
  }, [isSuccess, onComplete]);

  const creatingLifescore = isPending || isSuccess;

  const swiper = swiperRef.current?.swiper;

  useEffect(() => {
    const newIndex = currentStep - 1;
    if (swiper && activeIndex !== newIndex) {
      swiper.slideTo(newIndex);
    }
  }, [currentStep, activeIndex, swiper]);

  const onSlideChange = (swiperClass: SwiperClass) => {
    const newIndex = swiperClass.activeIndex;
    const newStep = newIndex + 1;
    if (newStep !== currentStep) {
      lifescoresStore.set.assessmentStep(newStep);
    }
    setActiveIndex(newIndex);
  };

  const sliderScore = scores[scoresNames[activeIndex]];
  return (
    <Carousel
      allowSlideNext={!!sliderScore}
      swiperRef={swiperRef}
      onSlideChange={onSlideChange}
      slidesPerViewPerBreakpoint={1}
      pagination
      className={classes.carousel}
      ButtonContainerProps={{
        justifyContent: 'space-between',
        sx: {
          px: {
            xs: 0,
            md: 1
          },
          pointerEvents: 'none',
          top: '50%',
          transform: 'translateY(-50%)',
          width: '100%',
          left: 0,
          right: 0,
          '> *': {
            pointerEvents: 'all'
          }
        }
      }}
    >
      {scoresNames.map((scoreName) => {
        const habit = habits[scoreName];
        return (
          <Box key={scoreName} p={{ xs: 0, sm: 2, md: 4 }}>
            <AssessmentTopScoreSectionContainer
              hideIcon
              creatingLifescore={creatingLifescore}
              habit={habit}
              lifescoreType={lifescoreType}
              onScoreClick={onScoreClick}
              scoreName={scoreName}
              StackProps={{ sx: { backgroundColor: 'transparent' } }}
            />
          </Box>
        );
      })}
    </Carousel>
  );
}

export function LifescoreCard({ card, onComplete }: DashboardCardProps) {
  const parentId = `dashboard#${card.date}#${card.id}`;
  const onStableComplete = useStableCallback(onComplete);
  const lifescoreType: LifescoreType =
    card.assessmentType === 'MONTHLY' ? 'monthly' : 'daily';

  const { data, isLoading } = useGetLifescoreByParentId(
    lifescoreType,
    parentId
  );

  return (
    <Card>
      <CardHeader
        title={
          <Typography variant="h6" fontWeight={600}>
            <Trans id="dashboard.lifescoreTitle">
              Score your day & capture gratitude
            </Trans>
          </Typography>
        }
        sx={{ borderBottom: '1px solid', borderBottomColor: 'divider' }}
      />
      {isLoading ? (
        <Box py={8} position="relative">
          <Loading />
        </Box>
      ) : data ? (
        <LifescoreHistoryCard lifescoreType={lifescoreType} />
      ) : (
        <LifescoreCreateCard
          lifescoreType={lifescoreType}
          parentId={parentId}
          onComplete={onStableComplete}
        />
      )}
    </Card>
  );
}
