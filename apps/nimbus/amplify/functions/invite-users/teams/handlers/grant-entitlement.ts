import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Handler } from 'aws-lambda';
import { fetchProductByPriceId } from '../../../../events/common/client/nimbus-client';
import {
  createUserAndGrantEntitlement,
  grantEntitlement
} from '../../../utils/revenue-cat';
import { listProductByStore } from '../../../payment/graphql/product';
import {
  EnumProductStore,
  EnumProductSubscriptionGroup
} from '../../../../strapi-data-sync/functions/sqs/strapi';
import { coerceArray } from '../../../../utils/coerce-array';

export type GrantEntitlementInput = {
  user: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
  userResult: {
    payload: {
      customUuid: string;
      sub: string | null | undefined;
    };
  };
  teamId: string;
  teamPriceId: string | null | undefined;
};

export type GrantEntitlementOutput = {
  success: boolean;
};

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'grant-entitlement'
});

export const handler: Handler<
  GrantEntitlementInput,
  GrantEntitlementOutput
> = async (event, context) => {
  logger.addContext(context);
  logger.info('Received event', { event });

  const { userResult, teamPriceId, user } = event;

  if (!userResult.payload.customUuid || !teamPriceId) {
    logger.error('Missing customUuid or team price id');
    throw new Error('Missing customUuid or team price id');
  }

  const uuid = userResult.payload.customUuid;

  const products = await listProductByStore(logger, {
    store: EnumProductStore.STRIPE_GROWTHDAYINC,
    priceId: teamPriceId
  });

  const product = products[0];

  if (!product) {
    logger.error('Product not found for price id', { teamPriceId });
    throw new Error(`Product not found for price id ${teamPriceId}`);
  }

  for (const entitlement of product.entitlements) {
    try {
      await createUserAndGrantEntitlement(
        uuid,
        user.email,
        user.firstName + ' ' + user.lastName,
        (entitlement as any).identifier,
        calculateEndTime(product.billingInterval as any)
      );
      logger.info(`Granted entitlement to user ${uuid}`, { entitlement });
    } catch (error) {
      logger.error(`Failed to grant entitlement `, {
        entitlement,
        error
      });
      throw error;
    }
  }

  return { success: true };
};

function calculateEndTime(period: string): number {
  const now = new Date();

  switch (period) {
    case 'MONTH':
      return new Date(now.setMonth(now.getMonth() + 1)).getTime();

    case 'YEAR':
      return new Date(now.setFullYear(now.getFullYear() + 1)).getTime();

    default:
      throw new Error(`Invalid period: ${period}`);
  }
}
