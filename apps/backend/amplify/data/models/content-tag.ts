import { a } from "@aws-amplify/backend";

export const ContentTagModel = a
  .model({
    name: a.string().required(),
    dailyFires: a.manyToMany('DailyFire', { relationName: 'DailyFireTags' }),
  })
  .authorization([
    a.allow.specificGroups(["content"]),
    a.allow.public().to(["read"]),
  ]);