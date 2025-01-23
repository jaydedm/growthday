import { MeetupLiveState } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { useAuthStore } from '@/stores/auth-store-provider';
import { createSlug } from '@/utils/create-slug';
import { throwGraphqlError } from '@/utils/throw-graphql-error';
import { useMutation } from '@tanstack/react-query';

/**
 * Hook for creating a new room
 * @returns A mutation function for creating a room
 */
export function useCreateMeetup() {
  const authStore = useAuthStore();
  // Get the GraphQL client instance
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId();
  return useMutation({
    /**
     * Mutation function to create a new room
     * @param input - The input data for creating a room
     * @returns The created room data
     * @throws Will throw an error if the API returns any errors
     */
    mutationFn: async (
      input: Omit<
        Schema['Meetup']['createType'],
        'owner' | 'liveState' | 'slugId'
      >
    ) => {
      const slugId = createSlug(input.title, true);
      if (!slugId) {
        throw new Error('Title slug is empty');
      }
      // Call the API to create a new entity (room)
      const response = await graphqlClient.models.Meetup.create({
        owner,
        liveState: MeetupLiveState.UPCOMING,
        slugId,
        ...input
      });

      // Check if the API returned any errors
      throwGraphqlError(response.errors);

      // Return the created room data
      return response.data;
    }
  });
}
