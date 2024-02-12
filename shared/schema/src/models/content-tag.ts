import { a } from "@aws-amplify/backend";

export const ContentTagModel = a.model({
  name: a.string().required(),
});
