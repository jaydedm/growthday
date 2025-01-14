import { AppSyncIdentityCognito } from 'aws-lambda';
import { SFNClient, StartExecutionCommand } from '@aws-sdk/client-sfn';
import { Logger } from '@aws-lambda-powertools/logger';
import { getExternalIdentifierQuery } from '../../utils/external-identifiers';
import { assertAuthValidation } from '../../utils/validations';
import { Schema } from '../../../data/resource';
import { getUserAttributes } from '../../utils/cognito';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';

const sfnClient = new SFNClient({ region: process.env.AWS_REGION });
const logger = new Logger({ serviceName: 'create-gift-subscriptions' });

const userPoolId = getEnvVarBySuffix(process.env, 'USER_POOL_ID');

export const handler: Schema['createGiftSubscriptions']['functionHandler'] =
  async (event, context) => {
    logger.addContext(context);

    assertAuthValidation(event);
    const identity = event.identity as AppSyncIdentityCognito;
    const username = identity.username;

    logger.debug('Fetching user attributes', { username });

    const [userAttributes, externalIdentifiers] = await Promise.all([
      getUserAttributes({
        userPoolId,
        username
      }),
      getExternalIdentifierQuery(
        { owner: username, type: { eq: 'STRIPE_GROWTHDAYINC' } },
        logger
      )
    ]);

    const stripeCustomerId = externalIdentifiers?.[0]?.externalIdentifier;

    if (!stripeCustomerId) {
      logger.error('Stripe customer ID not found');
      throw new Error('STRIPE_CUSTOMER_NOT_FOUND');
    }

    // If UUID not found, fallback to username
    // for 3.0 users, customUuid = username
    // for 2.0 users, customUuid will always exists
    const buyerUuid = userAttributes['custom:uuid'] || username;

    if (!buyerUuid) {
      logger.error('UUID ID not found');
      throw new Error('UUID_NOT_FOUND');
    }

    const {
      firstNames,
      lastNames,
      emails,
      stripePriceIds,
      paymentMethodId,
      buyerFirstName,
      buyerLastName
    } = event.arguments;
    const stateMachineArn = process.env.STATE_MACHINE_ARN;

    logger.info('Received event', { event });

    try {
      // Transform input to match GiftSubscriptionWorkflowInput
      const recipients =
        emails?.map((email, index) => ({
          firstName: firstNames?.[index],
          lastName: lastNames?.[index],
          email: email,
          stripePriceId: stripePriceIds?.[index]
        })) ?? [];

      const workflowInput = {
        recipients,
        buyerUsername: identity.username,
        buyerFirstName,
        buyerLastName,
        paymentMethodId,
        stripeCustomerId,
        buyerUuid
      };

      logger.info('Transformed workflow input', { workflowInput });

      const startExecutionCommand = new StartExecutionCommand({
        stateMachineArn,
        input: JSON.stringify(workflowInput)
      });

      const response = await sfnClient.send(startExecutionCommand);

      logger.info('Step Functions execution started', {
        executionArn: response.executionArn
      });

      return {
        executionArn: response.executionArn
      };
    } catch (error) {
      logger.error('Error starting Step Functions execution', { error });
      throw error;
    }
  };
