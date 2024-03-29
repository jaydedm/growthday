import fs from "fs";
import path from "path";
import { EventHandler } from "../amplify/strapi-data-sync/handlers/event";

jest.mock("../amplify/utils/run-graphql-query");

const content = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "./event.json"), "utf8"),
);

test("Run Event Migration", async () => {
  const handler = new EventHandler();
  await handler.upsert(content.entry);
});
