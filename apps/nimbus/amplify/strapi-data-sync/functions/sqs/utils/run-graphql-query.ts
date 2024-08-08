import type { GraphQLResult } from '@aws-amplify/api-graphql';
import { appsyncClient } from './client';

export async function runGraphqlQuery(
  query: string,
  variables: Record<string, any> = {}
) {
  try {
    console.log(
      'Preparing to run GraphQL query',
      JSON.stringify({ query, variables }, null, 2)
    );

    const { data, errors } = (await appsyncClient.graphql({
      query,
      variables,
      authMode: 'iam'
    })) as GraphQLResult<any>;

    console.log(
      'GraphQL query response received',
      JSON.stringify(data, null, 2)
    );

    if (errors?.length) {
      console.error('GraphQL query errors', JSON.stringify(errors, null, 2));
      throw new Error(errors[0].message);
    }

    return data;
  } catch (error: any) {
    console.error('Error', JSON.stringify(error, null, 2));
    throw error;
  }
}
