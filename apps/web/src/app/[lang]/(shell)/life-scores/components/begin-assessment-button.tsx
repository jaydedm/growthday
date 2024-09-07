'use client';

import { Trans } from '@lingui/macro';
import Button from '@mui/material/Button';
import { LifescoreType } from '../assessments/constants/labels';

export type BeginAssessmentProps = {
  lifescoreType: LifescoreType;
};

export function BeginAssessmentButton({ lifescoreType }: BeginAssessmentProps) {
  const trackBeginAssessmentVisit = () => {
    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        element_id: 'begin-assessment-button',
        type: 'BUTTON'
      });
    }
  };

  return (
    <Button
      id="begin-assessment-button"
      href={`/life-scores/assessments/${lifescoreType}`}
      onClick={trackBeginAssessmentVisit}
    >
      <Trans id="life-scores.card.cta.button">Take Assessment</Trans>
    </Button>
  );
}
