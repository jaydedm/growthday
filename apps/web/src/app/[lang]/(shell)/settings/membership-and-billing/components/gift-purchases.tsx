'use client';

import { useStreamingUserSubscriptions } from '@/api/payments/client';
import { GiftRecipientsTable } from './gift-recipients-table';
import { useStreamListGiftRecipients } from '../../gift/api/read-client';
import groupBy from 'lodash-es/groupBy';
import keyBy from 'lodash-es/keyBy';
import { useMemo } from 'react';
import { IntervalPayment } from './interval-payment';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { Trans } from '@lingui/macro';
import { Card, CardContent, CardHeader, Stack } from '@mui/material';
import Typography from '@mui/material/Typography';

import {
  StyledAccordion,
  StyledAccordionDetails,
  StyledAccordionSummary
} from './styled-accordion';

export function GiftPurchases() {
  const formatCurrency = useFormatCurrency();
  const {
    active: { gifts: giftSubscriptions }
  } = useStreamingUserSubscriptions();
  const { data: giftRecipients } = useStreamListGiftRecipients();

  const {
    subscriptionsGroupByPriceId,
    recipientsGroupByPriceId,
    subscriptionMapById
  } = useMemo(
    () => ({
      subscriptionMapById: keyBy(giftSubscriptions, 'id'),
      subscriptionsGroupByPriceId: groupBy(
        giftSubscriptions,
        'product.priceId'
      ),
      recipientsGroupByPriceId: groupBy(giftRecipients, 'stripePriceId')
    }),
    [giftSubscriptions, giftRecipients]
  );

  return (
    <Stack direction="column" spacing={2}>
      {Object.values(subscriptionsGroupByPriceId).map(
        ([subscriptionProduct]) => {
          if (!subscriptionProduct.product.priceId) return null;

          const recipients =
            recipientsGroupByPriceId[subscriptionProduct.product.priceId];

          const recipientsCount = recipients.length;

          if (recipientsCount === 0) return null;

          return (
            <Card
              variant="outlined"
              key={`${subscriptionProduct.id}-${subscriptionProduct.item?.id}`}
            >
              <CardHeader
                title={subscriptionProduct.item.name}
                titleTypographyProps={{
                  variant: 'h6',
                  fontWeight: 600
                }}
                sx={{ pb: 0.25 }}
              />
              <CardContent sx={{ pt: 0.25, '&:last-child': { pb: 2 } }}>
                <div>
                  <Typography
                    display="block"
                    variant="caption"
                    fontWeight={600}
                  >
                    <IntervalPayment
                      interval={subscriptionProduct.item.interval}
                    />
                  </Typography>
                  <Typography
                    display="block"
                    variant="caption"
                    fontStyle="italic"
                  >
                    {formatCurrency(
                      subscriptionProduct.item.amount / 100,
                      subscriptionProduct.item.currency
                    )}
                  </Typography>
                </div>
                <StyledAccordion>
                  <StyledAccordionSummary>
                    <Trans id="settings.membership-and-billing.gift-purchases-see-recipients">
                      See Recipients ({recipientsCount})
                    </Trans>
                  </StyledAccordionSummary>
                  <StyledAccordionDetails>
                    <GiftRecipientsTable
                      recipients={recipients}
                      subscriptionsMsp={subscriptionMapById}
                    />
                  </StyledAccordionDetails>
                </StyledAccordion>
              </CardContent>
            </Card>
          );
        }
      )}
    </Stack>
  );
}
