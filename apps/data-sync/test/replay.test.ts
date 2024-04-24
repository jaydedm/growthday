import fs from "fs";
import path from "path";
import { ReplayHandler } from "../amplify/strapi-data-sync/handlers/replay";

jest.mock("../amplify/utils/run-graphql-query");

const content = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "./replay.json"), "utf8"),
);

test("Run Replay Migration", async () => {
  const handler = new ReplayHandler();
  await handler.upsert(content.entry);
});
