import { a } from '@aws-amplify/backend';

export const checklistSchema = {
  ItemFrequency: a.enum(['NONE', 'DAILY', 'WEEKLY']),
  DayOfWeek: a.enum([
    'NONE',
    'SUNDAY',
    'MONDAY',
    'TUESDAY',
    'WEDNESDAY',
    'THURSDAY',
    'FRIDAY',
    'SATURDAY'
  ]),
  ItemCompletion: a.customType({
    itemId: a.id(),
    completed: a.boolean(),
    deleted: a.boolean(),
    order: a.integer()
  }),
  Checklist: a
    .model({
      owner: a
        .string()
        .required()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete'])
        ]),
      date: a.string().required(),
      items: a.ref('ItemCompletion').array(),
      started: a.boolean().default(false),
      completed: a.boolean().default(false)
    })
    .disableOperations(['subscriptions', 'list'])
    .identifier(['owner', 'date'])
    .authorization((allow) => [allow.owner()]),
  ChecklistItem: a
    .model({
      owner: a
        .string()
        .required()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete'])
        ]),
      title: a.string().required(),
      frequency: a.ref('ItemFrequency').required(),
      date: a.string().required(),
      endDate: a.string(),
      weekday: a.ref('DayOfWeek').required()
    })
    .disableOperations(['subscriptions', 'list'])
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['date']),
      index('owner').sortKeys(['frequency', 'weekday'])
    ])
    .authorization((allow) => [allow.owner()])
};
