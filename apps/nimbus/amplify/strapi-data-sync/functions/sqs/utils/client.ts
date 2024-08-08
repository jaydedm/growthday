// @ts-ignore
import { env } from '$amplify/env/data-sync-sqs';
import { generateClient } from 'aws-amplify/api';
import type { Schema } from '../../../../data/resource';
import { configureAmplify } from '../../../../functions/utils/configure-amplify';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';

const graphqlEndpoint = getEnvVarBySuffix(env, 'DATA_GRAPHQL_ENDPOINT');

configureAmplify(graphqlEndpoint);

export const appsyncClient = generateClient<Schema>({ authMode: 'iam' });
