import type { Schema } from "../../../data/resource";
import { env } from "$amplify/env/search-entities";
import { baseSearch } from "../base-search";
import { defaultNoteSearchFields } from "../../../data/schema/searchableTableMappings";

export const handler: Schema["searchNotes"]["functionHandler"] = async (
  event,
) => {
  const result = await baseSearch<Schema["Note"]["type"]>({
    collectionName: env.COLLECTION_NAME,
    searchArguments: event.arguments,
    modelName: "note",
    defaultFields: defaultNoteSearchFields,
    region: env.AWS_REGION,
  });

  return result.items;
};
