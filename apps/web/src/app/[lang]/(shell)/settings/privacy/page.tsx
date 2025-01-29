import { getI18nServer } from '@/i18n/server/i18n-server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import {
  Box,
  Divider,
  Typography
} from '@mui/material';
import Link from '@mui/material/Link';

export default async function PrivacyPage({ params }: PageProps) {
  // Set up server i18n instance to use translation
  await getI18nServer(params.lang);
  return (
    <Box>
      <Typography variant="h1" sx={{ fontSize: '20px', lineHeight: '28px', fontWeight: 700 }}>
        <Trans id="settings.menu.privacy">Privacy</Trans>
      </Typography>

      <Divider sx={{ margin: '1.5rem 0 2.0rem 0', opacity: 0.7 }} />

      <Typography variant="h2" sx={{ fontSize: '20px', lineHeight: '26px', fontWeight: 700 }}>
        <Trans id="settings.privacy.protect-section-title">
          Protecting Your Growth Journey
        </Trans>
      </Typography>

      <Typography variant="body1" sx={{ mt: 2, fontSize: '16px', lineHeight: '24px' }}>
        <Trans id="settings.privacy.protect-section-item-1">
          Your journal entries and your notes, checklists, and personal scores are all private to you, unless you choose to share them. This information is encrypted.  You can also request to have some of your data deleted or exported depending on our current features, just let us know any concerns at
          <Link
            href="mailto:support@growthday.com"
            aria-label="contact-support"
            sx={{ ml: 0.5 }}
          >
            support@growthday.com.
          </Link>
        </Trans>
      </Typography>

      <Typography variant="body1" sx={{ mt: 4, fontSize: '16px', lineHeight: '24px' }}>
        <Trans id="settings.privacy.policy">
          Learn more about our
          <Link
            href="https://growthday.com/privacy"
            sx={{ mx: 0.5, textDecoration: 'none' }}
          >
            privacy policies
          </Link>
          and
          <Link
            href="https://growthday.com/terms"
            sx={{ ml: 0.5, textDecoration: 'none' }}
          >
            terms
          </Link>.
        </Trans>
      </Typography>

    </Box>
  );
}
