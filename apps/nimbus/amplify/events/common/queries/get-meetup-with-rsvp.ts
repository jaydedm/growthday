import { AppsyncQuery } from '../../../functions/types/graphql-types';
import { appsyncClient } from '../../../functions/utils/appsync-client';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';

const logger = new Logger({
  serviceName: 'AppSyncClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

export type MeetupWithRsvp = {
  rsvpCount: number;
  rsvps: {
    items: {
      owner: string;
    }[];
  };
  slugId: string;
  title: string;
};

export const getMeetupWithRsvpQuery = /* GraphQL */ `
  query GetMeetup($slugId: ID!) {
    getMeetup(slugId: $slugId) {
      rsvpCount
      rsvps(limit: 1000) {
        items {
          owner
        }
      }
      slugId
      title
    }
  }
` as AppsyncQuery<{ slugId: string }, { getMeetup: MeetupWithRsvp }>;

export async function getMeetup(
  slugId: string
): Promise<MeetupWithRsvp | null> {
  logger.info(`AppSync fetching Meetup by slug ID: ${slugId}`);

  const response = await appsyncClient.graphql({
    query: getMeetupWithRsvpQuery,
    variables: {
      slugId
    }
  });

  if (response.errors?.length) {
    throw response.errors;
  }

  const meetup = response.data?.getMeetup ?? null;

  logger.info(`AppSync fetched Meetup by slug ID: ${slugId}`, {
    meetup: JSON.stringify(meetup, null, 2)
  });

  return meetup;
}
