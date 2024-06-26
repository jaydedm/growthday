import type { Backend } from '../../backend';
import { createSocialProofStreamingResources } from './social-proof/create-social-proof-streaming-resources';
import { createCommentLikesCountStreamingResource } from './comment-like-count/create-comment-likes-count-streaming-resource';

/**
 * Function to create and attach lambdas related to different dynamodb streaming use cases
 * @param backend - Backend stack
 */
export function createDynamodbStreamingResources(backend: Backend) {
  createSocialProofStreamingResources(backend);
  createCommentLikesCountStreamingResource(backend);
}
