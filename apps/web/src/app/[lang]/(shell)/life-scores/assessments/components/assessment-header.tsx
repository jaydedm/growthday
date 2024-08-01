'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { pageTitleStyles } from '../../styles';
import LinearProgress from '@mui/material/LinearProgress';
import { lifescoresStore } from '@/stores/lifescore-store';
import { IconButton } from '@mui/material';
import { useRouter } from 'next/navigation';

export function AssessmentHeader({
  HeaderTitle,
  amountOfSteps
}: {
  HeaderTitle: React.ReactNode;
  amountOfSteps: number;
}) {
  const router = useRouter();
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
        <IconButton onClick={() => router.push('/life-scores')}>
          <ChevronLeftIcon sx={{ fontSize: '2rem' }} />
        </IconButton>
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
