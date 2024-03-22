import { Trans } from '@lingui/macro';
import { PlanCard } from './components/plan-card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default async function Plan() {
  return (
    <>
      <Stack direction="column">
        <Typography textAlign="center">
          <Trans id="setup.step-2-title">Step 2</Trans>
        </Typography>
        <Typography variant="h5" fontWeight="600" textAlign="center">
          <Trans id="setup.step-2-subtitle">
            Join the world&apos;s #1 membership for personal growth and success!
          </Trans>
        </Typography>
      </Stack>
      <PlanCard />
    </>
  );
}
