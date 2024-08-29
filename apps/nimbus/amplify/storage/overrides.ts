import { Tags } from 'aws-cdk-lib';
import { CfnBucket } from 'aws-cdk-lib/aws-s3';

export function overrideStorageResources(bucket: CfnBucket) {
  Tags.of(bucket).add('billing', 'GrowthDay 3.0');
  bucket.accelerateConfiguration = { accelerationStatus: 'Enabled' };
}
