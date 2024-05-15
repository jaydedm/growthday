'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ChevronLeft } from '@mui/icons-material';
import Link from '@mui/material/Link';
import { pageTitleStyles } from '../../styles';
import LinearProgress from '@mui/material/LinearProgress';
import { lifescoresStore } from '@/stores/lifescore-store';

export function AssessmentHeader() {
  const assessmentStep = lifescoresStore.use.assessmentStep();

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Link
          href="/life-scores"
          sx={{ color: 'black' }}
          aria-label="Go back to Lifescores"
        >
          <ChevronLeft fontSize="large" />
        </Link>
        <Typography variant="h1" sx={pageTitleStyles}>
          <Trans id="life-scores.assessments.daily.title">Daily Habits</Trans>
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '1rem',
          width: '50%',
        }}
      >
        <LinearProgress
          variant="determinate"
          color="success"
          value={assessmentStep * 10}
          sx={{
            borderRadius: '16px',
            flex: 0.5,
          }}
        />

        <Box
          sx={{
            backgroundColor: 'background.paper',
            padding: '0.5rem',
            borderRadius: '6px',
          }}
        >
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            <Trans id="life-scores.assessments.daily.step">
              {assessmentStep} of 10
            </Trans>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
