import { util } from '@aws-appsync/utils';

/**
 * Converts a space-separated string query into a wildcard query suitable for
 * search engines that support wildcard operators. Each term in the input query
 * is appended with an asterisk (*) and all terms are joined with "OR".
 *
 * @param {string} query - The input search query as a space-separated string.
 * @returns {string} The converted wildcard query string.
 *
 * @example
 * // returns '(term1* OR term2* OR term3*)'
 * convertToWildcardQuery('term1 term2 term3');
 */
function convertToWildcardQuery(query) {
  const wildcardQuery = query
    .split(' ')
    .map((term) => `${term}*`)
    .join(' OR ');

  return `(${wildcardQuery})`;
}

function getSearchParams(ctx) {
  const { query, size, sortDirections, from, sortFields, journalType } =
    ctx.arguments || {};

  /**
   * Constructs the OpenSearch query for general search.
   *
   * This function generates a query object to be used with OpenSearch.
   * It searches for the query using the `query_string` query.
   *
   * @returns {object} The query object to be used with OpenSearch.
   * @see {@link https://opensearch.org/docs/latest/opensearch/query-dsl/full-text/#query_string}
   */
  const getQuery = () => {
    if (query) {
      return [
        {
          query_string: {
            // reference: https://opensearch.org/docs/latest/query-dsl/full-text/query-string/#field-names
            query: `responses: ${convertToWildcardQuery(query)}`
          }
        }
      ];
    }
    return [{ match_all: {} }];
  };

  const getFilter = () => {
    const filter = [];
    filter.push({
      terms: {
        owner: [
          ctx.identity.sub,
          `${ctx.identity.sub}::${ctx.identity.username}`
        ]
      }
    });
    if (journalType) {
      filter.push({ terms: { journalType } });
    }
    return filter;
  };

  return {
    ...(size ? { size } : {}),
    ...(from ? { from } : {}),
    query: {
      bool: {
        must: getQuery(),
        filter: getFilter()
      }
    },
    ...(sortFields?.length
      ? {
          sort: sortFields.map((sortField, index) => ({
            [sortField]: {
              order: sortDirections?.[index] || 'ASC'
            }
          }))
        }
      : {})
  };
}

export function request(ctx) {
  if (!ctx.identity || !ctx.identity.sub || !ctx.identity.username) {
    return util.unauthorized();
  }
  const body = getSearchParams(ctx);

  return {
    method: 'POST',
    resourcePath: '/journal/_search',
    params: {
      headers: {
        'Content-Type': 'application/json'
      },
      body
    }
  };
}

export function response(ctx) {
  if (ctx.error) {
    return util.error(ctx.error.message, ctx.error.type);
  }
  if (ctx.result.statusCode === 200) {
    const body = JSON.parse(ctx.result.body);
    return body.hits.hits.map((hit) => hit._source);
  } else {
    return util.appendError(ctx.result.body, 'ctx.result.statusCode');
  }
}
