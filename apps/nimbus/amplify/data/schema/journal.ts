import { a } from "@aws-amplify/backend";

export const journalSchema = a.schema({
  JournalType: a.enum([
    "MORNING_MINDSET",
    "EVENING_REVIEW",
    "GROWTH_PROMPT",
    "WEEKLY_REVIEW",
    "MONTHLY_REVIEW",
    "CUSTOM",
  ]),
  Journal: a
    .model({
      //   owner: String @auth(rules: [{ allow: owner, operations: [create, read, delete] }])
      // images: [Image] @hasMany
      date: a.date().required(),
      journalType: a.ref("JournalType").required(), // @default(value: "CUSTOM")
      customPrompts: a.string().array(),
      responses: a.string().array(),
    })
    .authorization((allow) => [allow.owner()]),
});
