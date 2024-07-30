import { CfnBucket } from 'aws-cdk-lib/aws-s3';

export function overrideStorageResources(bucket: CfnBucket) {
  bucket.accelerateConfiguration = { accelerationStatus: 'Enabled' };
}
