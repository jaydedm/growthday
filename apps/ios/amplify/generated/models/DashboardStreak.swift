// swiftlint:disable all
import Amplify
import Foundation

public struct DashboardStreak: Model {
  public let id: String
  public var startDate: Temporal.Date
  public var lastActiveDate: Temporal.Date
  public var count: Int
  public var owner: String
  public var leaderboards: List<LeaderboardDashboardStreak>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      startDate: Temporal.Date,
      lastActiveDate: Temporal.Date,
      count: Int,
      owner: String,
      leaderboards: List<LeaderboardDashboardStreak>? = []) {
    self.init(id: id,
      startDate: startDate,
      lastActiveDate: lastActiveDate,
      count: count,
      owner: owner,
      leaderboards: leaderboards,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      startDate: Temporal.Date,
      lastActiveDate: Temporal.Date,
      count: Int,
      owner: String,
      leaderboards: List<LeaderboardDashboardStreak>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.startDate = startDate
      self.lastActiveDate = lastActiveDate
      self.count = count
      self.owner = owner
      self.leaderboards = leaderboards
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}