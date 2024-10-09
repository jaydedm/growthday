import { env } from '$amplify/env/get-stripe-transactions';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';

const logger = new Logger({
  serviceName: 'GetStripeTransactionsHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

/**
 * Handler for the GetStripeTransactions query.
 * Retrieves a list of paid invoices for the authenticated user from Stripe.
 *
 * @param event - The AppSync event containing the query details and user identity.
 * @returns An array of StripeTransaction objects representing paid invoices.
 * @throws Error if the user's Stripe customer ID is not found or if there's an issue retrieving the invoices.
 */
export const handler: Schema['getStripeTransactions']['functionHandler'] =
  async (event) => {
    logger.info('GetStripeTransactions handler started');

    try {
      // Validate that the request is authenticated
      assertAuthValidation(event);
      const { username } = event.identity as AppSyncIdentityCognito;

      logger.debug('Fetching user attributes', { username, userPoolId });

      // Retrieve user attributes from Cognito
      const userAttributes = await getUserAttributes({
        userPoolId,
        username
      });

      const { 'custom:stripe_customer_id': stripeCustomerId } = userAttributes;

      if (!stripeCustomerId) {
        logger.error('Stripe customer ID not found');
        throw new Error('STRIPE_CUSTOMER_NOT_FOUND');
      }

      const { limit, nextToken: nextTokenArg } = event.arguments;

      // Initialize Stripe client
      const stripe = await stripeClient();

      // Fetch paid invoices from Stripe
      const invoices = await stripe.invoices.list({
        customer: stripeCustomerId,
        status: 'paid',
        limit: limit || 10,
        ...(nextTokenArg ? { starting_after: nextTokenArg } : {})
      });

      // Map Stripe invoices to StripeTransaction type
      const items: Schema['StripeTransaction']['type'][] = invoices.data.map(
        (invoice) => {
          let lineItemDescription = invoice.lines.data
            .map((item) => (item.amount > 0 ? item.description : ''))
            .filter(Boolean)
            .join(', ');

          if (invoice.lines.data.length && !lineItemDescription) {
            lineItemDescription = invoice.lines.data[0].description ?? '';
          }

          return {
            id: invoice.id,
            amount: invoice.amount_paid,
            tax: invoice.tax ? invoice.tax : 0,
            currency: invoice.currency,
            status: invoice.status ? invoice.status.toString() : '',
            date: new Date(invoice.created * 1000).toISOString(),
            description:
              invoice.description || lineItemDescription || 'No description',
            invoicePdfUrl: invoice.invoice_pdf,
            lineItems: invoice.lines.data.map((item) => ({
              title: item.description || 'No title',
              description: item.description || 'No description',
              periodStart: item.period?.start
                ? new Date(item.period.start * 1000).toISOString()
                : null,
              periodEnd: item.period?.end
                ? new Date(item.period.end * 1000).toISOString()
                : null,
              priceId: item.price?.id || null,
              amount: item.amount,
              tax: item.tax_amounts
                ? item.tax_amounts.reduce((sum, tax) => sum + tax.amount, 0)
                : 0,
              quantity: item.quantity || 1
            }))
          };
        }
      );

      const lastItem = invoices.data[invoices.data.length - 1];
      const nextToken = invoices.has_more && lastItem ? lastItem.id : null;

      return {
        items,
        nextToken
      };
    } catch (error) {
      logger.error('Error in GetStripeTransactions handler', { error });
      throw error;
    }
  };
