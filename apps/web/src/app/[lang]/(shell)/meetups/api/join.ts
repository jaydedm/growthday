import { JoinMeetupMutationVariables } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { throwGraphqlError } from '@/utils/throw-graphql-error';
import { useMutation } from '@tanstack/react-query';

/**
 * Hook for joining a meetup
 */
export function useJoinMeetup() {
  const graphql = useGraphqlClient();

  return useMutation({
    /**
     * Mutation function to join a meetup
     * @param input - Input variables for the joinMeetup mutation
     * @returns an optional join token
     */
    async mutationFn(input: JoinMeetupMutationVariables) {
      const response = await graphql.mutations.joinMeetup(input);
      throwGraphqlError(response.errors);
      return response.data;
    }
  });
}
