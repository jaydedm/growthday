import type { Schema } from '@/schema';
import { generateClient } from 'aws-amplify/api';

const client = generateClient<Schema>({ authMode: 'iam' });
const BATCH_SIZE = 50;
const LIST_LIMIT = 1000;

async function executeBatchedOperation<T>(
  operations: (() => Promise<T>)[],
  batchSize: number
): Promise<void> {
  const batchCount = Math.ceil(operations.length / batchSize);
  console.info(
    `Starting batched operation: Total=${operations.length}, BatchSize=${batchSize}, Batches=${batchCount}`
  );

  for (let batchIndex = 0; batchIndex < batchCount; batchIndex++) {
    const batchStart = batchIndex * batchSize;
    const batchEnd = Math.min(batchStart + batchSize, operations.length);
    const batchOperations = operations.slice(batchStart, batchEnd);

    console.info(`Executing batch ${batchIndex + 1}/${batchCount}`);
    await Promise.all(batchOperations.map((op) => op()));
    console.info(`Completed batch ${batchIndex + 1}/${batchCount}`);
  }

  console.info('All batches completed successfully');
}

async function deleteEntry<K extends keyof Schema>(
  model: K,
  input: any
): Promise<void> {
  console.debug(`Deleting ${model} with input: ${JSON.stringify(input)}`);
  try {
    const { errors, data } = await (client.models as any)[model].delete(input);
    if (errors?.length) {
      throw new Error(errors[0].message);
    }
    console.debug(
      `Successfully deleted ${model} with input: ${JSON.stringify(input)}`
    );
    return data;
  } catch (error: any) {
    console.error(
      `Failed to delete ${model} with input: ${JSON.stringify(input)}. Error: ${error.message}`
    );
    throw error;
  }
}

async function listAllEntriesForModel<K extends keyof Schema>(
  model: K,
  identifier: string[] = ['id'],
  owner: string,
  items: any[] = [],
  nextToken?: string
): Promise<any> {
  const { nextToken: newNextToken, data } = await (client.models as any)[
    model
  ].list({
    limit: LIST_LIMIT,
    selectionSet: identifier,
    filter: {
      or: [{ owner: { eq: owner } }, { owner: { eq: `${owner}::${owner}` } }]
    }
  });

  const allItems = [...items, ...data];

  if (newNextToken) {
    return listAllEntriesForModel(
      model,
      identifier,
      owner,
      allItems,
      newNextToken
    );
  }

  return allItems;
}

export async function clearDatabase(
  input: Array<[keyof Schema, string[]]>,
  owner: string
): Promise<void> {
  if (!owner) {
    console.error('Owner is needed for cleaning up database');
    return;
  }
  for (const [model, identifier] of input) {
    const data = await listAllEntriesForModel(model, identifier, owner);
    const deleteOperations = data?.map(
      (item: any) => () => deleteEntry(model, item)
    );

    await executeBatchedOperation(deleteOperations, BATCH_SIZE);
  }
  console.info('Database cleared successfully');
}
