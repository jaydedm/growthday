import { defineBackend } from "@aws-amplify/backend";
import { StrapiDataSync } from "./strapi-data-sync/resource";

const backend = defineBackend({});

new StrapiDataSync(
  backend.createStack("StrapiDataSyncStack"),
  "StrapiDataSync",
);
