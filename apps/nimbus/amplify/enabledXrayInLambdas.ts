import { Tags } from 'aws-cdk-lib';
import { CfnFunction, IFunction } from 'aws-cdk-lib/aws-lambda';

export function enabledXrayInLambdas(...lambdaFunctions: CfnFunction[]) {
  lambdaFunctions.forEach((lambda) => {
    lambda.tracingConfig = {
      mode: 'Active'
    };
  });
}