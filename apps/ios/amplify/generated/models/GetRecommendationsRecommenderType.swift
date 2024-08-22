// swiftlint:disable all
import Amplify
import Foundation

public enum GetRecommendationsRecommenderType: String, EnumPersistable {
  case becauseYouWatchedX = "BECAUSE_YOU_WATCHED_X"
  case moreLikeX = "MORE_LIKE_X"
  case mostPopular = "MOST_POPULAR"
  case trendingNow = "TRENDING_NOW"
  case topPicks = "TOP_PICKS"
}