import { a } from "@aws-amplify/backend";
import { UpsellContentType } from "../types/upsell-content";

export const UpsellModel = a.model({
  content: UpsellContentType,
  type: a.enum(["OFFER", "SUBSCRIPTION"]),
  upsellId: a.id(),
});
