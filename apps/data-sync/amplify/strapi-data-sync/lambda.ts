import type { SQSHandler } from "aws-lambda";
import { handlers } from "./handlers";
import { StrapiEventData, StrapiEventEnum } from "./types";

export async function syncToStrapi(message: StrapiEventData) {
  const handler = handlers[message.model];

  if (!handler) {
    console.log("Handler not found for model: ", message.model);
    return;
  }

  console.log(`Processing ${message.event} event for model ${message.model}`);

  // publishedAt could be either null, undefined or string.
  //
  // undefined - draft mode is not active
  // null - draft mode active, but unpublished entry
  // string - draft mode active, published entry

  switch (message.event) {
    // Check for entry without draft mode
    case StrapiEventEnum.CREATE:
      if (typeof message.entry.publishedAt === "undefined") {
        console.log("Creating entry for CREATE event.");
        await handler.handleUpsert(message.entry);
      } else {
        console.log("Entry has 'publishedAt', skipping CREATE event.");
      }
      break;
    // Check for entry without draft mode or published entry
    case StrapiEventEnum.UPDATE:
    case StrapiEventEnum.PUBLISH:
      if (message.entry.publishedAt !== null) {
        console.log(`Updating entry for ${message.event} event.`);
        await handler.handleUpsert(message.entry);
      } else {
        console.log(`Entry unpublished, skipping ${message.event} event.`);
      }
      break;
    case StrapiEventEnum.UNPUBLISH:
    case StrapiEventEnum.DELETE:
      console.log(`Deleting entry for ${message.event} event.`);
      await handler.handleDelete(message.entry);
      break;
    default:
      console.log(`Unhandled event type: ${message.event}`);
  }
}

export const handler: SQSHandler = async (event) => {
  console.log("Received SQS event", event);
  for (const record of event.Records) {
    console.log("Processing record", record.messageId);
    let data: StrapiEventData | undefined;
    try {
      data = JSON.parse(JSON.parse(record.body).Message);
      console.log("Parsed event data", data);
    } catch (error) {
      console.error("Error parsing event data", { error, record });
      continue;
    }
    if (data) {
      try {
        console.log("Syncing to Strapi", data);
        await syncToStrapi(data);
        console.log("Sync complete", data);
      } catch (error) {
        console.error("Error syncing to Strapi", { error, data });
      }
    }
  }
};
