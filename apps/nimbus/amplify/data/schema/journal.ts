import { a } from "@aws-amplify/backend";
import { searchJournalsHandler } from "../../functions/resolvers/search-journals/resource";

export const journalSchema = {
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
      type: a.ref("JournalType").required(),
      customPrompts: a.string().array(),
      responses: a.string().array(),
    })
    .secondaryIndexes((index) => [index("owner").sortKeys(["datetime"])])
    .authorization((allow) => [allow.owner()]),
  searchJournals: a
    .query()
    .arguments({
      query: a.string(),
      type: a.string().array(),
      fields: a.string().array(),
      sortFields: a.string().array(),
      sortDirections: a.string().array(),
      from: a.integer(),
      size: a.integer(),
    })
    .returns(a.ref("Journal").required().array().required())
    .authorization((allow) => [allow.publicApiKey(), allow.authenticated()])
    .handler(a.handler.function(searchJournalsHandler)),
};
