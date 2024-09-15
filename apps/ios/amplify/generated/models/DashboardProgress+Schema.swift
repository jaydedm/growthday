// swiftlint:disable all
import Amplify
import Foundation

extension DashboardProgress {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case date
    case completeTime
    case children
    case owner
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let dashboardProgress = DashboardProgress.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "DashboardProgresses"
    model.syncPluralName = "DashboardProgresses"
    
    model.attributes(
      .index(fields: ["owner", "date"], name: nil),
      .primaryKey(fields: [dashboardProgress.owner, dashboardProgress.date])
    )
    
    model.fields(
      .field(dashboardProgress.date, is: .required, ofType: .date),
      .field(dashboardProgress.completeTime, is: .optional, ofType: .dateTime),
      .field(dashboardProgress.children, is: .optional, ofType: .embeddedCollection(of: DashboardProgressItem.self)),
      .field(dashboardProgress.owner, is: .required, ofType: .string),
      .field(dashboardProgress.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(dashboardProgress.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<DashboardProgress> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension DashboardProgress: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension DashboardProgress.IdentifierProtocol {
  public static func identifier(owner: String,
      date: Temporal.Date) -> Self {
    .make(fields:[(name: "owner", value: owner), (name: "date", value: date)])
  }
}
extension ModelPath where ModelType == DashboardProgress {
  public var date: FieldPath<Temporal.Date>   {
      date("date") 
    }
  public var completeTime: FieldPath<Temporal.DateTime>   {
      datetime("completeTime") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}