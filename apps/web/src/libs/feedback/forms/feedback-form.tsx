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

const feedbackTypes = [
  {
    value: 'Feature suggestion',
    label: (
      <Trans id="feedback.feedback.form.featureSuggestion">
        Feature suggestion
      </Trans>
    )
  },
  {
    value: 'General feedback',
    label: (
      <Trans id="feedback.feedback.form.generalFeedback">
        General feedback
      </Trans>
    )
  }
];

export function FeedbackForm({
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
        <Trans id="feedback.feedback.title">Thanks for the feedback</Trans>
      </Typography>
      <TextFieldElement
        name="feedbackType"
        label={
          <Trans id="feedback.feedback.form.typeLabel">Type of feedback</Trans>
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
          <Trans id="feedback.feedback.form.typePlaceholder">
            Please select
          </Trans>
        </MenuItem>
        {feedbackTypes.map((option) => (
          <MenuItem dense key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextFieldElement>
      <TextFieldElement
        name="title"
        label={
          <Trans id="feedback.feedback.form.titleLabel">
            Give your feedback a title
          </Trans>
        }
      />
      <TextFieldElement
        name="message"
        multiline
        rows={8}
        label={
          <Trans id="feedback.feedback.form.messageLabel">
            Why is this feature important to you?
          </Trans>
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
            <Trans id="feedback.feedback.removeFile">Remove File</Trans>
          ) : (
            <Trans id="feedback.feedback.attachFile">Attach File</Trans>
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
            <Trans id="feedback.feedback.removeScreenshot">
              Remove Screenshot
            </Trans>
          ) : (
            <Trans id="feedback.feedback.captureScreenshot">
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
          <Trans id="feedback.feedback.submit">Send</Trans>
        </LoadingButton>
      </Stack>
    </Stack>
  );
}
