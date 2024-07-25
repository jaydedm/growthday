// @ts-ignore
import type { ModelTypes } from '@aws-amplify/data-schema/dist/esm/runtime/client';
import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from './amplify/data/resource';
import outputs from './amplify_outputs.json';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import { AWS_PROFILE } from './tools/aws-env';

const credentials = fromNodeProviderChain({ profile: AWS_PROFILE });

const modelsToDelete: Array<[ModelTypes<Schema>, string]> = [
  ['Asset', 'id'],
  ['Comment', 'id'],
  ['CommentLike', 'id'],
  ['Entity', 'slugId'],
  ['EntityRelations', 'id'],
  ['EntityTag', 'id'],
  ['EntityLike', 'id'],
  ['Tag', 'id'],
  ['Note', 'id'],
  ['RecentlyPlayed', 'id'],
  ['SocialProof', 'parentId']
];

outputs.data.default_authorization_type = 'iam';

Amplify.configure(outputs, {
  Auth: {
    credentialsProvider: {
      getCredentialsAndIdentityId: async () => ({
        credentials: await credentials()
      }),
      clearCredentialsAndIdentityId: () => {
        /* noop */
      }
    }
  }
});

const client = generateClient<Schema>();

async function batchExecutePromises(
  promiseFunctions: (() => Promise<any>)[],
  chunkSize: number
) {
  const results = [];
  const totalBatches = Math.ceil(promiseFunctions.length / chunkSize);

  console.log(`Starting batch execution. Total batches: ${totalBatches}`);

  for (let i = 0; i < promiseFunctions.length; i += chunkSize) {
    const batchNumber = Math.floor(i / chunkSize) + 1;
    const chunk = promiseFunctions.slice(i, i + chunkSize).map((fn) => fn());
    console.log(`Executing batch ${batchNumber}/${totalBatches}`);

    const chunkResults = await Promise.allSettled(chunk);
    results.push(...chunkResults);

    const successCount = chunkResults.filter(
      (r) => r.status === 'fulfilled'
    ).length;
    const failCount = chunkResults.filter(
      (r) => r.status === 'rejected'
    ).length;
    console.log(
      `Batch ${batchNumber} completed. Successes: ${successCount}, Failures: ${failCount}`
    );
  }

  console.log('Batch execution completed.');
  return results;
}

function createDeletePromisesFunctions<K extends ModelTypes<Schema>>(
  model: K,
  primaryKey: string,
  ids: string[]
): (() => Promise<any>)[] {
  return ids.map((id) => {
    return async () => {
      console.log(`Preparing to delete ${model} with ${primaryKey}: ${id}`);
      try {
        const { errors, data } = await client.models[model].delete({
          [primaryKey]: id
        });
        if (errors?.length) {
          console.error(`Delete error for ${model} ${id}:`, errors[0].message);
          throw new Error(errors[0].message);
        }
        console.log(`Successfully deleted ${model} ${id}`);
        return data;
      } catch (deleteError: any) {
        console.error(`Delete failed for ${model} ${id}:`, deleteError.message);
        throw deleteError;
      }
    };
  });
}

async function deleteModel<K extends ModelTypes<Schema>>(
  model: K,
  primaryKey: string,
  idProps: string[],
  nextTokenProp?: string | null
) {
  console.log(`Fetching ${model} items to delete...`);
  // @ts-ignore
  const { nextToken, data } = await client.models[model].list({
    nextToken: nextTokenProp,
    limit: 1000,
    selectionSet: [primaryKey] as const
  });

  const ids = [
    ...idProps,
    ...data.map((dt: any) => dt[primaryKey])
  ] as string[];

  console.log(`Found ${ids.length} ${model} items to delete.`);

  if (nextToken) {
    console.log(`More ${model} items to fetch. Continuing with next token.`);
    return deleteModel(model, primaryKey, ids, nextToken);
  }

  console.log(`Deleting ${ids.length} ${model} items...`);
  const results = await batchExecutePromises(
    createDeletePromisesFunctions(model, primaryKey, ids),
    100
  );

  const successCount = results.filter((r) => r.status === 'fulfilled').length;
  const failCount = results.filter((r) => r.status === 'rejected').length;
  console.log(
    `Deletion of ${model} items completed. Successes: ${successCount}, Failures: ${failCount}`
  );
}

async function clearDatabase() {
  console.log('Starting database clearing process...');
  for (const [model, primaryKey] of modelsToDelete) {
    console.log(`Clearing ${model} data...`);
    await deleteModel(model, primaryKey, []);
    console.log(`Finished clearing ${model} data.`);
  }
  console.log('Database clearing process completed.');
}

async function execute() {
  console.log('Initiating database clearing script...');
  try {
    await clearDatabase();
    console.log('Database clearing script executed successfully.');
  } catch (error: any) {
    console.error('An error occurred during database clearing:', error.message);
  }
}

void execute();
