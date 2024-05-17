import { a } from "@aws-amplify/backend";

export const noteSchema = a.schema({
  Note: a
    .model({
      content: a.string().required(),
      pinned: a.boolean().required().default(false),
      entityPosition: a.integer(),
      entityType: a.string().required(),
      entityId: a.id().required(),
      owner: a
        .string()
        .authorization((allow) => [allow.owner().to(["read", "delete"])]),
    })
    .secondaryIndexes((index) => [
      index("entityId").sortKeys(["entityPosition"]),
    ])
    .authorization((allow) => [allow.owner()]),
});
