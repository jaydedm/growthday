import type { GraphQLResult } from "@aws-amplify/api-graphql";
import { client } from "../client";

export async function runGraphqlQuery(
  query: string,
  variables: Record<string, any> = {},
) {
  const requestBody = { query, variables };
  console.log(
    "Preparing to run GraphQL query",
    JSON.stringify({ query, variables }, null, 2),
  );

  try {
    const { data, errors } = (await client.graphql({
      query,
      variables,
      authMode: "iam",
    })) as GraphQLResult<any>;

    console.log(
      "GraphQL query response received",
      JSON.stringify(data, null, 2),
    );

    if (errors?.length) {
      console.error("GraphQL query errors", JSON.stringify(errors, null, 2));
      throw new Error(errors[0].message);
    }

    return data;
  } catch (error) {
    console.error("Error executing GraphQL query", error);
    throw error;
  }
}
