'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ChevronLeft } from '@mui/icons-material';
import Link from '@mui/material/Link';
import { pageTitleStyles } from '../../styles';
import LinearProgress from '@mui/material/LinearProgress';
import { lifescoresStore } from '@/stores/lifescore-store';
import { useLingui } from '@lingui/react';

export function AssessmentHeader({
  HeaderTitle,
  amountOfSteps
}: {
  HeaderTitle: React.ReactNode;
  amountOfSteps: number;
}) {
  const { i18n } = useLingui();
  const assessmentStep = lifescoresStore.use.assessmentStep();

  return (
    <Box
      sx={(theme) => ({
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        [theme.breakpoints.down('md')]: {
          flexDirection: 'column'
        }
      })}
    >
      <Box
        sx={(theme) => ({
          display: 'flex',
          alignItems: 'center'
        })}
      >
        <Link
          href="/life-scores"
          sx={{ color: 'black' }}
          aria-label={i18n.t('life-scores.back-to-lifescores')}
        >
          <ChevronLeft fontSize="large" />
        </Link>
        <Typography variant="h1" sx={pageTitleStyles}>
          {HeaderTitle}
        </Typography>
      </Box>

      <Box
        sx={(theme) => ({
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '1rem',
          width: '50%',
          [theme.breakpoints.down('md')]: {
            width: '100%',
            justifyContent: 'center',
            marginTop: '0.5rem'
          }
        })}
      >
        <LinearProgress
          variant="determinate"
          color="success"
          value={(assessmentStep / amountOfSteps) * 100}
          sx={(theme) => ({
            borderRadius: '16px',
            flex: 0.5,
            [theme.breakpoints.down('md')]: {
              width: '100%'
            }
          })}
        />

        <Box
          sx={{
            backgroundColor: 'background.paper',
            padding: '0.5rem',
            borderRadius: '6px'
          }}
        >
          <Typography
            id="lifescore-assessment-step"
            data-testid="lifescore-assessment-step"
            variant="body2"
            sx={{ color: 'text.secondary' }}
          >
            <Trans id="life-scores.assessments.daily.step">
              {assessmentStep} of {amountOfSteps}
            </Trans>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
