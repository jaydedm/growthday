import { a } from "@aws-amplify/backend";

export const taskSchema = {
  TaskFrequency: a.enum([
    'SINGLE',
    'DAILY',
    'WEEKLY',
  ]),
  Task: a
    .model({
      title: a.string().required(),
      frequency: a.ref('TaskFrequency').required(),
      weekday: a.integer(),
      date: a.integer().required(),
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
