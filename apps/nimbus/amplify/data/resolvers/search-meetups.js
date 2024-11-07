import { util } from '@aws-appsync/utils';

function getSearchParams(ctx) {
  const {
    query,
    liveState,
    visibility,
    hosting,
    from,
    size,
    sortField,
    sortDirection
  } = ctx.arguments || {};

  const getSearchQuery = (query) => ({
    multi_match: {
      query,
      // Give priority to title on search
      fields: ['title^2', 'agenda']
    }
  });

  let must = query ? [getSearchQuery(query)] : [{ match_all: {} }];
  let filter = [];

  // Apply visibility filter
  if (visibility && visibility.length > 0) {
    filter.push({ terms: { visibility } });
  } else {
    filter.push({ terms: { visibility: ['PUBLIC'] } });
  }

  // Apply liveState filter
  const defaultLiveStates = ['LIVE', 'UPCOMING'];
  const liveStates = liveState && liveState.length > 0 ? liveState : defaultLiveStates;
  const currentTime = util.time.nowISO8601();

  filter.push({
    bool: {
      should: liveStates.map(state => {
        if (state === 'LIVE') {
          return { term: { liveState: 'LIVE' } };
        } else {
          return {
            bool: {
              must: [
                { term: { liveState: state } },
                { range: { startTime: { gte: currentTime } } }
              ]
            }
          };
        }
      })
    }
  });

  if (hosting) {
    filter.push({
      terms: {
        owner: [
          ctx.identity.sub,
          `${ctx.identity.sub}::${ctx.identity.username}`
        ]
      }
    });
  }

  const params = {
    size: size || 10,
    from: from || 0,
    query: {
      bool: {
        must,
        filter
      }
    }
  };

  if (sortField) {
    params.sort = [
      {
        [sortField]: {
          order: sortDirection || 'asc'
        }
      }
    ];
  }

  return params;
}

export function request(ctx) {
  const body = getSearchParams(ctx);

  return {
    method: 'POST',
    resourcePath: '/meetup/_search',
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
    return util.appendError(ctx.result.body, ctx.result.statusCode);
  }
}
