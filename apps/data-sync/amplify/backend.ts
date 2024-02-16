import { defineBackend } from "@aws-amplify/backend";
import { StrapiDataSync } from "./custom/StrapiDataSync/resource";

const backend = defineBackend({});

new StrapiDataSync(
  backend.createStack("StrapiDataSyncStack"),
  "StrapiDataSync",
);
