import { Handler } from 'aws-lambda';
import { getTeam } from './graphql-queries';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { updateTeam } from './graphql-mutations';
import type { AddTeamMemberOutput } from './add-team-member';

// Default log level if not set in environment variables
const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

// Initialize logger with service name for better observability
const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'update-team-seats'
});

export type UpdateTeamSeatsInput = {
  mapResults: { addTeamMemberResult?: { payload?: AddTeamMemberOutput } }[];
  teamId: string;
};

export const handler: Handler<UpdateTeamSeatsInput> = async (event) => {
  const { teamId, mapResults } = event;
  const successfulAdditions = mapResults.filter(
    (result) => result.addTeamMemberResult?.payload?.success === true
  ).length;

  logger.debug('Added seats', { successfulAdditions });

  const team = await getTeam({ id: teamId }, logger);

  await updateTeam(
    {
      id: teamId,
      invitationState: 'PROCESSED',
      usedSeats: (team.usedSeats ?? 0) + successfulAdditions,
      version: (team.version ?? 0) + 1
    },
    team.version ?? 1,
    logger
  );

  return {
    success: true
  };
};
