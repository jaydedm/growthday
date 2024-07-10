import { a } from '@aws-amplify/backend';

export const checklistSchema = {
  ItemFrequency: a.enum(['DAILY', 'WEEKLY']),
  DayOfWeek: a.enum([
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
    deleted: a.boolean()
  }),
  Checklist: a
    .model({
      owner: a
        .string()
        .required()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete'])
        ]),
      date: a.date().required(),
      items: a.ref('ItemCompletion').array()
    })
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
      frequency: a.ref('ItemFrequency'),
      date: a.date().required(),
      endDate: a.date(),
      weekday: a.ref('DayOfWeek')
    })
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['date']),
      index('owner').sortKeys(['frequency', 'weekday'])
    ])
    .authorization((allow) => [allow.owner()])
};
