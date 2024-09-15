// swiftlint:disable all
import Amplify
import Foundation

public struct LeaderboardDashboardStreak: Model {
  public let id: String
  internal var _leaderboard: LazyReference<Leaderboard>
  public var leaderboard: Leaderboard?   {
      get async throws { 
        try await _leaderboard.get()
      } 
    }
  internal var _dashboardStreak: LazyReference<DashboardStreak>
  public var dashboardStreak: DashboardStreak?   {
      get async throws { 
        try await _dashboardStreak.get()
      } 
    }
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      leaderboard: Leaderboard? = nil,
      dashboardStreak: DashboardStreak? = nil) {
    self.init(id: id,
      leaderboard: leaderboard,
      dashboardStreak: dashboardStreak,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      leaderboard: Leaderboard? = nil,
      dashboardStreak: DashboardStreak? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self._leaderboard = LazyReference(leaderboard)
      self._dashboardStreak = LazyReference(dashboardStreak)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setLeaderboard(_ leaderboard: Leaderboard? = nil) {
    self._leaderboard = LazyReference(leaderboard)
  }
  public mutating func setDashboardStreak(_ dashboardStreak: DashboardStreak? = nil) {
    self._dashboardStreak = LazyReference(dashboardStreak)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      _leaderboard = try values.decodeIfPresent(LazyReference<Leaderboard>.self, forKey: .leaderboard) ?? LazyReference(identifiers: nil)
      _dashboardStreak = try values.decodeIfPresent(LazyReference<DashboardStreak>.self, forKey: .dashboardStreak) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(_leaderboard, forKey: .leaderboard)
      try container.encode(_dashboardStreak, forKey: .dashboardStreak)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}