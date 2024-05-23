import { defineFunction } from "@aws-amplify/backend";
import { getSearchResourceName } from "../../../utils/get-resource-name";

export const searchEntitiesHandler = defineFunction({
  name: "search-entities",
  entry: "./handler.ts",
  runtime: 20,
  timeoutSeconds: 10,
  environment: {
    COLLECTION_NAME: getSearchResourceName("entity", "collection"),
  },
});
