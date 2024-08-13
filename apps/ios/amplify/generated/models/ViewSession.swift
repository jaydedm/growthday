// swiftlint:disable all
import Amplify
import Foundation

public struct ViewSession: Model {
  public let id: String
  public var userProfileId: String
  public var joinTime: Temporal.DateTime
  public var lastHeartbeat: Temporal.DateTime
  public var leaveTime: Temporal.DateTime?
  internal var _entityView: LazyReference<EntityViews>
  public var entityView: EntityViews?   {
      get async throws { 
        try await _entityView.get()
      } 
    }
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      userProfileId: String,
      joinTime: Temporal.DateTime,
      lastHeartbeat: Temporal.DateTime,
      leaveTime: Temporal.DateTime? = nil,
      entityView: EntityViews? = nil) {
    self.init(id: id,
      userProfileId: userProfileId,
      joinTime: joinTime,
      lastHeartbeat: lastHeartbeat,
      leaveTime: leaveTime,
      entityView: entityView,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      userProfileId: String,
      joinTime: Temporal.DateTime,
      lastHeartbeat: Temporal.DateTime,
      leaveTime: Temporal.DateTime? = nil,
      entityView: EntityViews? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.userProfileId = userProfileId
      self.joinTime = joinTime
      self.lastHeartbeat = lastHeartbeat
      self.leaveTime = leaveTime
      self._entityView = LazyReference(entityView)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setEntityView(_ entityView: EntityViews? = nil) {
    self._entityView = LazyReference(entityView)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      userProfileId = try values.decode(String.self, forKey: .userProfileId)
      joinTime = try values.decode(Temporal.DateTime.self, forKey: .joinTime)
      lastHeartbeat = try values.decode(Temporal.DateTime.self, forKey: .lastHeartbeat)
      leaveTime = try? values.decode(Temporal.DateTime?.self, forKey: .leaveTime)
      _entityView = try values.decodeIfPresent(LazyReference<EntityViews>.self, forKey: .entityView) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(userProfileId, forKey: .userProfileId)
      try container.encode(joinTime, forKey: .joinTime)
      try container.encode(lastHeartbeat, forKey: .lastHeartbeat)
      try container.encode(leaveTime, forKey: .leaveTime)
      try container.encode(_entityView, forKey: .entityView)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}