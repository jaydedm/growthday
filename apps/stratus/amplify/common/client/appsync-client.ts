import { generateClient } from 'aws-amplify/api';
import { configureAmplify } from './configure-amplify';

configureAmplify();

export const appsyncClient = generateClient({ authMode: 'apiKey' });
