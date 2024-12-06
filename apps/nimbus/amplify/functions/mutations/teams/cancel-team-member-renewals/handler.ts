import { env } from '$amplify/env/purchase-team';
import { Logger } from '@aws-lambda-powertools/logger';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import { assertAuthValidation } from '../../../utils/validations';
import type { Schema } from '../../../../data/resource';
import {
  updateTeam,
  updateTeamMember
} from '../../../invite-users/teams/handlers/graphql-mutation';
import { getTeam } from '../../../invite-users/teams/handlers/graphql-queries';
import { compact } from '../../../../utils/compact';

const logger = new Logger({
  serviceName: 'CancelTeamMemberRenewal',
  logLevel: env.LOG_LEVEL as LogLevel
});

export const handler: Schema['cancelTeamMemberRenewals']['functionHandler'] =
  async (event) => {
    try {
      logger.info('Handler invoked', { event });
      assertAuthValidation(event);

      const { uuids, teamId } = event.arguments;
      if (!teamId) {
        logger.error('Team ID not found');
        throw new Error('team ID not found');
      }

      const uuidsToInvite = compact(uuids ?? []);
      logger.info('Processing team member renewals', { teamId, uuidsToInvite });

      await Promise.all(
        uuidsToInvite.map((uuid) => {
          logger.debug('Updating team member', { uuid, teamId });
          return updateTeamMember(
            {
              uuid: uuid ?? '',
              subscriptionState: 'CANCELED',
              teamId: teamId ?? ''
            },
            logger
          );
        })
      );

      logger.info('Fetching team details', { teamId });
      const team = await getTeam({ id: teamId ?? '' }, logger);

      const updatedUsedSeats = (team.usedSeats ?? 0) - (uuids?.length ?? 0);
      logger.info('Updating team', { teamId, updatedUsedSeats });
      await updateTeam(
        {
          id: teamId ?? '',
          usedSeats: updatedUsedSeats
        },
        team.version ?? 1,
        logger
      );

      logger.info('Team member renewals canceled successfully', { teamId });
      return team;
    } catch (error) {
      logger.error('Error in cancelTeamMemberRenewals', { error });
      throw error;
    }
  };
