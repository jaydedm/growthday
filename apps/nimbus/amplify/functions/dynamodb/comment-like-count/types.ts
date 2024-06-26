import { SelectionSet } from '@aws-amplify/data-schema/runtime';
import { Schema } from '../../../data/resource';

// Comment object fetched from appsync
export type CommentSelectedSet = SelectionSet<
  Schema['Comment']['type'],
  ['id', 'likesCount', 'version']
>;
