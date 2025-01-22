import { useStreamingUserSubscriptions } from '@/api/payments/client';
import Box from '@mui/material/Box';
import { SubscriptionCancellation } from './subscription-cancellation';
import { getSubscriptionStatus } from '../utils/subscription';
import { IntervalPayment } from './interval-payment';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { Card, CardContent, CardHeader, Stack } from '@mui/material';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { Trans } from '@lingui/macro';

export function MyPurchases() {
  const formatCurrency = useFormatCurrency();
  const { active } = useStreamingUserSubscriptions();

  const subscriptions = [
    ...active.memberships,
    ...active.teams,
    ...active.others
  ];

  return (
    <Stack direction="column" spacing={2}>
      {subscriptions.map((subscription) => {
        const { date, dateLabel } = getSubscriptionStatus(subscription);
        const isCurrentMembership =
          active.memberships.length > 0 &&
          active.memberships.find(
            (membership) => membership.id === subscription.id
          );

        return (
          <Card
            variant="outlined"
            key={`${subscription.id}-${subscription.item?.id}`}
          >
            <CardHeader
              title={subscription.item.name}
              titleTypographyProps={{
                variant: 'h6',
                fontWeight: 600
              }}
              sx={{ pb: 0.25 }} // TODO: Actions
            />
            <CardContent sx={{ pt: 0.25, '&:last-child': { pb: 2 } }}>
              <Stack alignItems="center" spacing={4}>
                <div>
                  <Typography
                    display="block"
                    variant="caption"
                    fontWeight={600}
                  >
                    {dateLabel}
                  </Typography>
                  <Typography
                    display="block"
                    variant="caption"
                    fontStyle="italic"
                  >
                    {dayjs.utc(date).tz().format('MMM DD, YYYY')}
                  </Typography>
                </div>
                <div>
                  <Typography
                    display="block"
                    variant="caption"
                    fontWeight={600}
                  >
                    <IntervalPayment interval={subscription.item.interval} />
                  </Typography>
                  <Typography
                    display="block"
                    variant="caption"
                    fontStyle="italic"
                  >
                    {formatCurrency(
                      subscription.item.amount / 100,
                      subscription.item.currency
                    )}
                  </Typography>
                </div>
                {subscription.item.quantity > 1 && (
                  <div>
                    <Typography
                      display="block"
                      variant="caption"
                      fontWeight={600}
                    >
                      <Trans id="settings.membership-and-billing.quantity">
                        Quantity
                      </Trans>
                    </Typography>
                    <Typography
                      display="block"
                      variant="caption"
                      fontStyle="italic"
                    >
                      {subscription.item.quantity}
                    </Typography>
                  </div>
                )}
                {!isCurrentMembership && (
                  <>
                    <Box flex={1} />
                    <div>
                      <SubscriptionCancellation subscription={subscription} />
                    </div>
                  </>
                )}
              </Stack>
            </CardContent>
          </Card>
        );
      })}
    </Stack>
  );
}
