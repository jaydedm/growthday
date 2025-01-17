import type { Handler } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import { createTeamMember, CreateTeamMemberInput } from './graphql-mutations';

// Default log level if not set in environment variables
const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

// Initialize logger with service name for better observability
const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'add-team-member'
});

export type AddTeamMemberInput = {
  user: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
  userResult?: {
    payload: {
      customUuid: string;
      sub: string;
    };
  };
  checkUserResult: {
    payload: {
      userExists: boolean;
      username?: string;
    };
  };
  owner: string;
  teamId: string;
};

export type AddTeamMemberOutput = {
  teamId: string;
  success: boolean;
};

export const handler: Handler<AddTeamMemberInput, AddTeamMemberOutput> = async (
  event,
  context
) => {
  logger.addContext(context);
  const {
    user: { firstName, lastName, email },
    userResult: createUserResult,
    checkUserResult,
    teamId
  } = event;

  const owner =
    createUserResult?.payload.sub ?? checkUserResult.payload.username;
  logger.debug('Adding team member', { owner });

  if (!owner) {
    throw new Error('Owner not found');
  }

  const input: CreateTeamMemberInput = {
    // constructing unique id for team member per team
    id: `${owner}::${teamId}`,
    email,
    firstName: firstName || null,
    lastName: lastName || null,
    owner,
    teamId,
    subscriptionState: 'ACTIVE'
  };

  await createTeamMember(input, logger);

  return { teamId, success: true };
};
