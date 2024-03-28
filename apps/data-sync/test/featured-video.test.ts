import fs from "fs";
import path from "path";
import { FeaturedVideoHandler } from "../amplify/strapi-data-sync/handlers/featured-video";

jest.mock("../amplify/utils/run-graphql-query");

const content = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "./featured-video.json"), "utf8"),
);

test("Run Daily Fire Migration", async () => {
  const handler = new FeaturedVideoHandler();
  await handler.upsert(content.entry);
});
