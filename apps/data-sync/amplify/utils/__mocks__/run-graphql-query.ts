import { graphql } from "graphql";
import { addMocksToSchema } from "@graphql-tools/mock";
import { makeExecutableSchema } from "@graphql-tools/schema";

import fs from "fs";
import path from "path";

// TODO: Needs a fix
const schemaString = `
${fs.readFileSync(
  path.resolve(__dirname, "../../../amplify_shim.graphql"),
  "utf8",
)}
${fs.readFileSync(path.resolve(__dirname, "../../../schema.graphql"), "utf8")}
`;

const schema = makeExecutableSchema({ typeDefs: schemaString });

const schemaWithMocks = addMocksToSchema({ schema });

export async function runGraphqlQuery(
  query: string,
  variables: Record<string, any> = {},
) {
  console.log(
    "Preparing to run GraphQL query",
    JSON.stringify({ query, variables }, null, 2),
  );

  try {
    const { data, errors } = await graphql({
      schema: schemaWithMocks,
      source: query,
      variableValues: variables,
    });

    console.log(
      "GraphQL query response received",
      JSON.stringify(data, null, 2),
    );

    if (errors?.length) {
      console.error("GraphQL query errors", JSON.stringify(errors, null, 2));
      throw new Error(errors[0].message);
    }

    return JSON.parse(JSON.stringify(data));
  } catch (error) {
    console.error("Error executing GraphQL query", error);
    throw error;
  }
}
