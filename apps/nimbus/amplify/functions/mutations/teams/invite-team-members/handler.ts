import { AppSyncIdentityCognito, Handler } from 'aws-lambda';
import { SFNClient, StartExecutionCommand } from '@aws-sdk/client-sfn';
import { Logger } from '@aws-lambda-powertools/logger';
import type { Schema } from '../../../../data/resource';
import { assertAuthValidation } from '../../../utils/validations';

const sfnClient = new SFNClient();
const logger = new Logger({ serviceName: 'invite-team-members' });

export type CreateGiftRecipientInput = {
  firstNames: string[];
  lastNames: string[];
  emails: string[];
  teamId: string;
};

export const handler: Schema['inviteTeamMembers']['functionHandler'] = async (
  event
) => {
  assertAuthValidation(event);
  const identity = event.identity as AppSyncIdentityCognito;

  const { firstNames, lastNames, emails, teamId } = event.arguments;
  const stateMachineArn = process.env.STATE_MACHINE_ARN;

  logger.info('Received event', { event });

  try {
    // Transform input to match GiftSubscriptionWorkflowInput
    const members =
      emails?.map((email, index) => ({
        firstName: firstNames?.[index],
        lastName: lastNames?.[index],
        email: email
      })) ?? [];

    const workflowInput = {
      members,
      owner: identity.username,
      teamId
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
