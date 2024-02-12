import { a } from "@aws-amplify/backend";

export const EligibilityModel = a.model({
  isFree: a.boolean(),
  isPurchased: a.boolean(),
  isSubscribed: a.boolean(),
  upsell: a.hasOne("Upsell"),
});
