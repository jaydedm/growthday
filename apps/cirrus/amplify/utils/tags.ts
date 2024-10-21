import { CfnTag, Tags } from 'aws-cdk-lib';
import { IFunction } from 'aws-cdk-lib/aws-lambda';

/**
 * Default tags primarily for billing purposes.
 */
export const DEFAULT_TAGS: CfnTag[] = [
  {
    key: 'billing',
    value: 'GrowthDay 3.0'
  }
];

/**
 * Adds a baseline tag to each provided Lambda function for billing purposes.
 */
export function addBaselineTagsToFunctions(...lambdaFunctions: IFunction[]) {
  lambdaFunctions.forEach((lambda) => {
    DEFAULT_TAGS.forEach((it) => {
      Tags.of(lambda).add(it.key, it.value);
    });
  });
}
