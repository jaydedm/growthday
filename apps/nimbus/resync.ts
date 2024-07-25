// @ts-ignore
import type { ModelTypes } from '@aws-amplify/data-schema/dist/esm/runtime/client';
import type { Schema } from './amplify/data/resource';
import {
  FunctionConfiguration,
  InvokeCommand,
  LambdaClient,
  ListFunctionsCommand
} from '@aws-sdk/client-lambda';
import { AWS_REGION, SANDBOX_IDENTIFER } from './tools/aws-env';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';

const credentials = fromNodeProviderChain();

const lambdaClient = new LambdaClient({ region: AWS_REGION, credentials });

const modelsToSync: Array<ModelTypes<Schema>> = ['Entity', 'Note'];

async function listLambdas<K extends ModelTypes<Schema>>(
  lambdas: FunctionConfiguration[],
  nextMarker?: string
): Promise<FunctionConfiguration[]> {
  console.log(`Listing lambdas${nextMarker ? ' with marker' : ''}...`);
  try {
    const data = await lambdaClient.send(
      new ListFunctionsCommand({
        Marker: nextMarker,
        MaxItems: 1000
      })
    );
    const newLambdas = data.Functions ?? [];
    console.log(`Retrieved ${newLambdas.length} lambda functions.`);

    const result = [...lambdas, ...newLambdas];
    console.log(`Total lambda functions found so far: ${result.length}`);

    if (data.NextMarker) {
      console.log(
        'More lambda functions available. Continuing to next page...'
      );
      return listLambdas(result, data.NextMarker);
    }
    console.log('Finished listing all lambda functions.');
    return result;
  } catch (error) {
    console.error('Error listing lambda functions:', error);
    throw error;
  }
}

async function invokeIndexUpdateLambda() {
  console.log('Starting index update process...');
  console.log(`Models to sync: ${modelsToSync.join(', ')}`);

  console.log('Retrieving all lambda functions...');
  const functions = await listLambdas([]);
  console.log(`Total lambda functions retrieved: ${functions.length}`);

  const modelFnNames = modelsToSync.map(
    (model) => `${SANDBOX_IDENTIFER || 'mai'}-${model}UpdateIndexFunc`
  );
  console.log(`Looking for functions with names: ${modelFnNames.join(', ')}`);

  const functionArns = functions
    .filter((fn) =>
      modelFnNames.some((name) => fn.FunctionName?.includes(name))
    )
    .map((fn) => fn.FunctionArn)
    .filter(Boolean) as string[];

  console.log(`Found ${functionArns.length} matching functions to invoke.`);

  console.log('Invoking lambda functions...');
  const invocationResults = await Promise.all(
    functionArns.map(async (functionArn) => {
      console.log(`Invoking function: ${functionArn}`);
      try {
        const result = await lambdaClient.send(
          new InvokeCommand({ FunctionName: functionArn })
        );
        console.log(`Successfully invoked function: ${functionArn}`);
        return { functionArn, success: true, statusCode: result.StatusCode };
      } catch (error) {
        console.error(`Error invoking function ${functionArn}:`, error);
        return { functionArn, success: false, error };
      }
    })
  );

  const successfulInvocations = invocationResults.filter(
    (r) => r.success
  ).length;
  const failedInvocations = invocationResults.filter((r) => !r.success).length;

  console.log(
    `Invocation complete. Successful: ${successfulInvocations}, Failed: ${failedInvocations}`
  );

  return invocationResults;
}

async function execute() {
  console.log('Starting execution of index update script...');
  try {
    const results = await invokeIndexUpdateLambda();
    console.log('Index update script executed successfully.');
    console.log('Results:', JSON.stringify(results, null, 2));
  } catch (error) {
    console.error('An error occurred during script execution:', error);
  }
}

void execute();
