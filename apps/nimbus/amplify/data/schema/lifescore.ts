// type DailyLifescore @model @auth(rules: [{ allow: owner }]) {
//   clarityScore: Int!
//   energyScore: Int!
//   necessityScore: Int!
//   productivityScore: Int!
//   influenceScore: Int!
//   courageScore: Int!
//   movementScore: Int!
//   moodScore: Int!
//   sleepScore: Int!
//   nutritionScore: Int!
//   averageScorePercentage: Int!
//
//   createdAt: AWSDateTime!
//   owner: String
//     @auth(rules: [{ allow: owner, operations: [create, read, delete] }])
//     @index(sortKeyFields: ["createdAt"])
// }
//
// type WeeklyLifescore @model @auth(rules: [{ allow: owner }]) {
//   clarityScore: Int!
//   energyScore: Int!
//   necessityScore: Int!
//   productivityScore: Int!
//   influenceScore: Int!
//   courageScore: Int!
//   averageScorePercentage: Int!
//
//   createdAt: AWSDateTime!
//   owner: String
//     @auth(rules: [{ allow: owner, operations: [create, read, delete] }])
//     @index(sortKeyFields: ["createdAt"])
// }
//
// type MonthlyLifescore @model @auth(rules: [{ allow: owner }]) {
//   healthScore: Int!
//   mentalAndEmotionalScore: Int!
//   partnerAndLoveScore: Int!
//   familyScore: Int!
//   friendScore: Int!
//   missionScore: Int!
//   experienceScore: Int!
//   spiritScore: Int!
//   financeScore: Int!
//   learningScore: Int!
//   averageScorePercentage: Int!
//
//   createdAt: AWSDateTime!
//   owner: String
//     @auth(rules: [{ allow: owner, operations: [create, read, delete] }])
//     @index(sortKeyFields: ["createdAt"])
// }
