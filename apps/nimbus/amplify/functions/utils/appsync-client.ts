import { generateClient } from 'aws-amplify/api';
import type { Schema } from '../../data/resource';
import { configureAmplify } from './configure-amplify';

configureAmplify();

export const appsyncClient = generateClient<Schema>({ authMode: 'iam' });
