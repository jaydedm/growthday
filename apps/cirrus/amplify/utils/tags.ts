import { CfnTag, Tags } from 'aws-cdk-lib';
import { IConstruct } from 'constructs';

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
export function addBaselineTags(...construct: IConstruct[]) {
  construct.forEach((lambda) => {
    DEFAULT_TAGS.forEach((it) => {
      Tags.of(lambda).add(it.key, it.value);
    });
  });
}
