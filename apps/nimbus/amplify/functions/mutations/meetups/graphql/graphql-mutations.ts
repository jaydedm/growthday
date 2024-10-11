import { Schema } from '../../../../data/resource';
import { appsyncClient } from '../../../utils/appsync-client';
import { AppsyncMutation } from '../../../types/graphql-types';

type Meetup = Schema['Meetup']['type'];

export type UpdateMeetupInput = { input: Schema['Meetup']['updateType'] };
export type UpdateMeetupResponse = Pick<Meetup, 'liveState' | 'slugId'>;

/**
 * GraphQL mutation for updating a meetup. Used to update the live state
 * and the room information when the room goes live. Also used when meetup is ended
 */
export const updateMeetupMutation = /* GraphQL */ `
  mutation UpdateMeetup(
    $input: UpdateMeetupInput!
  ) {
    updateMeetup(input: $input) {
      liveState
      slugId
      roomUrl
    }
  }
` as AppsyncMutation<UpdateMeetupInput, UpdateMeetupResponse>;

/**
 * @param input - The input containing slugId, virtualLocation (optional), and liveState.
 * @throws - Throws an array of errors if the GraphQL operation fails.
 */
export async function updateMeetup(input: UpdateMeetupInput['input']) {
  const updateResponse = await appsyncClient.graphql({
    query: updateMeetupMutation,
    variables: { input }
  });

  if (updateResponse.errors?.length) {
    // If errors exist, throw them
    throw updateResponse.errors;
  }
  // If no errors, the function completes successfully
}
