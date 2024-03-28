import fs from "fs";
import path from "path";
import { DailyFireHandler } from "../amplify/strapi-data-sync/handlers/daily-fire";

jest.mock("../amplify/utils/run-graphql-query");

const content = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "./daily-fire.json"), "utf8"),
);

test("Run Daily Fire Migration", async () => {
  const handler = new DailyFireHandler();
  await handler.upsert(content.entry);
});
