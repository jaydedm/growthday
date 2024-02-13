import { a } from "@aws-amplify/backend";

export const ProgressModel = a
  .model({
    dailyFire: a.hasOne("DailyFire"),
    isComplete: a.boolean().required().default(false),
    completeDate: a.date(),
    percentage: a.float(),
  })
  .authorization([a.allow.owner()]);
