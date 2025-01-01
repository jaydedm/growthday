// swiftlint:disable all
import Amplify
import Foundation

public struct RecentlyPlayed: Model {
  public let id: String
  public var entityId: String
  public var entityType: EntityType
  public var lastPlayedAt: Temporal.DateTime
  public var playbackPercentage: Double
  public var completeTime: Temporal.DateTime?
  public var children: [RecentlyPlayedChild?]?
  public var images: [EntityImage?]?
  public var owner: String?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      entityId: String,
      entityType: EntityType,
      lastPlayedAt: Temporal.DateTime,
      playbackPercentage: Double,
      completeTime: Temporal.DateTime? = nil,
      children: [RecentlyPlayedChild?]? = nil,
      images: [EntityImage?]? = nil,
      owner: String? = nil) {
    self.init(id: id,
      entityId: entityId,
      entityType: entityType,
      lastPlayedAt: lastPlayedAt,
      playbackPercentage: playbackPercentage,
      completeTime: completeTime,
      children: children,
      images: images,
      owner: owner,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      entityId: String,
      entityType: EntityType,
      lastPlayedAt: Temporal.DateTime,
      playbackPercentage: Double,
      completeTime: Temporal.DateTime? = nil,
      children: [RecentlyPlayedChild?]? = nil,
      images: [EntityImage?]? = nil,
      owner: String? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.entityId = entityId
      self.entityType = entityType
      self.lastPlayedAt = lastPlayedAt
      self.playbackPercentage = playbackPercentage
      self.completeTime = completeTime
      self.children = children
      self.images = images
      self.owner = owner
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}