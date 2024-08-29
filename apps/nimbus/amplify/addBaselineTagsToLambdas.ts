import { Tags } from 'aws-cdk-lib';
import { IFunction } from 'aws-cdk-lib/aws-lambda';

export function addBaselineTagsToFunctions(
  ...lambdaFunctions: IFunction[]
) {
  lambdaFunctions.forEach((lambda) => {
    Tags.of(lambda).add('billing', 'GrowthDay 3.0')
  });
}
