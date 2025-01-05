import { Duration } from 'aws-cdk-lib';

/**
 * A bucket that holds manually uploaded datasets.
 *
 * AWS managed role AmazonPersonalizeFullAccess grants access to all S3 buckets
 * that contain `personalize` in their name.
 */
export const PERSONALIZE_DATASETS_BUCKET_PREFIX = 'personalize-datasets';

/**
 * Maximum number of items in a Personalize dataset `PutItems` call is 10.
 */
export const LIMIT_DATASET_PUT_ITEMS = 10;

/**
 * Categorical values in datasets can have at most 1000 characters
 */
export const LIMIT_CATEGORICAL_DATA = 1000;

/**
 * SSM key param key holding Nimbus Entity table name
 */
export const ENTITY_TABLE_SSM_KEY =
  '/amplify/nimbus/main-branch/dynamo-table/Entity';

/**
 * Retention period for failed events from Dynamo streams.
 * Maximum for any SQS is 14 days.
 */
export const DLQ_RETENTION_DAYS = Duration.days(14);

/**
 * Defines how long a message remains hidden after it has been retrieved by
 * a consumer lambda. We use 1min to make sure a lambda has enough time
 * to process the event (default is 30s).
 */
export const SQS_VISIBILITY_TIMEOUT_1_MIN = Duration.minutes(1);

/**
 * Number of retries before moving to DLQ (default is 5).
 */
export const SQS_MAX_RECEIVE_COUNT = 5;
