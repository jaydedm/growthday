import Foundation
import Amplify

public struct SyncLeaderboard: Codable {
  public var highestStreakCountAndTotalCoinsCount: String
  public var totalStreaksCount: Int
  public var highestStreakCount: Int
  public var totalCoinsCount: Int
  public var totalReferralsCount: Int
  public var totalLeadsCount: Int?
  public let month: String
  public var ranking: Int?
  public let owner: String
  public var profile: UserProfile?
  public var dashboardStreaks: List<LeaderboardDashboardStreak>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
}

