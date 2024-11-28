import Button from '@mui/material/Button';
import { TextFieldElement } from 'react-hook-form-mui';
import { FeedbackFormProps } from '../types';
import LoadingButton from '@mui/lab/LoadingButton';
import { Trans } from '@lingui/macro';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import AttachmentOutlinedIcon from '@mui/icons-material/AttachmentOutlined';
import ScreenshotMonitorOutlinedIcon from '@mui/icons-material/ScreenshotMonitorOutlined';

const bugLocations = [
  {
    value: 'Homepage',
    label: <Trans id="feedback.bug.homepage">Homepage</Trans>
  },
  { value: 'Journal', label: <Trans id="feedback.bug.journal">Journal</Trans> },
  {
    value: 'Life Scores',
    label: <Trans id="feedback.bug.lifeScores">Life Scores</Trans>
  },
  {
    value: 'Checklists',
    label: <Trans id="feedback.bug.checklists">Checklists</Trans>
  },
  { value: 'Learn', label: <Trans id="feedback.bug.learn">Learn</Trans> },
  {
    value: 'Community',
    label: <Trans id="feedback.bug.community">Community</Trans>
  },
  { value: 'Profile', label: <Trans id="feedback.bug.profile">Profile</Trans> },
  { value: 'Notes', label: <Trans id="feedback.bug.notes">Notes</Trans> },
  {
    value: 'Notifications',
    label: <Trans id="feedback.bug.notifications">Notifications</Trans>
  },
  {
    value: 'Other issue',
    label: <Trans id="feedback.bug.otherIssue">Other issue</Trans>
  }
];

export function BugForm({
  isLoading,
  userbackUtils: {
    ub,
    isFileAttached,
    isScreenshotAttached,
    attachFile,
    removeFile,
    captureScreenshot,
    removeScreenshot
  }
}: FeedbackFormProps) {
  return (
    <Stack spacing={2} direction="column">
      <Typography mb={2} variant="h4" fontWeight={600}>
        <Trans id="feedback.bug.title">Report Bug</Trans>
      </Typography>
      <TextFieldElement
        name="bugLocation"
        label={
          <Trans id="feedback.bug.form.locationLabel">Location of issue</Trans>
        }
        select
        InputLabelProps={{ shrink: false }}
        SelectProps={{ displayEmpty: true }}
      >
        <MenuItem
          sx={{ display: 'none', color: 'text.disabled' }}
          disabled
          value=""
        >
          <Trans id="feedback.bug.form.locationPlaceholder">
            Please select
          </Trans>
        </MenuItem>
        {bugLocations.map((option) => (
          <MenuItem dense key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextFieldElement>
      <TextFieldElement
        name="title"
        label={
          <Trans id="feedback.bug.form.titleLabel">
            Give your issue a title
          </Trans>
        }
      />
      <TextFieldElement
        name="message"
        multiline
        rows={8}
        label={
          <Trans id="feedback.bug.form.messageLabel">Describe your issue</Trans>
        }
      />
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="flex-end"
        alignItems={{ xs: 'flex-end', sm: 'center' }}
      >
        <Button
          onClick={() => (isFileAttached ? removeFile() : attachFile())}
          size="small"
          color={isFileAttached ? 'primary' : 'inherit'}
          variant="outlined"
          endIcon={
            <AttachmentOutlinedIcon
              sx={{
                transform: 'rotate(-45deg) translateX(-1px)'
              }}
            />
          }
        >
          {isFileAttached ? (
            <Trans id="feedback.bug.removeFile">Remove File</Trans>
          ) : (
            <Trans id="feedback.bug.attachFile">Attach File</Trans>
          )}
        </Button>
        <Button
          onClick={() =>
            isScreenshotAttached ? removeScreenshot() : captureScreenshot()
          }
          size="small"
          color={isScreenshotAttached ? 'primary' : 'inherit'}
          variant="outlined"
          endIcon={<ScreenshotMonitorOutlinedIcon />}
        >
          {isScreenshotAttached ? (
            <Trans id="feedback.bug.removeScreenshot">Remove Screenshot</Trans>
          ) : (
            <Trans id="feedback.bug.captureScreenshot">
              Capture Screenshot
            </Trans>
          )}
        </Button>
        <LoadingButton
          disabled={!ub}
          loading={isLoading}
          type="submit"
          size="small"
          endIcon={
            <SendOutlinedIcon
              sx={{
                transform: 'rotate(-45deg) translateX(2px)',
                fontSize: '18px!important'
              }}
            />
          }
        >
          <Trans id="feedback.bug.submit">Send</Trans>
        </LoadingButton>
      </Stack>
    </Stack>
  );
}
