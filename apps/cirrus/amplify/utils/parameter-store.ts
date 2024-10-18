import * as ssm from 'aws-cdk-lib/aws-ssm';
import { Stack } from 'aws-cdk-lib';
import * as constructs from 'constructs';
import { DeleteParameterCommand, SSMClient } from '@aws-sdk/client-ssm';
import { Logger } from '@aws-lambda-powertools/logger';

const { AWS_REGION = 'us-east-1' } = process.env;

const logger = new Logger({
  serviceName: 'SsmParameter',
  logLevel: 'INFO'
});

const ssmClient = new SSMClient({ region: AWS_REGION });

/**
 * A class that resolves AWS SSM parameters.
 *
 * The resolver is using an empty stack that passes `account` and `region` env
 * variables to `StringParameter.valueFromLookup`. If used `this` (representing
 * any stack from `backend`) results in error:
 *
 * Cannot retrieve value from context provider ssm since account/region are not specified at the stack level
 */
export class SsmParameterResolver {
  private readonly stack: Stack;

  constructor(scope: constructs.Construct) {
    // This creates a new root level stack
    // `NestedStack` doesn't hold `env` and cannot be used for SSM param resolution
    this.stack = new Stack(scope, 'SsmResolver', {
      env: {
        account: process.env.CDK_DEFAULT_ACCOUNT,
        region: process.env.CDK_DEFAULT_REGION
      }
    });
  }

  public valueFromLookup(parameterName: string): string {
    return ssm.StringParameter.valueFromLookup(this.stack, parameterName);
  }
}

export async function deleteSsmParam(name: string) {
  try {
    const params = {
      Name: name
    };
    await ssmClient.send(new DeleteParameterCommand(params));
    logger.info(`Deleted SSM param ${name}`);
  } catch (error: any) {
    logger.error('Error while deleting SSM param', error);
  }
}
