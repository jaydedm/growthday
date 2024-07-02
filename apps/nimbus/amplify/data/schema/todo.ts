import { a } from "@aws-amplify/backend";

export const todoSchema = {
  TodoFrequency: a.enum([
    'SINGLE',
    'DAILY',
    'WEEKLY',
  ]),
  Todo: a
    .model({
      title: a.string().required(),
      frequency: a.ref('TodoFrequency').required(),
      weekday: a.integer(),
      date: a.datetime().required(),
      owner: a.string(),
      completed: a.boolean().default(false)
    })
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated(),
      allow.owner(),
    ]),
};
