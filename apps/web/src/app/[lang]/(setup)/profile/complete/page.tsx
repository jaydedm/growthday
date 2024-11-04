import { Trans } from '@lingui/macro';
import { ProfileForm } from '../components/profile-form';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default async function Profile() {
  return (
    <>
      <Stack direction="column">
        <Typography variant="h5" fontWeight="600" textAlign="center">
          <Trans id="profile-complete-form.title">
            Complete your profile to enter the app and access your membership
            and bonuses!!
          </Trans>
        </Typography>
      </Stack>
      <ProfileForm />
    </>
  );
}
