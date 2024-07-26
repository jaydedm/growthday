import { util } from '@aws-appsync/utils';

function getSearchParams(ctx) {
  const { query, size, fields, sortDirections, from, sortFields, entityType } =
    ctx.arguments || {};

  const getQuery = () => {
    if (query) {
      return [
        {
          wildcard: {
            responses: {
              value: `*${query}*`,
              case_insensitive: true
            }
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
    if (entityType) {
      filter.push({ terms: { entityType } });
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
    resourcePath: '/note/_search',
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
