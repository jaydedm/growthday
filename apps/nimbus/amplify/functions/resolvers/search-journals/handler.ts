import type { Schema } from "../../../data/resource";
import { env } from "$amplify/env/search-entities";
import { defaultJournalSearchFields } from "../../../data/schema/searchableTableMappings";
import { baseSearch } from "../base-search";

export const handler: Schema["searchJournals"]["functionHandler"] = async (
  event,
) => {
  const result = await baseSearch<Schema["Journal"]["type"]>({
    collectionName: env.COLLECTION_NAME,
    searchArguments: event.arguments,
    modelName: "journal",
    defaultFields: defaultJournalSearchFields,
    region: env.AWS_REGION,
  });

  return result.items;
};
