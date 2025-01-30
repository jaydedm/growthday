import { util } from '@aws-appsync/utils';

const restrictedEntitlements = [
  '06_ULTRA',
  '03_CHPC_NEW',
  '03_CHPC_ACTIVE',
  '03_CHPC_CHARGE',
  '03_CHPC_DECLARATION',
  '03_CHPC_LEADERSHIP'
];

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
 * @param {boolean} [ctx.arguments.enableAutocomplete] - Flag to enable search as you type.
 * @returns {object} The search parameters including query and optional suggestion configuration.
 */
function getSearchParams(ctx) {
  const {
    query,
    pageSize,
    pageStart,
    enableSuggestions,
    enableAutocomplete,
    userEntitlements = []
  } = ctx.arguments || {};

  /**
   * Constructs the OpenSearch query for autocomplete.
   *
   * This function generates a query object to be used with OpenSearch.
   * It performs an autocomplete search on the `title` field.
   *
   * @param {string} query - The search term.
   * @returns {object} The query object to be used with OpenSearch.
   * @see {@link https://opensearch.org/docs/latest/opensearch/query-dsl/full-text/#match_phrase_prefix}
   */
  const getAutocompleteQuery = (query) => ({
    bool: {
      must: {
        match_phrase_prefix: {
          title: query
        }
      },
      filter: getCommonFilters()
    }
  });

  /**
   * Constructs the OpenSearch query for general search.
   *
   * This function generates a query object to be used with OpenSearch.
   * It searches for the query using the `query_string` query and applies various filters.
   *
   * @param {string} query - The search term.
   * @returns {object} The query object to be used with OpenSearch.
   * @see {@link https://opensearch.org/docs/latest/opensearch/query-dsl/full-text/#query_string}
   */
  const getSearchQuery = (query) => ({
    bool: {
      must: {
        query_string: {
          query: `"${query}"`
        }
      },
      filter: getCommonFilters(),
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
   * Constructs the common filters for OpenSearch queries.
   *
   * @returns {object[]} The array of common filters.
   * @see {@link https://opensearch.org/docs/latest/opensearch/query-dsl/term/#terms-query}
   */
  const getCommonFilters = () => [
    {
      terms: {
        entityType: [
          'CHALLENGE',
          'EVENT',
          'COURSE',
          'COURSE_LESSON',
          'REPLAY',
          'GROWTH_REC'
        ]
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
                  term: {
                    liveState: 'LIVE'
                  }
                }
              ]
            }
          },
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
    },
    {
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
    }
  ];

  /**
   * Constructs the OpenSearch suggestion configuration.
   *
   * @param {string} query - The search term.
   * @returns {object} The suggestion object.
   */
  const getSuggest = (query) => ({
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
    query: enableAutocomplete
      ? getAutocompleteQuery(query)
      : getSearchQuery(query),
    ...(enableSuggestions && { suggest: getSuggest(query) })
  };
}

/**
 * Generates the request object for an AWS AppSync OpenSearch request.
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
 * Processes the response from the AWS AppSync OpenSearch request.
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
