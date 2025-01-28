import { getI18nServer } from '@/i18n/server/i18n-server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import {
  Stack,
  Box,
  Divider,
  Typography
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Link from '@mui/material/Link';

export default async function PrivacyPage({ params }: PageProps) {
  // Set up server i18n instance to use translation
  await getI18nServer(params.lang);
  return (
    <Box>
      <Typography variant="h1" sx={{ fontSize: '1.4rem', fontWeight: 600 }}>
        <Trans id="settings.menu.privacy">Privacy</Trans>
      </Typography>

      <Typography
        variant="body1"
        sx={{ color: 'text.disabled', marginTop: '0.2rem' }}
      >
        <Trans id="settings.privacy.subtitle">
          Learn how your data is used and download it any time.
        </Trans>
      </Typography>

      <Divider sx={{ margin: '1.5rem 0 2.0rem 0', opacity: 0.7 }} />

      <Typography variant="h2" sx={{ fontSize: '1.4rem', fontWeight: 600 }}>
        <Trans id="settings.privacy.protect-section-title">
          How we protect you
        </Trans>
      </Typography>

      <ul
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          wordSpacing: '0.1rem'
        }}
      >
        <li>
          <Typography variant="body1">
            <Trans id="settings.privacy.protect-section-item-1">
              GrowthDay employees can&apos;t read your Journal entries, your
              notes, or your personal scores. This information is protected with
              the highest levels of encryption, and we have stringent security
              processes in place for our personnel.
            </Trans>
          </Typography>
        </li>
        <li>
          <Typography variant="body1">
            <Trans id="settings.privacy.protect-section-item-2">
              No-one in the GrowthDay community, including our coaches, can see
              any of your activity apart from public comments you make.
            </Trans>
          </Typography>
        </li>
        <li>
          <Typography variant="body1">
            <Trans id="settings.privacy.protect-section-item-3">
              You can post comments to coaches and the GrowthDay community under
              any name.
            </Trans>
          </Typography>
        </li>
      </ul>

      <Divider sx={{ margin: '2.0rem 0', opacity: 0.7 }} />
      <Stack spacing="2rem" direction="column">
        <Typography variant="body1" sx={{ marginTop: '4rem' }}>
          <Trans id="settings.privacy.policy">
            For more information, read our{' '}
            <Link
              href="https://growthday.com/privacy"
              style={{ textDecoration: 'none' }}
            >
              Privacy Policy
            </Link>
            .
          </Trans>
        </Typography>
        <Typography variant="body1">
          <Trans id="settings.privacy.support">
            Have additional questions, please contact
            <Link
              href="mailto:support@growthday.com"
              aria-label="contact-support"
              sx={{ ml: 0.5 }}
            >
              support@growthday.com.
            </Link>
          </Trans>
        </Typography>
      </Stack>
    </Box>
  );
}
