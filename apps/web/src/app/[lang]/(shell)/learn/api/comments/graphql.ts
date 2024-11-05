import * as APITypes from '@/__generated__/API';
import { GeneratedSubscription } from '@aws-amplify/api-graphql';

/**
 * Custom subscription for comment creation which fetches nested fields
 * Keeping in mind permissions and selection set
 */
export const commentCreateSubscription = /* GraphQL */ `
  subscription CommentCreateSubscription($filter: ModelSubscriptionCommentFilterInput) {
    onCreateComment(filter: $filter) {
      author {
        publicProfileId
        displayName
      }
      content
      createdAt
      id
      parentId
      parentType
      type
      owner
      likesCount
      commentsCount
      threadId
    }
  }
` as GeneratedSubscription<
  Pick<APITypes.OnCreateCommentSubscriptionVariables, 'filter'>,
  APITypes.OnCreateCommentSubscription
>;
