import { CreateMeetupMutationVariables } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation } from '@tanstack/react-query';

/**
 * Hook for creating a new room
 * @returns A mutation function for creating a room
 */
export function useCreateMeetup() {
  // Get the GraphQL client instance
  const graphqlClient = useGraphqlClient();

  return useMutation({
    /**
     * Mutation function to create a new room
     * @param input - The input data for creating a room
     * @returns The created room data
     * @throws Will throw an error if the API returns any errors
     */
    mutationFn: async (input: CreateMeetupMutationVariables) => {
      // Call the API to create a new entity (room)
      const response = await graphqlClient.mutations.createMeetup(input);

      // Check if the API returned any errors
      if (response.errors?.length) {
        throw response.errors;
      }

      // Return the created room data
      return response.data;
    }
  });
}
