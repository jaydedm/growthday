import { util } from '@aws-appsync/utils';

const RECOMMENDER_MAP = {
  'TOP_PICKS': 'EntityTopPicks-main'
};

const DEFAULT_NUM_RESULTS = 24;

function getRecommendedQuery(ctx) {
  const { numResults = DEFAULT_NUM_RESULTS, recommenderType } = ctx.arguments || {};
  const recommender = RECOMMENDER_MAP[recommenderType || 'TOP_PICKS'];

  const recommenderArn = `arn:aws:personalize:${ctx.env.REGION}:${ctx.env.ACCOUNT}:recommender/${recommender}`;

  return {
    numResults,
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
