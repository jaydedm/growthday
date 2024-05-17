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
  JournalImage: a.customType({
    height: a.integer(),
    width: a.integer(),
    s3Key: a.string().required(),
  }),
  Journal: a
    .model({
      owner: a
        .string()
        .authorization((allow) => [allow.owner().to(["read", "delete"])]),
      images: a.ref("JournalImage").array(),
      datetime: a.datetime().required(),
      journalType: a.ref("JournalType").required(),
      customPrompts: a.string().array(),
      responses: a.string().array(),
    })
    .secondaryIndexes((index) => [index("owner").sortKeys(["datetime"])])
    .authorization((allow) => [allow.owner()]),
});
