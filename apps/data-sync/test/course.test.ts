import fs from "fs";
import path from "path";
import { CourseHandler } from "../amplify/strapi-data-sync/handlers/course";

jest.mock("../amplify/utils/run-graphql-query");

const content = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "./course.json"), "utf8"),
);

test("Run Course Migration", async () => {
  const handler = new CourseHandler();
  await handler.upsert(content.entry);
});
