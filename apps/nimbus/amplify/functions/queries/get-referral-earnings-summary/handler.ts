import { env } from '$amplify/env/get-referral-earnings-summary';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import dayjs from 'dayjs';
import type { Schema } from '../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import utc from 'dayjs/plugin/utc';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { getExternalIdentifierQuery } from '../../utils/external-identifiers';
import { firstPromoterAxios } from '../../utils/first-promoter';
import { assertAuthValidation } from '../../utils/validations';

dayjs.extend(customParseFormat);
dayjs.extend(utc);

const logger = new Logger({
  serviceName: 'GetReferralEarningsSummaryHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

/**
 * Converts a formatted amount string to a float.
 *
 * @param amount - The amount string to convert, e.g., "$1,234.56".
 * @returns The converted float amount.
 */
function convertAmountToFloat(amount: string): number {
  logger.debug('Converting amount to float', { amount });
  const cleanedAmount = amount.replaceAll('$', '').replaceAll(',', '');
  return parseFloat(cleanedAmount || '0');
}

const FIRSTPROMOTER_DEFAULT_PAY_DATE = 15;

/**
 * Calculates the next pay day.
 *
 * @returns The next pay day formatted as 'YYYY-MM-DD'.
 */
function calculateNextPayDay(): string {
  logger.debug('Calculating next pay day');
  let nextPayDay = dayjs
    .utc()
    .startOf('d')
    .date(FIRSTPROMOTER_DEFAULT_PAY_DATE);

  if (nextPayDay.isBefore(dayjs.utc().startOf('d'))) {
    nextPayDay = nextPayDay.add(1, 'month');
  }

  const nextPayDayFormatted = nextPayDay.format('YYYY-MM-DD');
  logger.info('Next pay day calculated', { nextPayDay: nextPayDayFormatted });
  return nextPayDayFormatted;
}

/**
 * Processes an array of transaction items, converting them to the desired format.
 *
 * @param items - The array of transaction items to process.
 * @returns The processed transactions.
 */
function processTransactions(items: any[]) {
  logger.debug('Processing transactions', { itemCount: items.length });
  const transactions: Schema['ReferralTransactionDetail']['type'][] = items.map(
    (item) => ({
      customerCount: item.customers_count,
      earnings: convertAmountToFloat(item.promoter_earnings_amount),
      leadsCount: item.referrals_count,
      transactionMonth: dayjs.utc(item.period, 'MMM YYYY').format('YYYY-MM-DD'),
      visitorCount: item.clicks_count
    })
  );

  const lastNonZeroIndex = transactions.findLastIndex(
    (transaction) =>
      transaction.customerCount !== 0 ||
      transaction.earnings !== 0 ||
      transaction.leadsCount !== 0 ||
      transaction.visitorCount !== 0
  );

  if (lastNonZeroIndex === -1) return transactions;

  logger.debug('Filtering out orphan transactions', {
    newItemCount: lastNonZeroIndex + 1
  });

  return transactions.slice(0, lastNonZeroIndex + 1);
}

/**
 * Lambda handler for getting referral earnings summary.
 *
 * @param event - The event object.
 * @returns The referral earnings summary.
 */
export const handler: Schema['getReferralEarningsSummary']['functionHandler'] =
  async (event) => {
    logger.info('GetReferralEarningsSummary handler started');

    try {
      assertAuthValidation(event);
      const { username } = event.identity as AppSyncIdentityCognito;
      const { startDate } = event.arguments;

      const reportStartDate = startDate
        ? dayjs.utc(startDate).format('DD-MM-YYYY')
        : '01-01-2020';

      logger.debug('Fetching user attributes', { username, userPoolId });

      const externalIdentifiers = await getExternalIdentifierQuery(
        {
          owner: username,
          type: { eq: 'FIRST_PROMOTER' }
        },
        logger
      );

      const firstPromoterId = externalIdentifiers?.[0]?.externalIdentifier;

      if (!firstPromoterId) {
        logger.error('First promoter ID not found in user attributes');
        throw new Error('FIRST_PROMOTER_ID_NOT_FOUND');
      }

      const params = {
        promoter_ids: [firstPromoterId],
        selected_fields: [
          'promoter_earnings_amount',
          'revenue_amount',
          'clicks_count',
          'customers_count',
          'referrals_count'
        ],
        start_date: reportStartDate
      };

      logger.debug('Sending request to FirstPromoter API');

      const result: Schema['ReferralEarningsSummary']['type'] = {
        totalCustomerCount: 0,
        totalLeadsCount: 0,
        totalVisitorCount: 0,
        currentMonthEarnings: 0,
        totalEarningsPaid: 0,
        transactions: [],
        nextPayDay: calculateNextPayDay()
      };

      const { data } = await firstPromoterAxios.get('/reports/promoters', {
        params
      });

      const earnings = data[0];

      if (earnings) {
        logger.debug('Processing earnings data');

        result.totalVisitorCount = earnings.clicks_count;
        result.totalLeadsCount = earnings.referrals_count;
        result.totalCustomerCount = earnings.customers_count;
        result.transactions = processTransactions(earnings.items);
        result.currentMonthEarnings = result.transactions[0]?.earnings || 0;

        result.totalEarningsPaid =
          convertAmountToFloat(earnings.promoter_earnings_amount) -
          (dayjs.utc().date() === 15 ? 0 : result.currentMonthEarnings);
      }

      logger.info('Handler completed successfully');
      return result;
    } catch (error) {
      logger.error('Error in GetReferralEarningsSummary handler', { error });
      throw error;
    }
  };
