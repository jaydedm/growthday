'use client';

import {
  DashboardStreakDates,
  DashboardStreakDatesProps
} from './dashboard-streak-dates';
import { FireIcon } from '@/assets/icons/dashboard/fire-icon';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import DialogContent from '@mui/material/DialogContent';
import Box from '@mui/material/Box';
import { CloseButton } from '@/components/close-button';
import { Trans } from '@lingui/macro';
import Button from '@mui/material/Button';
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined';
import { MouseEvent } from 'react';

export type DashboardStreakModalProps = DialogProps & DashboardStreakDatesProps;

export function DashboardStreakModal({
  date,
  currentStreakCount,
  weekDates,
  streakDates,
  ...dialogProps
}: DashboardStreakModalProps) {
  const handleClose = (event: MouseEvent<HTMLButtonElement>) =>
    dialogProps.onClose?.(event, 'backdropClick');

  return (
    <Dialog maxWidth="sm" fullWidth {...dialogProps}>
      <DialogContent>
        <CloseButton
          onClick={handleClose}
          sx={{ position: 'absolute', top: 8, right: 8 }}
        />
        <Stack
          py={{ xs: 2, md: 4, lg: 6 }}
          direction="column"
          alignItems="center"
          spacing={3}
        >
          <Box position="relative">
            <FireIcon
              sx={{ fontSize: 10, position: 'absolute', top: 0, right: 0 }}
            />
            <FireIcon
              sx={{ fontSize: 16, position: 'absolute', top: 0, left: 0 }}
            />
            <FireIcon sx={{ fontSize: 72 }} />
          </Box>
          <Stack direction="column">
            <Divider />
            <DashboardStreakDates
              date={date}
              currentStreakCount={currentStreakCount}
              weekDates={weekDates}
              streakDates={streakDates}
            />
            <Divider />
          </Stack>
          <Stack textAlign="center" direction="column">
            <Typography variant="h6" fontWeight={600}>
              <Trans id="dashboard.streak-celebration-title">
                You hit a {currentStreakCount} Day Streak!
              </Trans>
            </Typography>
            <Typography>
              <Trans id="dashboard.streak-celebration-subtitle">
                Keep building the momentum
              </Trans>
            </Typography>
          </Stack>
          <Button
            onClick={handleClose}
            size="large"
            fullWidth
            sx={{ maxWidth: 320 }}
          >
            <Trans id="dashboard.streak-celebration-continue">Continue</Trans>
          </Button>
          <Button
            href="/leaderboard/streaks"
            size="large"
            fullWidth
            variant="outlined"
            sx={{ maxWidth: 320 }}
            endIcon={<ChevronRightOutlined />}
          >
            <Trans id="dashboard.streak-celebration-visit-leaderboard">
              View Leaderboard
            </Trans>
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
