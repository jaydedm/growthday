'use client';

import { Box, Button, Paper, Typography } from '@mui/material';
import { Trans } from '@lingui/macro';
import Image from 'next/image';
import growthdayLogo from './growthday-logo.svg';
import { PageLayout } from '@/components/layouts/page-layout';

export default function NotFound() {
  return (
    <PageLayout maxWidth="md" sx={{ minHeight: 'calc(100vh - 80px)'}}>
      <Paper sx={{ p: 5 }}>
        <Box
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
        >
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            sx={{
              padding: '42px',
              background: theme => theme.palette.background.default,
              borderRadius: '100%'
            }}
          >
            <Image
              src={growthdayLogo}
              alt="Growthday Logo"
              height="60"
              width="60"
            />
          </Box>
          <Typography
            sx={{
              fontSize: '128px',
              lineHeight: 'normal',
              fontWeight: '700',
              letterSpacing: '-0.5px'
            }}
          >
            404
          </Typography>
          <Typography fontSize="20px" fontWeight="600" lineHeight="26px">
            <Trans id="not-found-template.title">
              Page not found
            </Trans>
          </Typography>
          <Typography fontSize="14px" lineHeight="20px" sx={{ mt: 2 }}>
            <Trans id="not-found-template.description">
              Let&apos;s get you back on the right path.
            </Trans>
          </Typography>
          <Button
            href="/"
            sx={{ mt: 3 }}
          >
            <Trans id="not-found-template.cta">
              Back to Home
            </Trans>
          </Button>
        </Box>
      </Paper>
    </PageLayout>
  );
}
