import type { Schema } from "../../../data/resource";
import { env } from "$amplify/env/search-entities";
import { searchableTableMappings } from "../../../data/schema/searchableTableMappings";
import { baseSearch } from "../base-search";

export const handler: Schema["searchNotes"]["functionHandler"] = async (
  event,
) => {
  const result = await baseSearch<Schema["Note"]["type"]>({
    collectionName: env.COLLECTION_NAME,
    searchArguments: event.arguments,
    modelName: "note",
    defaultFields: Object.keys(
      searchableTableMappings.Note.template.mappings.properties,
    ),
    region: env.AWS_REGION,
  });

  return result.items;
};
