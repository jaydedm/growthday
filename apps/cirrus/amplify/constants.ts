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
