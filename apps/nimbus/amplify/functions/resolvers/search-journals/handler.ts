import type { Schema } from "../../../data/resource";
import { env } from "$amplify/env/search-entities";
import { searchableTableMappings } from "../../../data/schema/searchableTableMappings";
import { baseSearch } from "../base-search";

export const handler: Schema["searchJournals"]["functionHandler"] = async (
  event,
) => {
  const result = await baseSearch<Schema["Journal"]["type"]>({
    collectionName: env.COLLECTION_NAME,
    searchArguments: event.arguments,
    modelName: "journal",
    defaultFields: Object.keys(
      searchableTableMappings.Journal.template.mappings.properties,
    ),
    region: env.AWS_REGION,
  });

  return result.items;
};
