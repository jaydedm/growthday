import { a } from "@aws-amplify/backend";

export const ProgressModel = a.model({
  complete: a.boolean(),
  completedDate: a.date(),
  percentage: a.float(),
  updatedTimestamp: a.datetime(),
});
