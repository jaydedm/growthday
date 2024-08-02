import { Backend } from '../backend';
import * as iam from 'aws-cdk-lib/aws-iam';

const personalizePrincipal = new iam.ServicePrincipal(
  'personalize.amazonaws.com'
);

/**
 * Adds an IAM policy to a specified S3 bucket to allow the AWS personalize
 * service to access and interact with the bucket.
 */
export function addPersonalizePolicy(backend: Backend) {
  const bucket = backend.storage.resources.bucket;

  bucket.addToResourcePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['s3:GetObject', 's3:ListBucket'],
      resources: [`${bucket.bucketArn}`, `${bucket.bucketArn}/*`],
      principals: [personalizePrincipal]
    })
  );
}
