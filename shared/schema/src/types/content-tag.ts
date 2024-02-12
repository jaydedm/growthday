import { a } from "@aws-amplify/backend";

export const ContentTagType = a.customType({
  name: a.string().required(),
});
