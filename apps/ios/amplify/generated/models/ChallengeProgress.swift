// swiftlint:disable all
import Amplify
import Foundation

public struct ChallengeProgress: Model {
  public let id: String
  public var entityId: String
  public var startTime: Temporal.DateTime
  public var endTime: Temporal.DateTime
  public var completeTime: Temporal.DateTime?
  public var coinsEarned: Int?
  public var children: [ChallengeDayProgress?]?
  public var owner: String?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      entityId: String,
      startTime: Temporal.DateTime,
      endTime: Temporal.DateTime,
      completeTime: Temporal.DateTime? = nil,
      coinsEarned: Int? = nil,
      children: [ChallengeDayProgress?]? = nil,
      owner: String? = nil) {
    self.init(id: id,
      entityId: entityId,
      startTime: startTime,
      endTime: endTime,
      completeTime: completeTime,
      coinsEarned: coinsEarned,
      children: children,
      owner: owner,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      entityId: String,
      startTime: Temporal.DateTime,
      endTime: Temporal.DateTime,
      completeTime: Temporal.DateTime? = nil,
      coinsEarned: Int? = nil,
      children: [ChallengeDayProgress?]? = nil,
      owner: String? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.entityId = entityId
      self.startTime = startTime
      self.endTime = endTime
      self.completeTime = completeTime
      self.coinsEarned = coinsEarned
      self.children = children
      self.owner = owner
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}