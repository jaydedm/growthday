import { a } from "@aws-amplify/backend";

export const UpsellContentModel = a.model({
  buttonText: a.string(),
  description: a.string(),
  linkText: a.string(),
  subTitle: a.string(),
  title: a.string(),
});
