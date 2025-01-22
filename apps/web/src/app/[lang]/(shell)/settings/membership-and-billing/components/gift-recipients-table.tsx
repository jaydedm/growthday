import { StripeSubscription } from '@/api/payments/types';
import { SubscriptionCancellation } from './subscription-cancellation';
import { Trans } from '@lingui/macro';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import keyBy from 'lodash-es/keyBy';
import { useMemo } from 'react';
import { GiftRecipient } from '../../gift/api/query-options';
import { getSubscriptionStatus } from '../utils/subscription';

export type GiftRecipientsTableProps = {
  subscriptions: StripeSubscription[];
  recipients: GiftRecipient[];
};

export function GiftRecipientsTable({
  subscriptions,
  recipients
}: GiftRecipientsTableProps) {
  const subscriptionsMap = useMemo(
    () => keyBy(subscriptions, 'id'),
    [subscriptions]
  );

  return (
    <TableContainer
      sx={{
        maxHeight: 440
      }}
    >
      <Table size="small" stickyHeader>
        <TableHead
          sx={{
            '.MuiTableCell-root': { fontWeight: 500, fontSize: '0.875rem' }
          }}
        >
          <TableRow>
            <TableCell>
              <Trans id="settings.membership-and-billing.giftSubscriptionName">
                Name
              </Trans>
            </TableCell>
            <TableCell>
              <Trans id="settings.membership-and-billing.giftSubscriptionEmail">
                Email
              </Trans>
            </TableCell>
            <TableCell>
              <Trans id="settings.membership-and-billing.giftSubscriptionStatus">
                Status
              </Trans>
            </TableCell>
            <TableCell />
          </TableRow>
        </TableHead>
        <TableBody
          sx={{
            '.MuiTableCell-root': { border: 'none', fontSize: '0.875rem' }
          }}
        >
          {recipients.map((member) => {
            const subscription = member.subscriptionId
              ? subscriptionsMap[member.subscriptionId]
              : undefined;

            const { date, dateLabel } = getSubscriptionStatus(subscription);

            const name = `${member.firstName} ${member.lastName}`;

            return (
              <TableRow key={member.id}>
                <TableCell>{name}</TableCell>
                <TableCell>{member.email}</TableCell>
                <TableCell>
                  <Typography variant="caption">
                    <Typography
                      component="span"
                      variant="inherit"
                      color="text.secondary"
                      fontStyle="italic"
                    >
                      {dateLabel}
                    </Typography>
                    <br />
                    {dayjs.utc(date).tz().format('MMM DD, YYYY')}
                  </Typography>
                </TableCell>
                <TableCell>
                  <SubscriptionCancellation
                    subscription={subscription}
                    userName={name}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
