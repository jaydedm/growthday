/* Amplify Params - DO NOT EDIT
	API_NIMBUS_ENTITYSOCIALPROOFTABLE_ARN
	API_NIMBUS_ENTITYSOCIALPROOFTABLE_NAME
	API_NIMBUS_GRAPHQLAPIENDPOINTOUTPUT
	API_NIMBUS_GRAPHQLAPIIDOUTPUT
	API_NIMBUS_GRAPHQLAPIKEYOUTPUT
	ENV
	REGION
Amplify Params - DO NOT EDIT */

const AWS = require("aws-sdk");
const axios = require("axios");
const { v4 } = require("uuid");
const { defaultProvider } = require("@aws-sdk/credential-provider-node");
const { SignatureV4 } = require("@aws-sdk/signature-v4");
const { HttpRequest } = require("@aws-sdk/protocol-http");
const { Sha256 } = require("@aws-crypto/sha256-js");

// Initialize the DynamoDB client
const dynamoDb = new AWS.DynamoDB.DocumentClient();

const noopMutation = /* GraphQL */ `
  mutation UpdateEntitySocialProof($_version: Int!, $entityId: ID!) {
    updateEntitySocialProof(
      input: { _version: $_version, entityId: $entityId }
    ) {
      _deleted
      _lastChangedAt
      _version
      createdAt
      entityId
      likesCount
      owner
      updatedAt
    }
  }
`;

/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */
exports.handler = async (event) => {
  const {
    entityId,
    currentLikesCount,
    likeMutation,
    entityLikeIdToDelete,
    entitySocialProofVersion,
  } = event?.arguments?.input ?? {};

  const userProfileOwnerId = event?.identity?.sub ?? "";

  const [_, appsyncId] =
    process.env.API_NIMBUS_ENTITYSOCIALPROOFTABLE_NAME.split("-");

  const now = new Date();

  const likeTableName = `EntityLike-${appsyncId}-${process.env.ENV}`;

  const createdLikeId = v4();

  const incrementLikeParams = {
    TransactItems: [
      {
        Put: {
          TableName: likeTableName,
          Item: {
            id: createdLikeId,
            __typename: "EntityLike",
            createdAt: now.toISOString(),
            updatedAt: now.toISOString(),
            _lastChangedAt: +now,
            _version: 1,
            entitySocialProofEntityId: entityId,
            owner: userProfileOwnerId,
            userProfileOwner: userProfileOwnerId,
          },
          ConditionExpression:
            "attribute_not_exists(entitySocialProofEntityId) AND attribute_not_exists(userProfileOwner) AND attribute_not_exists(id)",
        },
      },
      {
        Update: {
          TableName: process.env.API_NIMBUS_ENTITYSOCIALPROOFTABLE_NAME,
          Key: { entityId },
          UpdateExpression: "SET #likesCount = #likesCount + :increment",
          ConditionExpression: "#likesCount = :currentLikesCount",
          ExpressionAttributeNames: {
            "#likesCount": "likesCount",
          },
          ExpressionAttributeValues: {
            ":currentLikesCount": Number(currentLikesCount),
            ":increment": 1,
          },
        },
      },
    ],
  };

  const decrementLikeParams = {
    TransactItems: [
      {
        Delete: {
          TableName: likeTableName,
          Key: {
            id: entityLikeIdToDelete,
          },
        },
      },
      {
        Update: {
          TableName: process.env.API_NIMBUS_ENTITYSOCIALPROOFTABLE_NAME,
          Key: { entityId },
          UpdateExpression: "SET #likesCount = #likesCount + :increment",
          ConditionExpression: "#likesCount = :currentLikesCount",
          ExpressionAttributeNames: {
            "#likesCount": "likesCount",
          },
          ExpressionAttributeValues: {
            ":currentLikesCount": Number(currentLikesCount),
            ":increment": -1,
          },
        },
      },
    ],
  };

  const endpoint = new URL(process.env.API_NIMBUS_GRAPHQLAPIENDPOINTOUTPUT);

  const signer = new SignatureV4({
    credentials: defaultProvider(),
    region: process.env.REGION,
    service: "appsync",
    sha256: Sha256,
  });

  const variables = {
    entityId,
    _version: entitySocialProofVersion,
  };

  const requestToBeSigned = new HttpRequest({
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      host: endpoint.host,
    },
    hostname: endpoint.host,
    body: JSON.stringify({ query: noopMutation, variables }),
    path: endpoint.pathname,
  });

  // // Sign the request
  const signedRequest = await signer.sign(requestToBeSigned);

  try {
    await dynamoDb
      .transactWrite(
        likeMutation === "INCREMENT" ? incrementLikeParams : decrementLikeParams
      )
      .promise();

    await axios({
      method: signedRequest.method,
      url: process.env.API_NIMBUS_GRAPHQLAPIENDPOINTOUTPUT,
      headers: signedRequest.headers,
      data: signedRequest.body,
    });

    return {
      error: null,
      createdOrDeletedEntityLikeId:
        likeMutation === "INCREMENT" ? createdLikeId : entityLikeIdToDelete,
    };
  } catch (error) {
    console.error("Transaction failed:", error);
    return {
      createdOrDeletedEntityLikeId: null,
      error: error.message,
    };
  }
};
