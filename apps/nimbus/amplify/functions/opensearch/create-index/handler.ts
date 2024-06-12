import { Handler } from "aws-lambda";
import { Client } from "@opensearch-project/opensearch";
import { AwsSigv4Signer } from "@opensearch-project/opensearch/aws-v3";
import { defaultProvider } from "@aws-sdk/credential-provider-node";
import { searchableTableMappings } from "../../../data/schema/searchableTableMappings";

const {
  DYNAMODB_TABLE_NAME = "",
  OPENSEARCH_ENDPOINT = "",
  OPENSEARCH_REGION = "us-east-1"
} = process.env;

const client = new Client({
  ...AwsSigv4Signer({
    region: OPENSEARCH_REGION,
    service: "aoss",
    getCredentials: () => {
      const credentialsProvider = defaultProvider();
      return credentialsProvider();
    }
  }),
  node: OPENSEARCH_ENDPOINT
});

export const handler: Handler = async (event) => {
  if (!DYNAMODB_TABLE_NAME || !OPENSEARCH_ENDPOINT) {
    console.log("DYNAMODB_TABLE_NAME:", DYNAMODB_TABLE_NAME);
    console.log("OPENSEARCH_ENDPOINT:", OPENSEARCH_ENDPOINT);
    throw new Error(
      `Either of DYNAMODB_TABLE_NAME: ${DYNAMODB_TABLE_NAME} or OPENSEARCH_ENDPOINT: ${OPENSEARCH_ENDPOINT} is not defined`
    );
  }

  try {
    const indexName = DYNAMODB_TABLE_NAME.toLowerCase();
    const properties = searchableTableMappings[DYNAMODB_TABLE_NAME];
    const settings = {
      settings: {
        index: {
          number_of_shards: 2,
          number_of_replicas: 0
        }
      },
      mappings: {
        properties
      }
    };

    console.log("event", event);
    console.log("env OPENSEARCH_INDEX_NAME", DYNAMODB_TABLE_NAME);
    console.log("env OPENSEARCH_ENDPOINT", OPENSEARCH_ENDPOINT);
    console.log("env OPENSEARCH_REGION", OPENSEARCH_REGION);
    console.log("indexName", indexName);
    console.log("settings", JSON.stringify(settings));

    console.log("Creating index:");

    const response = await client.indices.create({
      index: indexName,
      body: settings
    });

    console.log("Response body:", response.body);
  } catch (error) {
    console.error(`Error creating index: ${error}`);
  }
};
