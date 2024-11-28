import { useStreamingUserSubscriptions } from '@/api/payments/client';
import { IntervalPayment } from './interval-payment';
import { AspectRatio } from '@/components/aspect-ratio';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { Trans } from '@lingui/macro';
import { Box, Card, CardContent, CardHeader, Stack } from '@mui/material';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';

export function MyPurchases() {
  const formatCurrency = useFormatCurrency();
  const { subscriptions } = useStreamingUserSubscriptions();

  return (
    <Stack direction="column" spacing={2}>
      {subscriptions?.map((subscription) => {
        const isTrial = subscription.status === 'trialing';
        const isCanceled = !!subscription.canceledAt;
        const isExpired = subscription.status === 'canceled';
        const date = isExpired
          ? subscription.endedAt
          : isTrial
            ? subscription.trialEnd
            : subscription.periodEnd;

        return (
          <Card
            variant="outlined"
            key={`${subscription.id}-${subscription.item?.id}`}
          >
            <Stack spacing={0}>
              <Box flexShrink={0} width={200} p={1.5}>
                <AspectRatio>{/* TODO: Image */}</AspectRatio>
              </Box>

              <Stack direction="column" spacing={0} flex={1}>
                <CardHeader
                  title={subscription.item.name}
                  titleTypographyProps={{
                    variant: 'h6',
                    fontWeight: 600
                  }}
                  sx={{ pb: 0.25 }} // TODO: Actions
                />
                <CardContent sx={{ pt: 0.25, '&:last-child': { pb: 0 } }}>
                  <Stack alignItems="center" spacing={4}>
                    <div>
                      <Typography
                        display="block"
                        variant="caption"
                        fontWeight={600}
                      >
                        {isExpired ? (
                          <Trans id="settings.membership-and-billing.expiredOn">
                            Expired On
                          </Trans>
                        ) : isCanceled ? (
                          <Trans id="settings.membership-and-billing.expiresOn">
                            Expires On
                          </Trans>
                        ) : isTrial ? (
                          <Trans id="settings.membership-and-billing.trialEnds">
                            Trial Ends
                          </Trans>
                        ) : (
                          <Trans id="settings.membership-and-billing.nextPaymentDue">
                            Next Payment Due
                          </Trans>
                        )}
                      </Typography>
                      <Typography
                        display="block"
                        variant="caption"
                        fontStyle="italic"
                      >
                        {dayjs.tz(date).format('MMM DD, YYYY')}
                      </Typography>
                    </div>
                    <div>
                      <Typography
                        display="block"
                        variant="caption"
                        fontWeight={600}
                      >
                        <IntervalPayment
                          interval={subscription.item.interval}
                        />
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
                  </Stack>
                </CardContent>
              </Stack>
            </Stack>
          </Card>
        );
      })}
    </Stack>
  );
}
