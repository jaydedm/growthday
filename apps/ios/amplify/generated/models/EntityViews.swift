// swiftlint:disable all
import Amplify
import Foundation

public struct EntityViews: Model {
  public let entityId: String
  public var version: Int?
  public var viewerCount: Int?
  public var sessions: List<ViewSession>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(entityId: String,
      version: Int? = nil,
      viewerCount: Int? = nil,
      sessions: List<ViewSession>? = []) {
    self.init(entityId: entityId,
      version: version,
      viewerCount: viewerCount,
      sessions: sessions,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(entityId: String,
      version: Int? = nil,
      viewerCount: Int? = nil,
      sessions: List<ViewSession>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.entityId = entityId
      self.version = version
      self.viewerCount = viewerCount
      self.sessions = sessions
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}