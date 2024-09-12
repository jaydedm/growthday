import { PredictedItem } from '@aws-sdk/client-personalize-runtime/dist-types/models/models_0';
import { Schema } from '../../../data/resource';

/**
 * Represents the type of VOD recommendation model.
 * @enum {string}
 */
export enum RecommenderType {
  BECAUSE_YOU_WATCHED_X = 'BECAUSE_YOU_WATCHED_X',
  MORE_LIKE_X = 'MORE_LIKE_X',
  MOST_POPULAR = 'MOST_POPULAR',
  TRENDING_NOW = 'TRENDING_NOW',
  TOP_PICKS = 'TOP_PICKS'
}

export type RecommendationResponse = {
  itemList: PredictedItem[] | undefined;
  recommendationId: string | undefined;
};

export type RecommendedResult = Schema['recommendedResult']['type'];
export type RecommendedItem = Schema['recommendedItem']['type'];
export type Entity = Schema['Entity']['type'];
