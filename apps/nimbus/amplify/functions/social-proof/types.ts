import { SelectionSet } from '@aws-amplify/data-schema/runtime';
import { Schema } from '../../data/resource';

// Social proof object fetched from appsync
export type SocialProofSelectedSet = SelectionSet<
  Schema['SocialProof']['type'],
  ['version', 'parentId', 'likesCount', 'commentsCount', 'viewerCount']
>;

export type SocialProofUpdate = Partial<
  Pick<SocialProofSelectedSet, 'likesCount' | 'commentsCount' | 'viewerCount'>
>;
