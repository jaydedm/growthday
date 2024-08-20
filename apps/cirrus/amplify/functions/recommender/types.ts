/**
 * Represents the type of VOD recommendation model.
 * @enum {string}
 */
enum RecommenderType {
  BECAUSE_YOU_WATCHED_X = 'BECAUSE_YOU_WATCHED_X',
  MORE_LIKE_X = 'MORE_LIKE_X',
  MOST_POPULAR = 'MOST_POPULAR',
  TRENDING_NOW = 'TRENDING_NOW',
  TOP_PICKS = 'TOP_PICKS'
}

/**
 * Represents a recommender config.
 *
 * @property {string} name - The name of the recommender.
 * @property {string} recipeArn - The ARN of the recipe associated with the recommender.
 * @property {string} recommenderName - Human readable name of the recommender.
 */
type RecommenderConfig = {
  recipeArn: string;
  recommenderName: string;
};

/**
 * Represents a set of supported recommender configurations.
 */
type Recommenders = {
  [key in RecommenderType]: RecommenderConfig;
};

/**
 * Represents an event for creating a recommender.
 */
type CreateRecommenderEvent = {
  recommenderType: RecommenderType;
};
