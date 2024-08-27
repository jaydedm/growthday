import { util } from '@aws-appsync/utils';

/**
 * A mapping of recommender types from request input to their corresponding
 * recommender resource names. These recommenders are created on main branch,
 * not sandboxes.
 *
 * @type {Object.<string, string>}
 */
const recommenderMap = {
  BECAUSE_YOU_WATCHED_X: 'EntityBecauseYouWatchedX-main',
  MORE_LIKE_X: 'EntityMoreLikeX-main',
  MOST_POPULAR: 'EntityMostPopular-main',
  TRENDING_NOW: 'EntityTrendingNow-main',
  TOP_PICKS: 'EntityTopPicks-main'
};

/**
 * A set of recommenders that require both user ID and item ID on input.
 */
const recommendersThatRequireItemId = ['BECAUSE_YOU_WATCHED_X', 'MORE_LIKE_X'];

/**
 * A filter that excludes unpublished entities.
 */
const publishedFilterName = 'PublishedFilter-main';

/**
 * AWS Personalize doesn't support pagination. The only parameter is the number
 * of results. For now, we provide 24 recommendations on response.
 *
 * We can implement a "fake" pagination system by mapping it to a recommender
 * request with a higher `num-results`. The request will be sliced on response.
 *
 * @see https://awscli.amazonaws.com/v2/documentation/api/latest/reference/personalize-runtime/get-recommendations.html
 */
const DEFAULT_NUM_RESULTS = 24;

function getRecommendedQuery(ctx) {
  const {
    itemId,
    numResults = DEFAULT_NUM_RESULTS,
    recommenderType
  } = ctx.arguments || {};
  const recommender = recommenderMap[recommenderType || 'TOP_PICKS'];

  // A set of recommenders that require both user ID and item ID on in put
  if (recommendersThatRequireItemId.includes(recommenderType) && !itemId) {
    return {
      error: `Item ID is mandatory for ${recommenderType}`
    };
  }

  const filterArn = `arn:aws:personalize:${ctx.env.REGION}:${ctx.env.ACCOUNT}:filter/${publishedFilterName}`;
  const recommenderArn = `arn:aws:personalize:${ctx.env.REGION}:${ctx.env.ACCOUNT}:recommender/${recommender}`;

  return {
    numResults,
    filterArn,
    recommenderArn,
    userId: ctx.identity.sub
  };
}

/**
 * Generates the request object for an AWS AppSync Personalize request.
 *
 * @param {object} ctx - The context object provided by AWS AppSync.
 * @returns {object} The request object containing method, resourcePath, and parameters.
 */
export function request(ctx) {
  const body = getRecommendedQuery(ctx);

  if (body.error) {
    return util.error(body.error, 'BAD_REQUEST');
  }

  return {
    method: 'POST',
    resourcePath: '/recommendations',
    params: {
      headers: {
        'Content-Type': 'application/json'
      },
      body
    }
  };
}

/**
 * Processes the response from the AWS AppSync Personalize request.
 *
 * @param {object} ctx - The context object provided by AWS AppSync.
 * @returns {object} The processed response or error.
 */
export function response(ctx) {
  if (ctx.error) {
    return util.error(ctx.error.message, ctx.error.type);
  }

  if (ctx.result.statusCode === 200) {
    const body = JSON.parse(ctx.result.body);

    return {
      itemList: body.itemList
    };
  } else {
    return util.appendError(ctx.result.body, 'ctx.result.statusCode');
  }
}
