// swiftlint:disable all
import Amplify
import Foundation

public struct DashboardCardItem: Model {
  public let id: String
  public var order: Int
  public var type: DashboardCardItemType?
  public var streakType: DashboardCardItemStreakType?
  public var image: DashboardCardImage?
  internal var _parent: LazyReference<DashboardCard>
  public var parent: DashboardCard?   {
      get async throws { 
        try await _parent.get()
      } 
    }
  public var entityId: String?
  public var customPrompt: String?
  public var assessmentType: DashboardCardItemAssessmentType?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      order: Int,
      type: DashboardCardItemType? = nil,
      streakType: DashboardCardItemStreakType? = nil,
      image: DashboardCardImage? = nil,
      parent: DashboardCard? = nil,
      entityId: String? = nil,
      customPrompt: String? = nil,
      assessmentType: DashboardCardItemAssessmentType? = nil) {
    self.init(id: id,
      order: order,
      type: type,
      streakType: streakType,
      image: image,
      parent: parent,
      entityId: entityId,
      customPrompt: customPrompt,
      assessmentType: assessmentType,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      order: Int,
      type: DashboardCardItemType? = nil,
      streakType: DashboardCardItemStreakType? = nil,
      image: DashboardCardImage? = nil,
      parent: DashboardCard? = nil,
      entityId: String? = nil,
      customPrompt: String? = nil,
      assessmentType: DashboardCardItemAssessmentType? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.order = order
      self.type = type
      self.streakType = streakType
      self.image = image
      self._parent = LazyReference(parent)
      self.entityId = entityId
      self.customPrompt = customPrompt
      self.assessmentType = assessmentType
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setParent(_ parent: DashboardCard? = nil) {
    self._parent = LazyReference(parent)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      order = try values.decode(Int.self, forKey: .order)
      type = try? values.decode(DashboardCardItemType?.self, forKey: .type)
      streakType = try? values.decode(DashboardCardItemStreakType?.self, forKey: .streakType)
      image = try? values.decode(DashboardCardImage?.self, forKey: .image)
      _parent = try values.decodeIfPresent(LazyReference<DashboardCard>.self, forKey: .parent) ?? LazyReference(identifiers: nil)
      entityId = try? values.decode(String?.self, forKey: .entityId)
      customPrompt = try? values.decode(String?.self, forKey: .customPrompt)
      assessmentType = try? values.decode(DashboardCardItemAssessmentType?.self, forKey: .assessmentType)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(order, forKey: .order)
      try container.encode(type, forKey: .type)
      try container.encode(streakType, forKey: .streakType)
      try container.encode(image, forKey: .image)
      try container.encode(_parent, forKey: .parent)
      try container.encode(entityId, forKey: .entityId)
      try container.encode(customPrompt, forKey: .customPrompt)
      try container.encode(assessmentType, forKey: .assessmentType)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}