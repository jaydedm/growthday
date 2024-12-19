import { AppSyncIdentityCognito } from 'aws-lambda';
import { SFNClient, StartExecutionCommand } from '@aws-sdk/client-sfn';
import { Logger } from '@aws-lambda-powertools/logger';
import { assertAuthValidation } from '../../utils/validations';
import { Schema } from '../../../data/resource';
import { getUserAttributes } from '../../utils/cognito';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';

const sfnClient = new SFNClient();
const logger = new Logger({ serviceName: 'create-gift-subscriptions' });

export type CreateGiftRecipientInput = {
  firstNames: string[];
  lastNames: string[];
  emails: string[];
  stripePriceIds: string[];
  paymentMethodId: string;
  stripeCustomerId: string;
  buyerFirstName: string;
  buyerLastName: string;
};

const userPoolId = getEnvVarBySuffix(process.env, 'USER_POOL_ID');

export const handler: Schema['createGiftSubscriptions']['functionHandler'] =
  async (event, context) => {
    logger.addContext(context);

    assertAuthValidation(event);
    const identity = event.identity as AppSyncIdentityCognito;

    logger.debug("Getting user attributes");

    const userAttributes = await getUserAttributes({
      userPoolId,
      username: identity.username
    });

    const buyerUuid = userAttributes['custom:uuid'];

    const {
      firstNames,
      lastNames,
      emails,
      stripePriceIds,
      paymentMethodId,
      stripeCustomerId,
      buyerFirstName,
      buyerLastName,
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
