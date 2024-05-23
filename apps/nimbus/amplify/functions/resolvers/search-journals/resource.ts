import { defineFunction } from "@aws-amplify/backend";
import { getSearchResourceName } from "../../../utils/get-resource-name";

export const searchJournalsHandler = defineFunction({
  name: "search-journals",
  entry: "./handler.ts",
  runtime: 20,
  timeoutSeconds: 10,
  environment: {
    COLLECTION_NAME: getSearchResourceName("journal", "collection"),
  },
});
