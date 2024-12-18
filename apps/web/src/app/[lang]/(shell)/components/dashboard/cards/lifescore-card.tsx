'use client';

import { JournalInlineEditor } from '@/app/[lang]/(shell)/journal/components/journal-inline-editor';
import Stack from '@mui/material/Stack';
import {
  MutableRefObject,
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react';
import { SwiperClass, SwiperRef } from 'swiper/react';
import { Trans } from '@lingui/macro';
import { Box, CardContent, CardHeader, Typography } from '@mui/material';
import { DashboardCardItem } from '@/api/dashboard/types';
import { useGetLifescoreByParentId } from '@/app/[lang]/(shell)/life-scores/api/read';
import { LifescoreType } from '@/app/[lang]/(shell)/life-scores/assessments/constants/labels';
import { Loading } from '@/components/loading';
import { Carousel } from '@/components/carousel';
import { CommentParentType } from '@/__generated__/API';
import { lifescoresStore } from '@/stores/lifescore-store';
import useStableCallback from '@/hooks/use-stable-callback';
import { useLifescoreState } from '@/app/[lang]/(shell)/life-scores/assessments/hooks/use-lifescore-state';
import { AssessmentTopScoreSectionContainer } from '@/app/[lang]/(shell)/life-scores/assessments/components/daily-assessment-top-section-container';
import { LifescoreHistoryCard } from '@/app/[lang]/(shell)/life-scores/components/lifescore-history-card';
import { DashboardCardWrapper } from './card-wrapper';
import { DashboardCardProps } from './types';
import {
  dashboardCardItemCompleted,
  sendBrazeDashboardTaskStartedEvent
} from '../utils/send-braze-dashboard-events';
import { useQueryClient } from '@tanstack/react-query';
import './lifescore-card.scss';

type LifescoreCreateCardProps = {
  lifescoreType: LifescoreType;
  parentId: string;
  onComplete: () => void;
  card: DashboardCardItem;
};

function LifescoreCreateCard({
  lifescoreType,
  parentId,
  onComplete,
  card
}: LifescoreCreateCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef<SwiperRef>(null) as MutableRefObject<SwiperRef>;
  const queryClient = useQueryClient();

  const onStepsComplete = useCallback(
    (nextStep: number) => lifescoresStore.set.assessmentStep(nextStep),
    []
  );

  const {
    scores,
    currentStep,
    onScoreClick,
    scoresNames,
    habits,
    isPending,
    isSuccess,
    handleSubmit
  } = useLifescoreState(lifescoreType, {
    parentId,
    onStepsComplete
  });

  const isLoading = isPending || isSuccess;

  const swiper = swiperRef.current?.swiper;

  useEffect(() => {
    const newIndex = currentStep - 1;
    if (swiper && activeIndex !== newIndex) {
      swiper.slideTo(newIndex, 0);
    }
  }, [currentStep, activeIndex, swiper]);

  const onSlideChange = (swiperClass: SwiperClass) => {
    const newIndex = swiperClass.activeIndex;
    const newStep = newIndex + 1;
    if (newStep === 2) {
      const isComplete = dashboardCardItemCompleted(queryClient, 'LIFESCORE');
      if (!isComplete) {
        sendBrazeDashboardTaskStartedEvent(queryClient, 'LIFESCORE');
      }
    }
    if (newStep !== currentStep) {
      lifescoresStore.set.assessmentStep(newStep);
    }
    setActiveIndex(newIndex);
  };

  const sliderScore = scores[scoresNames[activeIndex]];

  const onJournalCreate = () => {
    onComplete?.();
  };

  const onBeforeJournalCreate = async () => {
    const createdLifescore = await handleSubmit();
    if (!createdLifescore) {
      return false;
    }
    return { parentId: createdLifescore.id };
  };

  return (
    <Carousel
      autoHeight
      allowSlideNext={!!sliderScore}
      swiperRef={swiperRef}
      onSlideChange={onSlideChange}
      navigationSpeed={0}
      slidesPerViewPerBreakpoint={1}
      pagination={{ el: `.swiper-pagination-${card.id}`, type: 'bullets' }}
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
              creatingLifescore={isLoading}
              habit={habit}
              lifescoreType={lifescoreType}
              onScoreClick={onScoreClick}
              scoreName={scoreName}
              StackProps={{ sx: { backgroundColor: 'transparent' } }}
            />
          </Box>
        );
      })}
      {card.customPrompt && (
        <Box
          p={{ xs: 0, sm: 2, md: 4 }}
          sx={{
            '& > *:hover': {
              cursor: 'text !important'
            }
          }}
        >
          <JournalInlineEditor
            isLoading={isLoading}
            parentId={parentId}
            customPrompt={card.customPrompt}
            customPromptImage={card.image}
            onBeforeCreate={onBeforeJournalCreate}
            onCreate={onJournalCreate}
          />
        </Box>
      )}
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

  const title = (
    <Typography variant="h6" fontWeight={600}>
      <Trans id="dashboard.lifescoreTitle">Evening Reflection</Trans>
    </Typography>
  );

  return (
    <DashboardCardWrapper
      parentId={parentId}
      parentType={CommentParentType.ENTITY}
      commentsTitle={<CardHeader title={title} />}
    >
      <Box id="evening-reflection">
        <CardHeader
          className="lifescore-card-header"
          title={title}
          subheader={
            <Trans id="dashboard.lifescoreSubheader">
              Score your day & capture gratitude
            </Trans>
          }
          action={
            <div className={`swiper-pagination swiper-pagination-${card.id}`} />
          }
          sx={{ borderBottom: '1px solid', borderBottomColor: 'divider' }}
        />
        <CardContent>
          {isLoading ? (
            <Box py={8} position="relative">
              <Loading />
            </Box>
          ) : data ? (
            <Stack direction="column" spacing={3}>
              <LifescoreHistoryCard lifescoreType={lifescoreType} />
              <JournalInlineEditor
                parentId={data.id}
                customPrompt={card.customPrompt}
                hideDate={false}
                hideJournalPrompts={false}
                hideJournalCustomPrompt
                disableContentContainerStyles
              />
            </Stack>
          ) : (
            <LifescoreCreateCard
              lifescoreType={lifescoreType}
              parentId={parentId}
              onComplete={onStableComplete}
              card={card}
            />
          )}
        </CardContent>
      </Box>
    </DashboardCardWrapper>
  );
}
