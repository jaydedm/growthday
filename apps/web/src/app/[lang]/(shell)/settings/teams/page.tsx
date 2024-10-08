import { getI18nServer } from '@/i18n/server/i18n-server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default async function TeamsPage({ params }: PageProps) {
  // Set up server i18n instance to use translation
  await getI18nServer(params.lang);
  return (
    <Box>
      <Typography data-testid="teams-title" variant="h5" component="h1">
        <Trans id="settings.teams-title">Teams</Trans>
      </Typography>
    </Box>
  );
}
