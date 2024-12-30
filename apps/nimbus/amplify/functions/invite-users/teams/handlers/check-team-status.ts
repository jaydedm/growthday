import { Handler } from 'aws-lambda';
import { getTeam } from './graphql-queries';
import { TeamMember, updateTeam } from './graphql-mutations';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'check-team-status'
});

export type CheckTeamStatusInput = {
  teamId: string;
  members: TeamMember[];
};

export type CheckTeamStatusOutput = {
  newUsedSeats: number;
  teamPriceId: string | null | undefined;
};

export const handler: Handler<
  CheckTeamStatusInput,
  CheckTeamStatusOutput
> = async (event) => {
  logger.info('checkTeamStatus function started', { event });
  const { teamId, members } = event;
  const membersCount = members.length;

  logger.debug('Fetching team data', { teamId });
  const team = await getTeam({ id: teamId }, logger);
  logger.debug('Team data fetched', { team });

  const availableSeats = (team.totalSeats ?? 0) - (team.usedSeats ?? 0);
  logger.info('Available seats calculated', {
    availableSeats,
    totalSeats: team.totalSeats,
    usedSeats: team.usedSeats
  });

  if (availableSeats < membersCount) {
    logger.error('Not enough seats available', {
      availableSeats,
      membersCount
    });
    throw new Error(`Not enough seats available in team `);
  }

  if (team.invitationState === 'PENDING') {
    logger.warn('Previous invites are being processed', { teamId });
    throw new Error(`Previous invites are being processed`);
  }

  if (team.subscriptionState === 'CANCELED') {
    logger.error('Team subscription is canceled', { teamId });
    throw new Error(`Team subscription is canceled`);
  }

  logger.info('Updating team invitation state to PENDING', { teamId });
  // Mark invitation state as pending - start invitation process
  await updateTeam(
    {
      id: teamId,
      version: (team.version ?? 0) + 1,
      invitationState: 'PENDING'
    },
    team.version ?? 1,
    logger
  );
  logger.debug('Team invitation state updated successfully');

  const newUsedSeats = (team.usedSeats ?? 0) + membersCount;
  logger.info('checkTeamStatus function completed', { newUsedSeats });
  return {
    newUsedSeats,
    teamPriceId: team.stripePriceId
  };
};
