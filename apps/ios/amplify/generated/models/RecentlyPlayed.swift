// swiftlint:disable all
import Amplify
import Foundation

public struct RecentlyPlayed: Model {
  public let id: String
  public var lastPlayedAt: Temporal.DateTime
  public var playbackPercentage: Double
  public var children: [RecentlyPlayedChild?]?
  public var entityType: EntityType
  public var images: [EntityImage?]?
  public var entityId: String
  public var owner: String?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      lastPlayedAt: Temporal.DateTime,
      playbackPercentage: Double,
      children: [RecentlyPlayedChild?]? = nil,
      entityType: EntityType,
      images: [EntityImage?]? = nil,
      entityId: String,
      owner: String? = nil) {
    self.init(id: id,
      lastPlayedAt: lastPlayedAt,
      playbackPercentage: playbackPercentage,
      children: children,
      entityType: entityType,
      images: images,
      entityId: entityId,
      owner: owner,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      lastPlayedAt: Temporal.DateTime,
      playbackPercentage: Double,
      children: [RecentlyPlayedChild?]? = nil,
      entityType: EntityType,
      images: [EntityImage?]? = nil,
      entityId: String,
      owner: String? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.lastPlayedAt = lastPlayedAt
      self.playbackPercentage = playbackPercentage
      self.children = children
      self.entityType = entityType
      self.images = images
      self.entityId = entityId
      self.owner = owner
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}