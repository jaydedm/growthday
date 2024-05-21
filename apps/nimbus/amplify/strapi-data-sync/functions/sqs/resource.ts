import { defineFunction } from "@aws-amplify/backend";

export const dataSyncSqsHandler = defineFunction({
  name: "data-sync-sqs",
  entry: "./handler.ts",
  runtime: 20,
  timeoutSeconds: 120,
  environment: {
    STRAPI_URL: process.env.STRAPI_URL ?? "",
    STRAPI_API_KEY: process.env.STRAPI_API_KEY ?? "",
  },
});
