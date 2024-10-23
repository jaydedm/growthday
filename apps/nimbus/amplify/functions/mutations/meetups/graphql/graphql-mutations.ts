import { GraphQLResult } from 'aws-amplify/api';
import { Schema } from '../../../../data/resource';
import { AppsyncMutation } from '../../../types/graphql-types';
import { appsyncClient } from '../../../utils/appsync-client';

type Meetup = Schema['Meetup']['type'];

export type UpdateMeetupInput = {
  input: Schema['Meetup']['updateType'];
  // Allow targeting versions
  condition?: { version?: { eq: number | null | undefined } };
};
export type UpdateMeetupResponse = Pick<Meetup, 'liveState' | 'slugId'>;
export type CreateChatRoomInput = Schema['ChatRoom']['createType'];
export type ChatRoom = Schema['ChatRoom']['type'];

/**
 * GraphQL mutation for updating a meetup. Used to update the live state
 * and the room information when the room goes live. Also used when meetup is ended
 */
export const updateMeetupMutation = /* GraphQL */ `
  mutation UpdateMeetup(
    $input: UpdateMeetupInput!,
    $condition: ModelMeetupConditionInput
  ) {
    updateMeetup(input: $input, condition: $condition) {
      liveState
      slugId
      roomUrl
      rsvpCount
      version
    }
  }
` as AppsyncMutation<UpdateMeetupInput, UpdateMeetupResponse>;

/**
 * @param input - The input containing slugId, virtualLocation (optional), and liveState.
 * @throws - Throws an array of errors if the GraphQL operation fails.
 */
export async function updateMeetup(input: UpdateMeetupInput['input'], condition?: UpdateMeetupInput['condition']) {
  const updateResponse = await appsyncClient.graphql({
    query: updateMeetupMutation,
    variables: { input, condition }
  });

  if (updateResponse.errors?.length) {
    // If errors exist, throw them
    throw updateResponse.errors;
  }
  // If no errors, the function completes successfully
}

export const createChatRoomMutation = /* GraphQL */ `
  mutation createChatRoom($input: CreateChatRoomInput!) {
    createChatRoom(input: $input) {
      id
      entityId
      createdAt
      updatedAt
    }
  }
`;
/**
 * Creates a new chat room using the provided input.
 *
 * @param input - The input containing necessary data to create a chat room.
 * @returns The ChatRoom that was created.
 * @throws Will throw an error if the creation fails.
 */
export async function createChatRoom(
  input: CreateChatRoomInput
): Promise<ChatRoom> {
  try {
    const { data, errors } = (await appsyncClient.graphql({
      query: createChatRoomMutation,
      variables: { input }
    })) as GraphQLResult<any>;

    if (errors?.length) {
      throw new Error('Error creating chat room');
    }

    if (!data) {
      throw new Error('No data returned from createChatRoom mutation');
    }

    return data;
  } catch (error) {
    throw error;
  }
}
