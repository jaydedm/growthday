import { a } from '@aws-amplify/backend';

export const recommendationSchema = {
  recommendedItem: a.customType({
    itemId: a.string()
  }),
  recommendedResult: a.customType({
    itemList: a.ref('recommendedItem').array()
  }),
  getRecommendations: a
    .query()
    .arguments({
      recommenderType: a.enum([
        'BECAUSE_YOU_WATCHED_X',
        'MORE_LIKE_X',
        'MOST_POPULAR',
        'TRENDING_NOW',
        'TOP_PICKS'
      ]),
      itemId: a.string(),
      numResults: a.integer()
    })
    .returns(a.ref('recommendedResult').required())
    .authorization((allow) => [allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: 'PersonalizeHttpDataSource',
        entry: '../resolvers/get-recommendations.js'
      })
    )
};
