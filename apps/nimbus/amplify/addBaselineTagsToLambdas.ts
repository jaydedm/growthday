import { Tags } from 'aws-cdk-lib';
import { IFunction } from 'aws-cdk-lib/aws-lambda';

export function addBaselineTagsToFunctions(...lambdaFunctions: IFunction[]) {
  const env = process.env.ENVIRONMENT || 'sandbox';

  // Add tags to each Lambda function
  lambdaFunctions.forEach((lambda) => {
    Tags.of(lambda).add('billing', 'GrowthDay 3.0');
    Tags.of(lambda).add('env', env);
  });
}
