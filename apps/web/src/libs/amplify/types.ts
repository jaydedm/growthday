import type { Schema } from '@/schema';
import { generateClient } from 'aws-amplify/data';

export type GraphqlClient = ReturnType<typeof generateClient<Schema>>;
