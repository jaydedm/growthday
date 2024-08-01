import { defineFunction } from '@aws-amplify/backend';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Backend } from '../../../backend';

/**
 * A bucket that holds manually uploaded datasets.
 *
 * This is a temporary solution until we will trigger Redshift queries
 * to export datasets into S3 bucket.
 */
const PERSONALISE_DATASETS_BUCKET = 'cirrus-personalise-datasets-dev';

export const copyDatasetsFromBucket = defineFunction({
  name: 'copy-datasets-from-bucket',
  entry: './handler.ts',
  environment: {
    BUCKET_SOURCE: PERSONALISE_DATASETS_BUCKET,
    // Storage bucket
    BUCKET_DESTINATION: '',
    LOG_LEVEL: 'INFO'
  }
});

export const configureCopyDatasetsFromBucket = (backend: Backend) => {
  const lambda = backend.copyDatasetsFromBucket.resources.lambda;
  const storageBucket = backend.storage.resources.bucket;
  const datasetsBucket = s3.Bucket.fromBucketName(
    storageBucket,
    'PersonaliseDatasetsBucket',
    PERSONALISE_DATASETS_BUCKET
  );

  storageBucket.grantReadWrite(lambda, '*');
  datasetsBucket.grantRead(lambda, '*');

  backend.copyDatasetsFromBucket.addEnvironment(
    'BUCKET_DESTINATION',
    backend.storage.resources.bucket.bucketName
  );
};
