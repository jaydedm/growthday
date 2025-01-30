import type { GraphQLResult } from '@aws-amplify/api-graphql';
import { GraphQLAuthMode } from '@aws-amplify/core/internals/utils';
import { appsyncClient } from '../../../../functions/utils/appsync-client';
import { Logger } from '@aws-lambda-powertools/logger';

export async function runGraphqlQuery(
  query: string,
  logger: Logger,
  variables: Record<string, any> = {},
  authMode: GraphQLAuthMode = 'iam'
) {
  try {
    logger.debug(
      'Preparing to run GraphQL query',
      JSON.stringify({ query, variables }, null, 2)
    );

    const apiKey = process.env.APPSYNC_API_KEY ?? '';

    const { data, errors } = (await appsyncClient.graphql({
      query,
      variables,
      authMode,
      apiKey
    })) as GraphQLResult<any>;

    logger.debug(
      'GraphQL query response received',
      JSON.stringify(data, null, 2)
    );

    if (errors?.length) {
      logger.error('GraphQL query errors', JSON.stringify(errors, null, 2));
      throw new Error(errors[0].message);
    }

    return data;
  } catch (error: any) {
    logger.error('Error', JSON.stringify(error, null, 2));
    throw error;
  }
}
