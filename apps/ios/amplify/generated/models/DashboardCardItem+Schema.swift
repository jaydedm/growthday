// swiftlint:disable all
import Amplify
import Foundation

extension DashboardCardItem {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case order
    case type
    case streakType
    case image
    case parent
    case entityId
    case customPrompt
    case assessmentType
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let dashboardCardItem = DashboardCardItem.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "DashboardCardItems"
    model.syncPluralName = "DashboardCardItems"
    
    model.attributes(
      .primaryKey(fields: [dashboardCardItem.id])
    )
    
    model.fields(
      .field(dashboardCardItem.id, is: .required, ofType: .string),
      .field(dashboardCardItem.order, is: .required, ofType: .int),
      .field(dashboardCardItem.type, is: .optional, ofType: .enum(type: DashboardCardItemType.self)),
      .field(dashboardCardItem.streakType, is: .optional, ofType: .enum(type: DashboardCardItemStreakType.self)),
      .field(dashboardCardItem.image, is: .optional, ofType: .embedded(type: DashboardCardImage.self)),
      .belongsTo(dashboardCardItem.parent, is: .optional, ofType: DashboardCard.self, targetNames: ["date"]),
      .field(dashboardCardItem.entityId, is: .optional, ofType: .string),
      .field(dashboardCardItem.customPrompt, is: .optional, ofType: .string),
      .field(dashboardCardItem.assessmentType, is: .optional, ofType: .enum(type: DashboardCardItemAssessmentType.self)),
      .field(dashboardCardItem.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(dashboardCardItem.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<DashboardCardItem> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension DashboardCardItem: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == DashboardCardItem {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var order: FieldPath<Int>   {
      int("order") 
    }
  public var parent: ModelPath<DashboardCard>   {
      DashboardCard.Path(name: "parent", parent: self) 
    }
  public var entityId: FieldPath<String>   {
      string("entityId") 
    }
  public var customPrompt: FieldPath<String>   {
      string("customPrompt") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}