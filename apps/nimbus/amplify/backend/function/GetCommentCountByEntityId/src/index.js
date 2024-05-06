/* Amplify Params - DO NOT EDIT
	API_NIMBUS_COMMENTTABLE_ARN
	API_NIMBUS_COMMENTTABLE_NAME
	API_NIMBUS_GRAPHQLAPIENDPOINTOUTPUT
	API_NIMBUS_GRAPHQLAPIIDOUTPUT
	API_NIMBUS_GRAPHQLAPIKEYOUTPUT
	ENV
	REGION
Amplify Params - DO NOT EDIT */

const AWS = require("aws-sdk");

// Initialize the DynamoDB client
const dynamoDb = new AWS.DynamoDB.DocumentClient();

const COMMENT_TABLE_INDEX_NAME = "commentsByEntityIdAndCreatedAt";

/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */
exports.handler = async (event) => {
  const entityId = event?.arguments?.entityId;

  const params = {
    TableName: process.env.API_NIMBUS_COMMENTTABLE_NAME,
    IndexName: COMMENT_TABLE_INDEX_NAME, // Replace with your index name if different
    KeyConditionExpression: "#entityId = :entityIdValue",
    ExpressionAttributeNames: {
      "#entityId": "entityId", // Ensure this matches the attribute name in the index
    },
    ExpressionAttributeValues: {
      ":entityIdValue": entityId,
    },
    Select: "COUNT",
  };

  const response = {
    count: undefined,
    error: undefined,
  };

  if (entityId) {
    try {
      const data = await dynamoDb.query(params).promise();
      response.count = data.Count;
    } catch (error) {
      console.error("Error fetching data: ", error);
      response.error = error.message;
    }
  } else {
    response.error = "A valid {entityId} must be passed.";
  }

  return response;
};
