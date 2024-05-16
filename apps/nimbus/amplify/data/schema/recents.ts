// type RecentPlayed
//   @model
//   @auth(
//     rules: [
//       { allow: private, provider: iam }
//       { allow: groups, groups: ["content"] }
//       { allow: owner }
//     ]
//   ) {
//   owner: String!
//     @primaryKey(sortKeyFields: ["entityId"])
//     @index(sortKeyFields: ["lastPlayedAt"])
//   entityId: ID!
//   lastPlayedAt: AWSDateTime!
//   entity: Entity @hasOne(fields: ["entityId"])
//   playbackPercentage: Float
//   childrenRecentPlayed: [RecentPlayed] @hasMany
// }
