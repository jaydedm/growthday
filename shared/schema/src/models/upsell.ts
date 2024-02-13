import { a } from "@aws-amplify/backend";
import { UpsellContentType } from "../types/upsell-content";

export const UpsellModel = a
  .model({
    content: UpsellContentType,
    upsellType: a.enum(["OFFER", "SUBSCRIPTION"]),
    upsellId: a.id(),
  })
  .authorization([
    a.allow.specificGroups(["content"]),
    a.allow.public().to(["read"]),
  ]);
