import type { Schema } from "../../../data/resource";
import { generateClient } from "aws-amplify/data";

export const client = generateClient<Schema>({
  authMode: "iam",
});
