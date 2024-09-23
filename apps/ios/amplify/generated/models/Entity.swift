// swiftlint:disable all
import Amplify
import Foundation

public struct Entity: Model {
  public let slugId: String
  public var entityType: EntityType
  public var title: String
  public var description: String?
  public var publishAt: Temporal.Date?
  public var validUntil: Temporal.DateTime?
  public var liveState: EntityLiveState?
  public var startTime: Temporal.DateTime?
  public var duration: Int?
  public var redirectId: String?
  public var visibility: EntityVisibility
  public var shareContent: EntityShareContent?
  public var images: [EntityImage?]?
  public var assets: List<Asset>?
  public var tags: List<EntityTag>?
  public var order: Int?
  public var rootSlugId: String?
  internal var _children: LazyReference<EntityRelations>
  public var children: EntityRelations?   {
      get async throws { 
        try await _children.get()
      } 
    }
  internal var _parent: LazyReference<EntityRelations>
  public var parent: EntityRelations?   {
      get async throws { 
        try await _parent.get()
      } 
    }
  public var authorPublicProfileId: String?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(slugId: String,
      entityType: EntityType,
      title: String,
      description: String? = nil,
      publishAt: Temporal.Date? = nil,
      validUntil: Temporal.DateTime? = nil,
      liveState: EntityLiveState? = nil,
      startTime: Temporal.DateTime? = nil,
      duration: Int? = nil,
      redirectId: String? = nil,
      visibility: EntityVisibility,
      shareContent: EntityShareContent? = nil,
      images: [EntityImage?]? = nil,
      assets: List<Asset>? = [],
      tags: List<EntityTag>? = [],
      order: Int? = nil,
      rootSlugId: String? = nil,
      children: EntityRelations? = nil,
      parent: EntityRelations? = nil,
      authorPublicProfileId: String? = nil) {
    self.init(slugId: slugId,
      entityType: entityType,
      title: title,
      description: description,
      publishAt: publishAt,
      validUntil: validUntil,
      liveState: liveState,
      startTime: startTime,
      duration: duration,
      redirectId: redirectId,
      visibility: visibility,
      shareContent: shareContent,
      images: images,
      assets: assets,
      tags: tags,
      order: order,
      rootSlugId: rootSlugId,
      children: children,
      parent: parent,
      authorPublicProfileId: authorPublicProfileId,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(slugId: String,
      entityType: EntityType,
      title: String,
      description: String? = nil,
      publishAt: Temporal.Date? = nil,
      validUntil: Temporal.DateTime? = nil,
      liveState: EntityLiveState? = nil,
      startTime: Temporal.DateTime? = nil,
      duration: Int? = nil,
      redirectId: String? = nil,
      visibility: EntityVisibility,
      shareContent: EntityShareContent? = nil,
      images: [EntityImage?]? = nil,
      assets: List<Asset>? = [],
      tags: List<EntityTag>? = [],
      order: Int? = nil,
      rootSlugId: String? = nil,
      children: EntityRelations? = nil,
      parent: EntityRelations? = nil,
      authorPublicProfileId: String? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.slugId = slugId
      self.entityType = entityType
      self.title = title
      self.description = description
      self.publishAt = publishAt
      self.validUntil = validUntil
      self.liveState = liveState
      self.startTime = startTime
      self.duration = duration
      self.redirectId = redirectId
      self.visibility = visibility
      self.shareContent = shareContent
      self.images = images
      self.assets = assets
      self.tags = tags
      self.order = order
      self.rootSlugId = rootSlugId
      self._children = LazyReference(children)
      self._parent = LazyReference(parent)
      self.authorPublicProfileId = authorPublicProfileId
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setChildren(_ children: EntityRelations? = nil) {
    self._children = LazyReference(children)
  }
  public mutating func setParent(_ parent: EntityRelations? = nil) {
    self._parent = LazyReference(parent)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      slugId = try values.decode(String.self, forKey: .slugId)
      entityType = try values.decode(EntityType.self, forKey: .entityType)
      title = try values.decode(String.self, forKey: .title)
      description = try? values.decode(String?.self, forKey: .description)
      publishAt = try? values.decode(Temporal.Date?.self, forKey: .publishAt)
      validUntil = try? values.decode(Temporal.DateTime?.self, forKey: .validUntil)
      liveState = try? values.decode(EntityLiveState?.self, forKey: .liveState)
      startTime = try? values.decode(Temporal.DateTime?.self, forKey: .startTime)
      duration = try? values.decode(Int?.self, forKey: .duration)
      redirectId = try? values.decode(String?.self, forKey: .redirectId)
      visibility = try values.decode(EntityVisibility.self, forKey: .visibility)
      shareContent = try? values.decode(EntityShareContent?.self, forKey: .shareContent)
      images = try? values.decode([EntityImage].self, forKey: .images)
      assets = try values.decodeIfPresent(List<Asset>?.self, forKey: .assets) ?? .init()
      tags = try values.decodeIfPresent(List<EntityTag>?.self, forKey: .tags) ?? .init()
      order = try? values.decode(Int?.self, forKey: .order)
      rootSlugId = try? values.decode(String?.self, forKey: .rootSlugId)
      _children = try values.decodeIfPresent(LazyReference<EntityRelations>.self, forKey: .children) ?? LazyReference(identifiers: nil)
      _parent = try values.decodeIfPresent(LazyReference<EntityRelations>.self, forKey: .parent) ?? LazyReference(identifiers: nil)
      authorPublicProfileId = try? values.decode(String?.self, forKey: .authorPublicProfileId)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(slugId, forKey: .slugId)
      try container.encode(entityType, forKey: .entityType)
      try container.encode(title, forKey: .title)
      try container.encode(description, forKey: .description)
      try container.encode(publishAt, forKey: .publishAt)
      try container.encode(validUntil, forKey: .validUntil)
      try container.encode(liveState, forKey: .liveState)
      try container.encode(startTime, forKey: .startTime)
      try container.encode(duration, forKey: .duration)
      try container.encode(redirectId, forKey: .redirectId)
      try container.encode(visibility, forKey: .visibility)
      try container.encode(shareContent, forKey: .shareContent)
      try container.encode(images, forKey: .images)
      try container.encode(assets, forKey: .assets)
      try container.encode(tags, forKey: .tags)
      try container.encode(order, forKey: .order)
      try container.encode(rootSlugId, forKey: .rootSlugId)
      try container.encode(_children, forKey: .children)
      try container.encode(_parent, forKey: .parent)
      try container.encode(authorPublicProfileId, forKey: .authorPublicProfileId)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}