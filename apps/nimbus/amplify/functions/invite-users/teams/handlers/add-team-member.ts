import type { Handler } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import { createTeamMember } from './graphql-mutation';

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
  userResult: {
    payload: {
      customUuid: string;
    };
  };
  owner: string;
  teamId: string;
};

export type AddTeamMemberOutput = {
  uuid: string;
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
    owner,
    userResult: {
      payload: { customUuid: uuid }
    },
    teamId
  } = event;

  const input = {
    email,
    firstName: firstName || null,
    lastName: lastName || null,
    owner,
    uuid,
    teamId
  };

  await createTeamMember(input, logger);

  return { uuid, teamId, success: true };
};
