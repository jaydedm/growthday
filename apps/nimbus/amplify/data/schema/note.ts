// type Note
//   @model
//   @searchable
//   @auth(rules: [{ allow: private, provider: iam }, { allow: owner }]) {
//   content: String!
//   pinned: Boolean @default(value: "false")
//   owner: String
//     @auth(rules: [{ allow: owner, operations: [create, read, delete] }])
//   entityPosition: Int
//   entity: Entity @hasOne(fields: ["entityId"])
//   entityId: ID
//     @index(queryField: "notesByEntityId", sortKeyFields: ["entityPosition"])
//   entityType: EntityType
//   parentReference: Entity @hasOne(fields: ["parentReferenceId"])
//   parentReferenceId: ID
//     @index(
//       queryField: "notesByParentReferenceId"
//       sortKeyFields: ["entityPosition"]
//     )
// }

import { a } from "@aws-amplify/backend";

export const noteSchema = a.schema({
  Note: a
    .model({
      //   owner: String @auth(rules: [{ allow: owner, operations: [create, read, delete] }])
      content: a.string().required(),
      pinned: a.boolean().required().default(false),
      entityPosition: a.integer(),
      entityType: a.string(),
      entityId: a.id(),
      parentEntityId: a.id(),
    })
    .authorization((allow) => [allow.owner()]),
});
