// swiftlint:disable all
import Amplify
import Foundation

public struct Entity: Model {
  public let id: String
  public var entityType: EntityType
  public var title: String
  public var description: String?
  public var publishAt: Temporal.Date?
  public var validUntil: Temporal.DateTime?
  public var liveState: EntityLiveState?
  public var startTime: Temporal.DateTime?
  public var duration: Double?
  public var redirectId: String?
  public var visibility: EntityVisibility
  public var shareContent: EntityShareContent?
  public var images: [EntityImage?]?
  public var assets: List<Asset>?
  public var tags: [String?]?
  public var requiredEntitlements: [String?]?
  public var enforceEntitlementsAt: Int?
  public var order: Int?
  public var rootEntityId: String?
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
  internal var _socialProof: LazyReference<SocialProof>
  public var socialProof: SocialProof?   {
      get async throws { 
        try await _socialProof.get()
      } 
    }
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      entityType: EntityType,
      title: String,
      description: String? = nil,
      publishAt: Temporal.Date? = nil,
      validUntil: Temporal.DateTime? = nil,
      liveState: EntityLiveState? = nil,
      startTime: Temporal.DateTime? = nil,
      duration: Double? = nil,
      redirectId: String? = nil,
      visibility: EntityVisibility,
      shareContent: EntityShareContent? = nil,
      images: [EntityImage?]? = nil,
      assets: List<Asset>? = [],
      tags: [String?]? = nil,
      requiredEntitlements: [String?]? = nil,
      enforceEntitlementsAt: Int? = nil,
      order: Int? = nil,
      rootEntityId: String? = nil,
      children: EntityRelations? = nil,
      parent: EntityRelations? = nil,
      socialProof: SocialProof? = nil) {
    self.init(id: id,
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
      requiredEntitlements: requiredEntitlements,
      enforceEntitlementsAt: enforceEntitlementsAt,
      order: order,
      rootEntityId: rootEntityId,
      children: children,
      parent: parent,
      socialProof: socialProof,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      entityType: EntityType,
      title: String,
      description: String? = nil,
      publishAt: Temporal.Date? = nil,
      validUntil: Temporal.DateTime? = nil,
      liveState: EntityLiveState? = nil,
      startTime: Temporal.DateTime? = nil,
      duration: Double? = nil,
      redirectId: String? = nil,
      visibility: EntityVisibility,
      shareContent: EntityShareContent? = nil,
      images: [EntityImage?]? = nil,
      assets: List<Asset>? = [],
      tags: [String?]? = nil,
      requiredEntitlements: [String?]? = nil,
      enforceEntitlementsAt: Int? = nil,
      order: Int? = nil,
      rootEntityId: String? = nil,
      children: EntityRelations? = nil,
      parent: EntityRelations? = nil,
      socialProof: SocialProof? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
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
      self.requiredEntitlements = requiredEntitlements
      self.enforceEntitlementsAt = enforceEntitlementsAt
      self.order = order
      self.rootEntityId = rootEntityId
      self._children = LazyReference(children)
      self._parent = LazyReference(parent)
      self._socialProof = LazyReference(socialProof)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setChildren(_ children: EntityRelations? = nil) {
    self._children = LazyReference(children)
  }
  public mutating func setParent(_ parent: EntityRelations? = nil) {
    self._parent = LazyReference(parent)
  }
  public mutating func setSocialProof(_ socialProof: SocialProof? = nil) {
    self._socialProof = LazyReference(socialProof)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      entityType = try values.decode(EntityType.self, forKey: .entityType)
      title = try values.decode(String.self, forKey: .title)
      description = try? values.decode(String?.self, forKey: .description)
      publishAt = try? values.decode(Temporal.Date?.self, forKey: .publishAt)
      validUntil = try? values.decode(Temporal.DateTime?.self, forKey: .validUntil)
      liveState = try? values.decode(EntityLiveState?.self, forKey: .liveState)
      startTime = try? values.decode(Temporal.DateTime?.self, forKey: .startTime)
      duration = try? values.decode(Double?.self, forKey: .duration)
      redirectId = try? values.decode(String?.self, forKey: .redirectId)
      visibility = try values.decode(EntityVisibility.self, forKey: .visibility)
      shareContent = try? values.decode(EntityShareContent?.self, forKey: .shareContent)
      images = try? values.decode([EntityImage].self, forKey: .images)
      assets = try values.decodeIfPresent(List<Asset>?.self, forKey: .assets) ?? .init()
      tags = try? values.decode([String].self, forKey: .tags)
      requiredEntitlements = try? values.decode([String].self, forKey: .requiredEntitlements)
      enforceEntitlementsAt = try? values.decode(Int?.self, forKey: .enforceEntitlementsAt)
      order = try? values.decode(Int?.self, forKey: .order)
      rootEntityId = try? values.decode(String?.self, forKey: .rootEntityId)
      _children = try values.decodeIfPresent(LazyReference<EntityRelations>.self, forKey: .children) ?? LazyReference(identifiers: nil)
      _parent = try values.decodeIfPresent(LazyReference<EntityRelations>.self, forKey: .parent) ?? LazyReference(identifiers: nil)
      _socialProof = try values.decodeIfPresent(LazyReference<SocialProof>.self, forKey: .socialProof) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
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
      try container.encode(requiredEntitlements, forKey: .requiredEntitlements)
      try container.encode(enforceEntitlementsAt, forKey: .enforceEntitlementsAt)
      try container.encode(order, forKey: .order)
      try container.encode(rootEntityId, forKey: .rootEntityId)
      try container.encode(_children, forKey: .children)
      try container.encode(_parent, forKey: .parent)
      try container.encode(_socialProof, forKey: .socialProof)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}