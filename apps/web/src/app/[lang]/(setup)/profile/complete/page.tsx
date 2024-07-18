import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { Trans } from '@lingui/macro';
import { ProfileForm } from '../components/profile-form';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default async function Profile() {
  const user = await getCurrentUserServer();
  return (
    <>
      <Stack direction="column">
        <Typography textAlign="center">
          <Trans id="setup.step-3-title">Step 3</Trans>
        </Typography>
        <Typography variant="h5" fontWeight="600" textAlign="center">
          <Trans id="setup.step-3-subtitle">
            Now complete your profile to enter the app and access your
            membership and bonuses!!
          </Trans>
        </Typography>
      </Stack>
      <ProfileForm user={user} />
    </>
  );
}
