import { Trans } from '@lingui/macro';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function ReferralGuidelines() {
  return (
    <Stack spacing={2} direction="column">
      <Typography color="secondary.main" variant="body2" fontWeight="bold">
        <Trans id="referral.guidelines.title">Guidelines</Trans>
      </Typography>
      <Card>
        <CardContent>
          <Typography variant="body2">
            <Trans id="referral.guidelines.contentDescription">
              By participating in the GrowthDay Referral Program , you agree to
              the following terms outlined in our{' '}
              <Link href="https://www.growthday.com/partners">
                Referral Partner Agreement
              </Link>{' '}
              . For additional information, please visit the{' '}
              <Link href="https://www.growthday.com/referral-faqs">
                GrowthDay Referral Program FAQs
              </Link>
              .
              <br />
              <br />
              All commissions less cancels, free trial cancels, and refunds; all
              commissions subject to the terms of our Referral Program
              Agreement; all annual subscription commissions on first payment
              only. Commissions are for our Pro or Mastery plans. There are no
              commissions on free trials that cancel or fail to lead to a Pro or
              Mastery annual plan payment, or any other offer, product, or
              service offered by GrowthDay.
              <br />
              <br />
              <Typography fontWeight="600" variant="inherit" component="span">
                Please note:
              </Typography>{' '}
              You are paid via PayPal on or around the 15th of each month, so a
              PayPal account is required. If you do not have a PayPal account or
              fail to enter your PayPal email address in your referral program
              dashboard, we cannot pay you and you forfeit all referral rewards.
            </Trans>
          </Typography>
        </CardContent>
      </Card>
    </Stack>
  );
}
