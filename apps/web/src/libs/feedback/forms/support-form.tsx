import { TextFieldElement } from 'react-hook-form-mui';
import { FeedbackFormProps } from '../types';
import LoadingButton from '@mui/lab/LoadingButton';
import Link from '@mui/material/Link';
import { Trans } from '@lingui/macro';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';

const supportTopics = [
  {
    value: 'General Question',
    label: (
      <Trans id="feedback.support.form.generalQuestion">General Question</Trans>
    )
  },
  {
    value: 'Membership/billing question',
    label: (
      <Trans id="feedback.support.form.membershipQuestion">
        Membership/billing question
      </Trans>
    )
  }
];

export function SupportForm({
  isLoading,
  userbackUtils: { ub }
}: FeedbackFormProps) {
  return (
    <Stack spacing={2} direction="column">
      <div>
        <Typography variant="h4" fontWeight={600}>
          <Trans id="feedback.support.title">Need help?</Trans>
        </Typography>
        <Typography mb={2} variant="body1">
          <Trans id="feedback.support.subTitle">
            Have a question about your account or want to share a success story?
          </Trans>
        </Typography>
      </div>
      <TextFieldElement
        name="supportTopic"
        label={
          <Trans id="feedback.support.form.topicLabel">Select Topic</Trans>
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
          <Trans id="feedback.support.form.topicPlaceholder">
            Please select
          </Trans>
        </MenuItem>
        {supportTopics.map((option) => (
          <MenuItem dense key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextFieldElement>
      <TextFieldElement
        name="title"
        label={<Trans id="feedback.support.form.subjectLabel">Subject</Trans>}
      />
      <TextFieldElement
        name="message"
        multiline
        rows={8}
        label={
          <Trans id="feedback.support.form.messageLabel">
            How can we help you?
          </Trans>
        }
      />
      <Stack justifyContent="space-between" alignItems="center">
        <Typography variant="body2">
          <Trans id="feedback.support.helpText">
            Or email us at:{' '}
            <Link variant="inherit" href="mailto:support@growthday.com">
              support@growthday.com
            </Link>
          </Trans>
        </Typography>
        <LoadingButton
          disabled={!ub}
          loading={isLoading}
          type="submit"
          size="small"
          endIcon={
            <SendOutlinedIcon
              sx={{
                transform: 'rotate(-45deg) translateX(2px)',
                transformOrigin: 'center center',
                fontSize: '18px!important'
              }}
            />
          }
        >
          <Trans id="feedback.support.submit">Send</Trans>
        </LoadingButton>
      </Stack>
    </Stack>
  );
}
