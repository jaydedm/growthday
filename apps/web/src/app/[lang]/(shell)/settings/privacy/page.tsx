import { getI18nServer } from '@/i18n/server/i18n-server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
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

      <Divider sx={{ margin: '1.5rem 0 2.0rem 0', opacity: 0.7 }} />

      <Accordion>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Typography variant="h2" sx={{ fontSize: '1.4rem', fontWeight: 600 }}>
            <Trans id="settings.privacy.download-data-header">
              Download a copy of your data
            </Trans>
          </Typography>{' '}
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body1">
            <Trans id="settings.privacy.download-data-content">
              You can request a copy of your GrowthDay information at any time.
              We&apos;ll prepare your data in a file and email you a
              time-sensitive download link to securely retrieve it.
            </Trans>
          </Typography>
        </AccordionDetails>
        <AccordionActions>
          <Button disabled>
            <Trans id="settings.privacy.download-data-action">
              Download personal data
            </Trans>
          </Button>
        </AccordionActions>
      </Accordion>

      <Accordion
        sx={{
          marginTop: '4rem',
          '&::before': {
            top: '-2rem',
            opacity: 0.7
          }
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel2-content"
          id="panel2-header"
        >
          <Typography variant="h2" sx={{ fontSize: '1.4rem', fontWeight: 600 }}>
            <Trans id="settings.privacy.delete-account-header">
              Delete your account
            </Trans>
          </Typography>{' '}
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body1">
            <Trans id="settings.privacy.delete-account-content-1">
              Are you sure you want to delete your account?
            </Trans>
          </Typography>
          <Typography
            variant="body1"
            sx={{ fontWeight: 700, marginTop: '0.5rem' }}
          >
            <Trans id="settings.privacy.delete-account-content-2">
              We&apos;ll also delete all the information we hold on you. this
              action can&apos;t be undone, and if you rejoin growthday later
              you&apos;ll need to start again.
            </Trans>
          </Typography>
        </AccordionDetails>
        <AccordionActions>
          <Button color="error" disabled>
            <Trans id="settings.privacy.delete-account-action">
              Delete information
            </Trans>
          </Button>
        </AccordionActions>
      </Accordion>

      <Divider sx={{ margin: '2.0rem 0', opacity: 0.7 }} />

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
    </Box>
  );
}
