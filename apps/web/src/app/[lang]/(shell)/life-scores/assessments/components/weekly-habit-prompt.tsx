'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React, { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { ScoreButtonGroup } from '../components/score-button';
import Button from '@mui/material/Button';
import { WeeklyScoreName } from '../constants/score-names';
import { Trans } from '@lingui/macro';
import { lifescoresStore } from '@/stores/lifescore-store';
import { useCreateWeeklyLifescoreMutation } from '../../api/create';

type ScoredSubprompts = Record<string, number>;

export function WeeklyHabitPrompt({
  subPrompts,
  scoreName,
  setCurrentScoreNameIndex,
}: {
  subPrompts: Array<React.ReactNode>;
  scoreName: WeeklyScoreName;
  setCurrentScoreNameIndex: Dispatch<SetStateAction<number>>;
}) {
  const [scoredSubprompts, setScoredSubprompts] = useState<ScoredSubprompts>(
    {}
  );

  const assessmentStep = lifescoresStore.use.assessmentStep();

  const { mutateAsync: createWeeklyLifescore } =
    useCreateWeeklyLifescoreMutation();

  useEffect(() => {
    setScoredSubprompts({});
  }, [assessmentStep]);

  const updateScoredSubprompts = (subPromptIndex: number, scoreValue: number) =>
    setScoredSubprompts((prev) => ({
      ...prev,
      [subPromptIndex]: scoreValue,
    }));

  const readyToClickNext = (scoredSubprompts: ScoredSubprompts) => {
    for (let i = 1; i <= 5; i++) {
      if (!scoredSubprompts[i]) return false;
    }

    return true;
  };

  const handleNextClick = async () => {
    setCurrentScoreNameIndex((prev) => (prev === 5 ? 0 : prev + 1));
    const averageScore = Math.ceil(
      Object.values(scoredSubprompts).reduce((acc, score) => acc + score, 0) / 5
    );
    lifescoresStore.set.updateScore(scoreName, averageScore);

    const previousAssessmentStep = lifescoresStore.get.assessmentStep();

    if (previousAssessmentStep === 6) {
      if (window.analytics) {
        window.analytics.track('Click', {
          element_id: 'weekly-assessment-button',
          type: 'BUTTON',
          lifescoreType: 'weekly',
          description: `Weekly Assessment Completed`,
        });
      }
      await createWeeklyLifescore();
    }

    lifescoresStore.set.assessmentStep(
      previousAssessmentStep === 6 ? 1 : previousAssessmentStep + 1
    );
  };

  return (
    <Box>
      {subPrompts.map((subPrompt, index) => (
        <Box
          key={index + 1}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem',
            backgroundColor: (index + 1) % 2 === 0 ? 'background.default' : '',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              gap: '1rem',
              alignItems: 'center',
            }}
          >
            <Typography
              variant="body2"
              sx={{ fontWeight: 500, color: 'text.disabled' }}
            >
              {index + 1}
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {subPrompt}
            </Typography>
          </Box>

          <ScoreButtonGroup
            onClick={(scoreValue) =>
              updateScoredSubprompts(index + 1, scoreValue)
            }
          />
        </Box>
      ))}

      <Box
        sx={{ display: 'flex', justifyContent: 'flex-end', padding: '1rem' }}
      >
        <Button
          id="weekly-assessment-next-button"
          data-testid="weekly-assessment-next-button"
          disabled={!readyToClickNext(scoredSubprompts)}
          variant="text"
          color="primary"
          onClick={handleNextClick}
        >
          <Trans id="life-scores.assessments.weekly.next-prompt">Next</Trans>
        </Button>
      </Box>
    </Box>
  );
}
