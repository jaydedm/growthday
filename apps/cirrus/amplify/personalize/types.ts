import { CustomResource } from 'aws-cdk-lib';

/**
 * A minimal data group event tracker representation.
 */
export type EventTracker = {
  eventTrackerArn: string;
  trackingId: string;
};

/**
 * A minimal recommender filter representation.
 */
export type Filter = {
  filterArn: string;
};

/**
 * A minimal initial datasets representation.
 */
export type InitialDatasets = {
  bucketName: string;
  customResource: CustomResource;
};
