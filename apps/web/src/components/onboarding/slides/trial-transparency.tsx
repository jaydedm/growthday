import { StripeSubscription } from '@/api/payments/types';
import Timeline from '@mui/lab/Timeline';
import {
  StyledTimelineItem,
  StyledTimelineConnector,
  StyledTimelineContent,
  StyledTimelineDot,
  StyledTimelineSeparator
} from '../components/styled-timeline';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { Trans } from '@lingui/macro';
import { Button } from '@mui/material';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useSwiper } from 'swiper/react';

import LockIcon from '@mui/icons-material/LockOutlined';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import StarOutlineOutlinedIcon from '@mui/icons-material/StarOutlineOutlined';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';

export type TrialTransparencyProps = {
  subscription: StripeSubscription;
};

export function TrialTransparency({ subscription }: TrialTransparencyProps) {
  const swiper = useSwiper();
  const formatCurrency = useFormatCurrency();
  const trialDays = dayjs
    .utc(subscription.trialEnd)
    .tz()
    .diff(dayjs.utc(subscription.trialStart).tz(), 'days');

  const trialDaysLeft = dayjs
    .utc(subscription.trialEnd)
    .tz()
    .startOf('day')
    .diff(dayjs.tz().startOf('day'), 'days');

  const trialReminderDaysLeft = trialDaysLeft - 1;

  const formattedTrialEndDate = dayjs
    .tz(subscription.trialEnd)
    .format('MMM Do');

  if (trialDaysLeft <= 0) {
    swiper.slideNext();
    return null;
  }

  const handleClick = () => {
    analytics.track('Click', {
      element_id: `trail-transparency-continue`,
      type: 'BUTTON',
      parent_id: 'Onboarding Modal',
      context: {
        trial_days: trialDays,
        subscription_id: subscription.id,
        trial_start: subscription.trialStart,
        trial_end: subscription.trialEnd,
        product_name: subscription.product.name,
        product_price_id: subscription.product.priceId,
        product_description: subscription.product.description,
        product_namespace: subscription.product.productNamespace
      }
    });
    swiper.slideNext();
  };
  const formattedSubscriptionAmount = formatCurrency(
    subscription.item.amount / 100,
    subscription.item.currency
  );
  const subscriptionInterval = subscription.item.interval;

  return (
    <Stack direction="column" spacing={2}>
      <Typography gutterBottom textAlign="center" variant="h5" fontWeight={600}>
        <Trans id="onboarding.trial-transparency.title">
          Your {trialDays} Day Trial has started
        </Trans>
      </Typography>
      <Typography textAlign="center" fontWeight={600} variant="h6">
        <Trans id="onboarding.trial-transparency.subtitle">
          First {trialDays} days free, then {formattedSubscriptionAmount}/
          {subscriptionInterval}
        </Trans>
      </Typography>
      <Timeline>
        <StyledTimelineItem>
          <StyledTimelineSeparator>
            <StyledTimelineDot>
              <LockIcon />
            </StyledTimelineDot>
            <StyledTimelineConnector />
          </StyledTimelineSeparator>
          <StyledTimelineContent>
            <Typography variant="h6" fontWeight={600} component="span">
              <Trans id="onboarding.trial-transparency.step1.title">
                Today
              </Trans>
            </Typography>
            <Typography>
              <Trans id="onboarding.trial-transparency.step1.description">
                Unlock our full suite of tools, Brendon AI, LIVE coaching, and
                on-demand courses.
              </Trans>
            </Typography>
          </StyledTimelineContent>
        </StyledTimelineItem>
        <StyledTimelineItem>
          <StyledTimelineSeparator>
            <StyledTimelineDot>
              <NotificationsOutlinedIcon />
            </StyledTimelineDot>
            <StyledTimelineConnector />
          </StyledTimelineSeparator>
          <StyledTimelineContent>
            <Typography variant="h6" fontWeight={600} component="span">
              <Trans id="onboarding.trial-transparency.step2.title">
                In {trialReminderDaysLeft} days
              </Trans>
            </Typography>
            <Typography>
              <Trans id="onboarding.trial-transparency.step2.description">
                We&apos;ll send you a reminder that your trial is ending soon.
              </Trans>
            </Typography>
          </StyledTimelineContent>
        </StyledTimelineItem>
        <StyledTimelineItem>
          <StyledTimelineSeparator>
            <StyledTimelineDot>
              <StarOutlineOutlinedIcon />
            </StyledTimelineDot>
            <StyledTimelineConnector />
            <ExpandMoreOutlinedIcon className="arrow-down-icon" />
          </StyledTimelineSeparator>
          <StyledTimelineContent>
            <Typography variant="h6" fontWeight={600} component="span">
              <Trans id="onboarding.trial-transparency.step3.title">
                In {trialDaysLeft} days
              </Trans>
            </Typography>
            <Typography>
              <Trans id="onboarding.trial-transparency.step3.description">
                You&apos;ll be charged on {formattedTrialEndDate},{' '}
                <strong>cancel anytime</strong> before.
              </Trans>
            </Typography>
          </StyledTimelineContent>
        </StyledTimelineItem>
      </Timeline>
      <Button size="large" onClick={handleClick}>
        <Trans id="onboarding.trial-transparency.continue-button">
          Continue
        </Trans>
      </Button>
    </Stack>
  );
}
