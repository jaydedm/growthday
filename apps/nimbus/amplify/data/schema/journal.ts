import { a } from '@aws-amplify/backend';

export const journalSchema = {
  JournalType: a.enum([
    'MORNING_MINDSET',
    'EVENING_REVIEW',
    'GROWTH_PROMPT',
    'WEEKLY_REVIEW',
    'MONTHLY_REVIEW',
    'CUSTOM'
  ]),
  JournalImage: a.customType({
    height: a.integer(),
    width: a.integer(),
    s3Key: a.string().required()
  }),
  Journal: a
    .model({
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete'])
        ]),
      images: a.ref('JournalImage').array(),
      datetime: a.datetime().required(),
      journalType: a.ref('JournalType').required(),
      customPrompts: a.string().array(),
      responses: a.string().array(),
      parentId: a.string()
    })
    .secondaryIndexes((index) => [
      index('journalType')
        .sortKeys(['datetime'])
        .name('byType')
        .queryField('listJournalByType'),
      index('owner')
        .sortKeys(['datetime'])
        .name('byOwner')
        .queryField('listJournalByOwner'),
      index('parentId')
        .sortKeys(['datetime'])
        .name('byParentId')
        .queryField('listJournalByParentId')
    ])
    .authorization((allow) => [allow.owner()]),
  searchJournals: a
    .query()
    .arguments({
      query: a.string(),
      journalType: a.string().array(),
      sortFields: a.string().array(),
      sortDirections: a.string().array(),
      from: a.integer(),
      size: a.integer()
    })
    .returns(a.ref('Journal').required().array().required())
    .authorization((allow) => [allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: 'JournalHttpDataSource',
        entry: '../resolvers/search-journals.js'
      })
    )
};
