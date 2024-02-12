import { a } from "@aws-amplify/backend";

export const UpsellModel = a.model({
  content: a.hasOne("UpsellContent"),
  type: a.enum(["OFFER", "SUBSCRIPTION"]),
  upsellId: a.id(),
});
