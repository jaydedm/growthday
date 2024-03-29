import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { SNS } from "aws-sdk";
import {
  createStrapiEvent,
  getStrapiEvents,
  strapiModels,
} from "../../utils/strapi-axios";
import { StrapiEventEnum } from "../types";

const { SNS_TOPIC_ARN = "" } = process.env;

const sns = new SNS();

async function publishToSns(topicArn: string, item: any) {
  console.log(`Publishing to SNS Topic ARN: ${topicArn}`);
  try {
    return sns
      .publish({
        TopicArn: topicArn,
        Message: JSON.stringify(item),
      })
      .promise();
  } catch (error) {
    console.error(`Error publishing to SNS: ${error}`);
    throw error;
  }
}

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  const requestBody = event.body ? JSON.parse(event.body) : {};
  const model: string | undefined = requestBody.model;
  const id: string | undefined = requestBody.id;
  const eventType: StrapiEventEnum | undefined = requestBody.eventType;

  if (!model) {
    console.log("model is required but was not provided.");
    return {
      statusCode: 400,
      body: JSON.stringify({
        message: "model is required",
        models: strapiModels,
      }),
    };
  }

  if (!strapiModels.includes(model)) {
    console.log("model is invalid ", model);
    return {
      statusCode: 400,
      body: JSON.stringify({
        message: "model is invalid",
        models: strapiModels,
      }),
    };
  }

  try {
    const items = await getStrapiEvents(model, id, eventType);
    const promises = items.map((item) => publishToSns(SNS_TOPIC_ARN, item));
    const results = await Promise.all(promises);

    console.log(`${items.length} events processed from model: ${model}`);
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `${items.length} events processed`,
        results,
      }),
    };
  } catch (error) {
    console.error(`Error processing items from model ${model}: ${error}`);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: `Error processing items from model ${model}`,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
    };
  }
};
