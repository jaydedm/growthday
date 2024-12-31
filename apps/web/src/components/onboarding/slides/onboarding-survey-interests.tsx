import Button from '@mui/material/Button';
import { surveyInterestList } from '../constants/survey-interests';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { CheckboxButtonGroup, useWatch } from 'react-hook-form-mui';
import { useSwiper } from 'swiper/react';

export type OnboardingSurveyInterestsProps = {
  formId: string;
};

export function OnboardingSurveyInterests({
  formId
}: OnboardingSurveyInterestsProps) {
  const swiper = useSwiper();
  const value = useWatch({ name: 'surveyInterests' });
  const { i18n } = useLingui();

  const options = surveyInterestList.map((interest) => ({
    id: interest.id,
    label: i18n.t(interest.title)
  }));

  const handleInterestChange = (interests: string[]) => {
    analytics.track('Click', {
      element_id: 'survey-interests',
      type: 'CHECKBOX',
      parent_id: 'Onboarding Modal',
      context: {
        selected_interests: interests
      }
    });
  };

  return (
    <Stack direction="column" spacing={3}>
      <Typography textAlign="center" variant="h6">
        <Trans id="onboarding.survey-interest.title">
          Which of the following are you interested in:
        </Trans>
      </Typography>
      <Box display="flex" gap={1} flexWrap="wrap">
        <CheckboxButtonGroup
          options={options}
          name="surveyInterests"
          onChange={handleInterestChange}
        />
      </Box>
      <Button
        size="large"
        id="survey-submit-button"
        type="submit"
        form={formId}
        disabled={!value?.length}
        onClick={() => swiper.slideNext()}
      >
        <Trans id="onboarding.survey-interest.next">NEXT</Trans>
      </Button>
    </Stack>
  );
}
