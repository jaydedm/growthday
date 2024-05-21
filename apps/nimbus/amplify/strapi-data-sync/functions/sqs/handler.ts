import type { SQSHandler } from "aws-lambda";
import { Amplify } from "aws-amplify";
import { env } from "$amplify/env/sqs-sync-processor";

const key = Object.keys(env).find((k) =>
  k.endsWith("DATA_GRAPHQL_ENDPOINT"),
) as keyof typeof env;

const endpoint = env[key];

Amplify.configure(
  {
    API: {
      GraphQL: {
        endpoint,
        region: env.AWS_REGION,
        defaultAuthMode: "iam",
      },
    },
  },
  {
    Auth: {
      credentialsProvider: {
        getCredentialsAndIdentityId: async () => ({
          credentials: {
            accessKeyId: env.AWS_ACCESS_KEY_ID,
            secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
            sessionToken: env.AWS_SESSION_TOKEN,
          },
        }),
        clearCredentialsAndIdentityId: () => {
          /* noop */
        },
      },
    },
  },
);

import { getStrapiItem } from "../../utils/strapi-axios";
import { handlers } from "./handlers";
import { StrapiEventData, StrapiEventEntry, StrapiEventEnum } from "./types";

export async function syncToStrapi(message: StrapiEventData) {
  const handler = handlers[message.model];

  if (!handler) {
    console.log("Handler not found for model: ", message.model);
    return;
  }

  const entry: StrapiEventEntry = await getStrapiItem(
    message.model,
    message.entry.id,
  );

  console.log(
    `Processing ${message.event} event for model ${message.model}, entry `,
    entry,
  );

  // publishedAt could be either null, undefined or string.
  //
  // undefined - draft mode is not active
  // null - draft mode active, but unpublished entry
  // string - draft mode active, published entry

  switch (message.event) {
    // Check for entry without draft mode
    case StrapiEventEnum.CREATE:
      if (typeof entry.publishedAt === "undefined") {
        console.log(`[${message.model}] Creating entry for CREATE event.`);
        await handler.upsert(entry);
      } else {
        console.log(
          `[${message.model}] Entry has 'publishedAt', skipping CREATE event.`,
        );
      }
      break;
    // Check for entry without draft mode or published entry
    case StrapiEventEnum.UPDATE:
    case StrapiEventEnum.PUBLISH:
      if (entry.publishedAt !== null) {
        console.log(
          `[${message.model}] Updating entry for ${message.event} event.`,
        );
        await handler.upsert(entry);
      } else {
        console.log(
          `[${message.model}] Entry unpublished, skipping ${message.event} event.`,
        );
      }
      break;
    case StrapiEventEnum.UNPUBLISH:
    case StrapiEventEnum.DELETE:
      console.log(
        `[${message.model}] Deleting entry for ${message.event} event.`,
      );
      await handler.delete(entry);
      break;
    default:
      console.log(`[${message.model}] Unhandled event type: ${message.event}`);
  }
}

export const handler: SQSHandler = async (event) => {
  console.log("Received SQS event", event);
  for (const record of event.Records) {
    console.log("Processing record", record.messageId);
    let data: StrapiEventData | undefined;
    try {
      data = JSON.parse(record.body);
      console.log("Parsed event data", data);
    } catch (error) {
      console.error("Error parsing event data", { error, record });
      continue;
    }
    if (data) {
      try {
        console.log("Syncing to Strapi");
        await syncToStrapi(data);
        console.log("Sync complete", data);
      } catch (error) {
        console.error("Error syncing to Strapi", { error, data });
      }
    }
  }
};
