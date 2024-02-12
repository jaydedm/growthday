import { a } from "@aws-amplify/backend";

export const ProgressType = a.customType({
  complete: a.boolean(),
  completedDate: a.date(),
  percentage: a.float(),
  updatedTimestamp: a.datetime(),
});
