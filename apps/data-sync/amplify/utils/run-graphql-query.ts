import axios from "axios";
import { SignatureV4 } from "@smithy/signature-v4";
import { Sha256 } from "@aws-crypto/sha256-js";
import { defaultProvider } from "@aws-sdk/credential-provider-node";
import { GraphQLError } from "graphql";

const API_URL = process.env["APPSYNC_ENDPOINT"] ?? "";
const apiUrl = new URL(API_URL);

const sigv4 = new SignatureV4({
  service: "appsync",
  region: process.env["AWS_REGION"] ?? "",
  credentials: defaultProvider(),
  sha256: Sha256,
});

export async function runGraphqlQuery(
  query: string,
  variables: Record<string, any> = {},
) {
  const requestBody = { query, variables };
  console.log(
    "Preparing to run GraphQL query",
    JSON.stringify({ query, variables }, null, 2),
  );

  const signedRequest = await sigv4.sign({
    method: "POST",
    hostname: apiUrl.hostname,
    path: apiUrl.pathname,
    protocol: apiUrl.protocol,
    headers: {
      "Content-Type": "application/json",
      host: apiUrl.hostname,
    },
    body: JSON.stringify(requestBody),
  });

  // Clean up headers
  delete signedRequest.headers["Host"];
  delete signedRequest.headers["Content-Length"];

  // console.log("Signed request prepared for AppSync", signedRequest);

  try {
    const { data } = await axios<{ data: any; errors: GraphQLError[] }>({
      ...signedRequest,
      url: API_URL,
      data: requestBody,
    });

    console.log(
      "GraphQL query response received",
      JSON.stringify(data, null, 2),
    );

    if (data.errors?.length) {
      console.error(
        "GraphQL query errors",
        JSON.stringify(data.errors, null, 2),
      );
      throw new Error(data.errors[0].message);
    }

    return data.data;
  } catch (error) {
    console.error("Error executing GraphQL query", error);
    throw error;
  }
}
