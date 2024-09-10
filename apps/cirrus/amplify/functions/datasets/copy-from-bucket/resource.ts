import { defineFunction } from '@aws-amplify/backend';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Backend } from '../../../backend';
import { PERSONALIZE_DATASETS_BUCKET_PREFIX } from '../../../constants';
import { getResourceNameWithAccountSuffix } from '../../../utils/resource';

export const copyDatasetsFromBucket = defineFunction({
  name: 'copy-datasets-from-bucket',
  entry: './handler.ts'
});

export const configureCopyDatasetsFromBucket = (backend: Backend) => {
  const lambda = backend.copyDatasetsFromBucket.resources.lambda;
  const storageBucket = backend.storage.resources.bucket;
  const datasetsBucket = s3.Bucket.fromBucketName(
    storageBucket,
    'PersonalizeDatasetsBucket',
    PERSONALIZE_DATASETS_BUCKET_PREFIX
  );

  storageBucket.grantReadWrite(lambda, '*');
  datasetsBucket.grantRead(lambda, '*');

  backend.copyDatasetsFromBucket.addEnvironment(
    'BUCKET_SOURCE',
    getResourceNameWithAccountSuffix(
      PERSONALIZE_DATASETS_BUCKET_PREFIX,
      lambda.stack
    )
  );

  backend.copyDatasetsFromBucket.addEnvironment(
    'BUCKET_DESTINATION',
    backend.storage.resources.bucket.bucketName
  );
};
