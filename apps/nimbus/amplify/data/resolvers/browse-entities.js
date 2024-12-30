import { util } from '@aws-appsync/utils';

const restrictedEntitlements = [
  '03_CHPC_NEW',
  '03_CHPC_ACTIVE',
  '03_CHPC_CHARGE',
  '03_CHPC_DECLARATION',
  '03_CHPC_LEADERSHIP'
];

/**
 * Validates whether the given value is a valid non-empty string.
 *
 * @param {any} value - The value to be validated.
 * @returns {boolean} - True if the value is a non-empty string, otherwise false.
 */
function isValidString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Constructs the OpenSearch search parameters based on the provided AppSync context.
 *
 * This function translates user-provided search arguments into the proper format
 * for querying an OpenSearch index. It handles filtering, sorting, pagination, and
 * ensures that the query is constrained by certain defaults (like "visibility: PUBLIC").
 *
 * @param {object} ctx - The context object provided by AWS AppSync, containing search arguments.
 * @returns {object} - The constructed OpenSearch query object, which includes filters, pagination, and sorting.
 */
function getSearchParams(ctx) {
  const {
    entityType,
    liveState,
    tags,
    pageSize = 1,
    pageStart = 0,
    sortField,
    sortDirection = 'desc',
    userEntitlements = []
  } = ctx.arguments || {};

  const filters = [];

  filters.push({
    term: { visibility: 'PUBLIC' }
  });

  if (isValidString(entityType)) {
    filters.push({
      term: { entityType }
    });

    if (entityType === 'EVENT') {
      // For events we filter out any events that happened already or are not live.
      filters.push({
        bool: {
          should: [
            {
              bool: {
                must: [
                  { terms: { entityType: ['EVENT'] } },
                  { term: { liveState: 'LIVE' } }
                ]
              }
            },
            {
              bool: {
                must: [
                  { terms: { entityType: ['EVENT'] } },
                  { range: { startTime: { gt: 'now' } } }
                ]
              }
            },
            {
              bool: {
                must_not: { terms: { entityType: ['EVENT'] } }
              }
            }
          ]
        }
      });
    }
  }

  if (isValidString(liveState)) {
    filters.push({
      term: { liveState }
    });
  }

  if (Array.isArray(tags) && tags.length > 0) {
    filters.push({
      terms: { tags }
    });
  }
  // If we are searching for ULTRA or CHPC content then include those tags
  // Otherwise exclude them.
  if (!tags || !(tags.includes('ultra') || tags.includes('chpc'))) {
    // Exclude 'ultra' and 'chpc' tags if not specifically requested
    filters.push({
      bool: {
        must_not: {
          terms: {
            tags: ['ultra', 'chpc']
          }
        }
      }
    });
  }

  // Even in the CHPC shelf, we only want to show content that the user has entitlements.
  if (restrictedEntitlements.length > 0) {
    filters.push({
      bool: {
        should: [
          // Include documents without restricted entitlements
          {
            bool: {
              must_not: {
                terms: { requiredEntitlements: restrictedEntitlements }
              }
            }
          },
          // Include documents with restricted entitlements only if the user has them
          {
            bool: {
              must: [
                {
                  terms: { requiredEntitlements: restrictedEntitlements }
                },
                {
                  terms: { requiredEntitlements: userEntitlements }
                }
              ]
            }
          }
        ]
      }
    });
  }

  const query = {
    bool: {
      filter: filters
    }
  };

  const sort = [];
  if (isValidString(sortField)) {
    sort.push({
      [sortField]: { order: sortDirection }
    });
  }

  return {
    size: pageSize,
    from: pageStart,
    sort: sort,
    query
  };
}

/**
 * Generates the request object for an AWS AppSync to OpenSearch request.
 *
 * This function builds the necessary HTTP request that AWS AppSync will
 * use to query OpenSearch.
 *
 * @param {object} ctx - The context object provided by AWS AppSync, containing search arguments.
 * @returns {object} The request object containing method, resourcePath, and parameters.
 */
export function request(ctx) {
  const body = getSearchParams(ctx);

  return {
    method: 'POST',
    resourcePath: '/entity/_search',
    params: {
      headers: {
        'Content-Type': 'application/json'
      },
      body
    }
  };
}

/**
 * Transforms the OpenSearch response into a formatted object for AppSync consumption.
 *
 * This function processes the raw OpenSearch response and converts it into
 * a simplified format.It handles the transformation of response data and
 * manages any errors encountered during the query.
 *
 * @param {object} ctx - The context object provided by AWS AppSync, containing the response from OpenSearch.
 * @returns {object} The processed response with search metadata or an error object.
 */
export function response(ctx) {
  if (ctx.error) {
    return util.error(ctx.error.message, ctx.error.type);
  }

  if (ctx.result.statusCode === 200) {
    const body = JSON.parse(ctx.result.body);

    return {
      took: body.took,
      total: body.hits.total.value,
      hits: body.hits.hits
    };
  } else {
    return util.appendError(
      ctx.result.body,
      `ctx.result.statusCode: ${ctx.result.statusCode}`
    );
  }
}
