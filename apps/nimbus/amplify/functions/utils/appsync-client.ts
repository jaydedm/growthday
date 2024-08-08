import { generateClient } from 'aws-amplify/api';
import type { Schema } from '../../data/resource';
import { configureAmplify } from './configure-amplify';

const { GRAPHQL_URL = '' } = process.env;

configureAmplify(GRAPHQL_URL);

// Set up appsync client for the lambda
export const appsyncClient = generateClient<Schema>({
  authMode: 'iam'
});
