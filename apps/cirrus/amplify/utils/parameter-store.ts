import * as ssm from 'aws-cdk-lib/aws-ssm';
import { Stack } from 'aws-cdk-lib';
import { Backend } from '../backend';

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

  constructor(backend: Backend) {
    // Any already defined stack on `backend` at the time of instantiation
    const bucketStack = backend.storage.resources.bucket.stack;
    this.stack = new Stack(bucketStack, 'SsmResolverStack', {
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
