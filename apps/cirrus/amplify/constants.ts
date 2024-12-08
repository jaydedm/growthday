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
 */
export const DLQ_RETENTION_DAYS = 14;
