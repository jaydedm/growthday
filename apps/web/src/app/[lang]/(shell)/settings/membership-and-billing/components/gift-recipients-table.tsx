import { StripeSubscription } from '@/api/payments/types';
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
import { GiftRecipient } from '../../gift/api/query-options';
import { getSubscriptionStatus } from '../utils/subscription';

export type GiftRecipientsTableProps = {
  subscriptionsMsp: Record<string, StripeSubscription>;
  recipients: GiftRecipient[];
};

export function GiftRecipientsTable({
  subscriptionsMsp,
  recipients
}: GiftRecipientsTableProps) {
  return (
    <TableContainer
      sx={{
        maxHeight: 440
      }}
    >
      <Table stickyHeader>
        <TableHead sx={{ '.MuiTableCell-root': { fontWeight: 500 } }}>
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
          </TableRow>
        </TableHead>
        <TableBody sx={{ '.MuiTableCell-root': { border: 'none' } }}>
          {recipients.map((member) => {
            const subscription = member.subscriptionId
              ? subscriptionsMsp[member.subscriptionId]
              : undefined;

            const { date, dateLabel } = getSubscriptionStatus(subscription);

            return (
              <TableRow key={member.id}>
                <TableCell>
                  {member.firstName} {member.lastName}
                </TableCell>
                <TableCell>{member.email}</TableCell>
                <TableCell>
                  <Typography variant="body2">
                    <Typography
                      component="span"
                      variant="inherit"
                      color="text.secondary"
                      fontStyle="italic"
                    >
                      {dateLabel}:
                    </Typography>{' '}
                    {dayjs.tz(date).format('MMM DD, YYYY')}
                  </Typography>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
