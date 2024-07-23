import { util } from '@aws-appsync/utils';

/**
 * Generates the search parameters for an AWS AppSync request based on the
 * context arguments.
 *
 * @param {object} ctx - The context object provided by AWS AppSync.
 * @param {object} ctx.arguments - The arguments passed to the function.
 * @param {string} ctx.arguments.query - The query string for the search.
 * @param {number} [ctx.arguments.pageSize] - The number of search results to return.
 * @param {number} [ctx.arguments.pageStart] - The starting index of search results.
 * @param {boolean} [ctx.arguments.enableSuggestions] - Flag to enable spell check suggestions.
 * @param {boolean} [ctx.arguments.enableAutocomplete] - Flag to enable search as you type..
 * @returns {object} The search parameters including query and optional suggestion configuration.
 */
function getSearchParams(ctx) {
  const { query, pageSize, pageStart, enableSuggestions, enableAutocomplete } =
    ctx.arguments || {};

  /**
   * Constructs the Elasticsearch query.
   *
   * @returns {object} The query object.
   */
  const getAutocompleteQuery = () => ({
    match_phrase_prefix: {
      title: query
    }
  });

  /**
   * Constructs the Elasticsearch query.
   *
   * This function generates a query object to be used with Elasticsearch.
   * It performs the following tasks:
   *
   * 1. Searches for the query the `query_string` query.
   *    @see {@link https://opensearch.org/docs/latest/opensearch/query-dsl/full-text/#query_string}
   * 2. Filters the results to include only documents with entity types we want returned from search.
   *    @see {@link https://opensearch.org/docs/latest/opensearch/query-dsl/term/#terms-query}
   * 3. Ensures that if the entity type is "EVENT", the "startTime" must be in the future.
   *    @see {@link https://opensearch.org/docs/latest/opensearch/query-dsl/term/#range-query}
   * 4. Boosts the score of documents with the entity type "EVENT" to rank them higher in the results
   *    using the `function_score` query.
   *    @see {@link https://opensearch.org/docs/latest/opensearch/query-dsl/function-score/#function_score-query}
   *
   * @returns {object} The query object to be used with Elasticsearch.
   */
  const getSearchQuery = () => ({
    bool: {
      must: {
        query_string: {
          query: query
        }
      },
      filter: [
        {
          terms: {
            entityType: ['EVENT', 'COURSE', 'COURSE_LESSON', 'REPLAY']
          }
        },
        {
          terms: {
            visibility: ['PUBLIC']
          }
        },
        {
          bool: {
            should: [
              {
                bool: {
                  must: [
                    {
                      terms: {
                        entityType: ['EVENT']
                      }
                    },
                    {
                      range: {
                        startTime: {
                          gt: 'now'
                        }
                      }
                    }
                  ]
                }
              },
              {
                bool: {
                  must_not: {
                    terms: {
                      entityType: ['EVENT']
                    }
                  }
                }
              }
            ]
          }
        }
      ],
      should: [
        {
          function_score: {
            query: {
              terms: {
                entityType: ['EVENT']
              }
            },
            boost: 2
          }
        }
      ]
    }
  });

  /**
   * Constructs the Elasticsearch suggestion configuration.
   *
   * @returns {object} The suggestion object.
   */
  const getSuggest = () => ({
    'spell-check': {
      text: query,
      term: {
        field: 'description'
      }
    }
  });

  // Combine query, optional suggestions, and pagination parameters
  return {
    ...(pageSize && { size: pageSize }),
    ...(pageStart && { from: pageStart }),
    query: enableAutocomplete ? getAutocompleteQuery() : getSearchQuery(),
    ...(enableSuggestions && { suggest: getSuggest() })
  };
}

/**
 * Generates the request object for an AWS AppSync Elasticsearch request.
 *
 * @param {object} ctx - The context object provided by AWS AppSync.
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
 * Processes the response from the AWS AppSync Elasticsearch request.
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
    const spellCheckSuggestions = body.suggest?.['spell-check'];
    let suggestionText = null;

    // Extract a suggestion if available
    if (
      spellCheckSuggestions?.length > 0 &&
      spellCheckSuggestions[0].options.length > 0
    ) {
      suggestionText = spellCheckSuggestions[0].options[0].text;
    }

    return {
      took: body.took,
      total: body.hits.total.value,
      hits: body.hits.hits,
      suggest: suggestionText
    };
  } else {
    return util.appendError(ctx.result.body, 'ctx.result.statusCode');
  }
}
