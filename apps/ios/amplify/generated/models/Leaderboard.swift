// swiftlint:disable all
import Amplify
import Foundation

public struct Leaderboard: Model {
  public var highestStreakCountAndTotalCoinsCount: String
  public var totalStreaksCount: Int
  public var highestStreakCount: Int
  public var totalCoinsCount: Int
  public var totalReferralsCount: Int
  public var totalLeadsCount: Int?
  public let month: String
  public var ranking: Int?
  public let owner: String
  internal var _profile: LazyReference<UserProfile>
  public var profile: UserProfile?   {
      get async throws { 
        try await _profile.get()
      } 
    }
  public var dashboardStreaks: List<LeaderboardDashboardStreak>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(highestStreakCountAndTotalCoinsCount: String,
      totalStreaksCount: Int,
      highestStreakCount: Int,
      totalCoinsCount: Int,
      totalReferralsCount: Int,
      totalLeadsCount: Int? = nil,
      month: String,
      ranking: Int? = nil,
      owner: String,
      profile: UserProfile? = nil,
      dashboardStreaks: List<LeaderboardDashboardStreak>? = []) {
    self.init(highestStreakCountAndTotalCoinsCount: highestStreakCountAndTotalCoinsCount,
      totalStreaksCount: totalStreaksCount,
      highestStreakCount: highestStreakCount,
      totalCoinsCount: totalCoinsCount,
      totalReferralsCount: totalReferralsCount,
      totalLeadsCount: totalLeadsCount,
      month: month,
      ranking: ranking,
      owner: owner,
      profile: profile,
      dashboardStreaks: dashboardStreaks,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(highestStreakCountAndTotalCoinsCount: String,
      totalStreaksCount: Int,
      highestStreakCount: Int,
      totalCoinsCount: Int,
      totalReferralsCount: Int,
      totalLeadsCount: Int? = nil,
      month: String,
      ranking: Int? = nil,
      owner: String,
      profile: UserProfile? = nil,
      dashboardStreaks: List<LeaderboardDashboardStreak>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.highestStreakCountAndTotalCoinsCount = highestStreakCountAndTotalCoinsCount
      self.totalStreaksCount = totalStreaksCount
      self.highestStreakCount = highestStreakCount
      self.totalCoinsCount = totalCoinsCount
      self.totalReferralsCount = totalReferralsCount
      self.totalLeadsCount = totalLeadsCount
      self.month = month
      self.ranking = ranking
      self.owner = owner
      self._profile = LazyReference(profile)
      self.dashboardStreaks = dashboardStreaks
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setProfile(_ profile: UserProfile? = nil) {
    self._profile = LazyReference(profile)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      highestStreakCountAndTotalCoinsCount = try values.decode(String.self, forKey: .highestStreakCountAndTotalCoinsCount)
      totalStreaksCount = try values.decode(Int.self, forKey: .totalStreaksCount)
      highestStreakCount = try values.decode(Int.self, forKey: .highestStreakCount)
      totalCoinsCount = try values.decode(Int.self, forKey: .totalCoinsCount)
      totalReferralsCount = try values.decode(Int.self, forKey: .totalReferralsCount)
      totalLeadsCount = try? values.decode(Int?.self, forKey: .totalLeadsCount)
      month = try values.decode(String.self, forKey: .month)
      ranking = try? values.decode(Int?.self, forKey: .ranking)
      owner = try values.decode(String.self, forKey: .owner)
      _profile = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .profile) ?? LazyReference(identifiers: nil)
      dashboardStreaks = try values.decodeIfPresent(List<LeaderboardDashboardStreak>?.self, forKey: .dashboardStreaks) ?? .init()
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(highestStreakCountAndTotalCoinsCount, forKey: .highestStreakCountAndTotalCoinsCount)
      try container.encode(totalStreaksCount, forKey: .totalStreaksCount)
      try container.encode(highestStreakCount, forKey: .highestStreakCount)
      try container.encode(totalCoinsCount, forKey: .totalCoinsCount)
      try container.encode(totalReferralsCount, forKey: .totalReferralsCount)
      try container.encode(totalLeadsCount, forKey: .totalLeadsCount)
      try container.encode(month, forKey: .month)
      try container.encode(ranking, forKey: .ranking)
      try container.encode(owner, forKey: .owner)
      try container.encode(_profile, forKey: .profile)
      try container.encode(dashboardStreaks, forKey: .dashboardStreaks)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}